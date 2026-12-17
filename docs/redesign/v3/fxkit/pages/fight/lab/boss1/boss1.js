/* BOSS SAMPLE 1: "the Harbour Warden", a PARTS RIG (brief 069). Every part is painted in code onto its own small canvas
   (1 art px = 1 canvas px, 1-px #120c1c outline made automatically), then placed on the 1280x720 canvas at 3 screen px per art px,
   with rotation and FRACTIONAL positions (nearest neighbour), so the art stays crisp and the motion is smooth.
   Every move is keyframes eased with cubic in/out (or cubic in / out where the beat wants it); coat flaps, beard and chain read the
   body ~100 ms in the past (secondary motion). Deck background: the slice's deck painter (copied, dawn palette). Captain: PEOPLE avatar.
   Test hooks: window.BOSS1 (freeze a move at a time, silhouette mode, fps). */
(function () {
  'use strict';
  var SC = 3, FY = 500 / 3, BX = 300, CAPX = 400, CAPY = 500, CAPK = 2;   // art px units: boss feet (300, 166.67) = screen (900, 500)
  var PI = Math.PI, TAU = PI * 2;
  var cv = document.getElementById('c'), X = cv.getContext('2d'); X.imageSmoothingEnabled = false;
  var ERR = [], FT = [];
  /* ------------------------------------------------------------ maths */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  var EASE = { eio: eio, ei: ei, eo: eo };
  function rng(s) { s = (s | 0) || 1; return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  function dir(a) { return { x: -Math.sin(a), y: Math.cos(a) }; }             // angle 0 = straight down, +PI/2 = forward (left), PI = up
  function angTo(ax, ay, bx, by) { return Math.atan2(-(bx - ax), by - ay); }
  function rot(x, y, a) { var c = Math.cos(a), s = Math.sin(a); return { x: x * c - y * s, y: x * s + y * c }; }

  /* ------------------------------------------------------------ the palette: 14 colours, each with one shade */
  var C = { o: '#120c1c', n: '#1d2440', nL: '#34407a', b: '#d9a441', bD: '#8a5a1c', s: '#e0a47a', sD: '#a8624a', g: '#a4a8b0', gD: '#5e6470', e: '#ff5a3c', i: '#5a6070', iD: '#2e3240', w: '#fff4d8', m: '#7a1622' };

  /* ------------------------------------------------------------ the pixel painter (coordinates relative to the part's pivot) */
  function part(w, h, px, py, fn, K) {
    K = K || 1; var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    var o = {
      R: function (x, y, ww, hh, col) { g.fillStyle = col; var x0 = Math.round(x * K + px), y0 = Math.round(y * K + py); g.fillRect(x0, y0, Math.round((x + ww) * K + px) - x0, Math.round((y + hh) * K + py) - y0); },
      Rr: function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x + px, y + py, ww, hh); },   // unscaled art px
      clr: function (x, y, ww, hh) { var x0 = Math.round(x * K + px), y0 = Math.round(y * K + py); g.clearRect(x0, y0, Math.round((x + ww) * K + px) - x0, Math.round((y + hh) * K + py) - y0); },
      poly: function (pts, col) {
        pts = pts.map(function (q) { return [q[0] * K, q[1] * K]; }); g.fillStyle = col; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
        for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = [];
          for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((yc >= Math.min(a[1], b[1])) && (yc < Math.max(a[1], b[1]))) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
          xs.sort(function (p, q) { return p - q; });
          for (i = 0; i + 1 < xs.length; i += 2) { var xa = Math.ceil(xs[i] - 0.5), xb = Math.floor(xs[i + 1] - 0.5); if (xb >= xa) g.fillRect(xa + px, y + py, xb - xa + 1, 1); } } },
      ell: function (cx, cy, rx, ry, col, clear) { cx *= K; cy *= K; rx *= K; ry *= K; g.fillStyle = col || '#000'; for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v <= 1) { if (clear) g.clearRect(x + px, y + py, 1, 1); else g.fillRect(x + px, y + py, 1, 1); } } },
      line: function (x0, y0, x1, y1, col, th) { x0 *= K; y0 *= K; x1 *= K; y1 *= K; th = th || 1; g.fillStyle = col; var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) + 1; for (var k = 0; k <= n; k++) { var u = k / n; g.fillRect(Math.round(x0 + (x1 - x0) * u - th / 2 + px), Math.round(y0 + (y1 - y0) * u - th / 2 + py), th, th); } }
    };
    fn(o); outline(c);
    return finish(c, px, py);
  }
  function outline(c) {
    var g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, src = new Uint8Array(w * h), x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) src[y * w + x] = d[(y * w + x) * 4 + 3] > 0 ? 1 : 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { if (src[y * w + x]) continue;
      if ((x > 0 && src[y * w + x - 1]) || (x < w - 1 && src[y * w + x + 1]) || (y > 0 && src[(y - 1) * w + x]) || (y < h - 1 && src[(y + 1) * w + x])) { var k = (y * w + x) * 4; d[k] = 0x12; d[k + 1] = 0x0c; d[k + 2] = 0x1c; d[k + 3] = 255; } }
    g.putImageData(im, 0, 0);
  }
  function finish(c, px, py) {   // keeps the pivot, the tight box (for the floor), a black and a white copy
    var g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data, x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    function tint(col) { var t = document.createElement('canvas'); t.width = w; t.height = h; var tg = t.getContext('2d'); tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, w, h); return t; }
    return { c: c, px: px, py: py, w: w, h: h, box: [x0 - px, y0 - py, x1 + 1 - px, y1 + 1 - py], blk: tint('#000000'), wht: tint('#ffffff') };
  }

  /* ------------------------------------------------------------ THE PARTS (facing left: -x is his front) */
  var PT = {};
  function buildParts() {
    PT.thigh = part(14, 18, 6, 3, function (o) {      // pivot: hip joint; knee at (0,11)
      o.R(-4, -2, 8, 14, C.m); o.R(-4, -2, 2, 14, C.sD); o.ell(0, 11, 4, 2.5, C.m);
    });
    PT.shin = part(24, 20, 11, 3, function (o) {      // pivot: knee; sole at y 13; toe to the front
      o.R(-4, -2, 8, 15, C.iD); o.R(-8, 9, 12, 4, C.iD); o.R(-4, -2, 8, 2, C.i); o.R(-4, 0, 1, 10, C.i); o.R(-7, 9, 3, 1, C.i); o.R(-1, 3, 2, 2, C.b);
    });
    function flap(front, torn) {
      return part(30, 30, 15, 2, function (o) {
        var L = front ? 23 : 22;
        L = front ? 20 : 21;
        if (front) o.poly([[-6, 0], [8, 0], [7, L - 1], [-3, L + 1], [-14, L]], C.n); else o.poly([[-8, 0], [6, 0], [14, L], [4, L + 1], [-7, L - 1]], C.n);
        if (front) { o.line(-6, 0, -13, L, C.nL, 2); o.line(-6, 1, -12, L - 1, C.b, 1); } else o.line(6, 1, 12, L - 1, C.nL, 1);
        o.line(front ? -14 : -7, L - 1, front ? 7 : 14, L - 1, C.b, 1);                                                                  // brass hem
        if (torn) { var cut = L - 7; o.clr(-15, cut, 30, 12); var teeth = front ? [[-10, 2], [-7, 5], [-4, 1], [-1, 4], [2, 2]] : [[-2, 3], [1, 1], [4, 5], [7, 2], [10, 4]];
          teeth.forEach(function (t) { o.R(t[0], cut, 3, t[1], C.n); }); o.R(front ? -2 : 1, 8, 2, 3, 'rgba(0,0,0,0)'); o.clr(front ? -2 : 1, 8, 2, 3); o.clr(front ? 2 : -2, 13, 1, 2); }
      });
    }
    PT.flapF = flap(true, false); PT.flapB = flap(false, false); PT.flapFt = flap(true, true); PT.flapBt = flap(false, true);
    PT.torso = part(40, 42, 20, 38, function (o) {     // pivot: waist centre (bottom); shoulders at (-12,-30) and (11,-30), neck (-1,-34)
      o.poly([[-12, 0], [12, 0], [16, -18], [17, -28], [13, -35], [-14, -35], [-18, -28], [-17, -18]], C.n);
      o.poly([[-12, 0], [-10, 0], [-14, -18], [-15, -28], [-18, -28], [-17, -18]], C.nL);                                              // lit front edge
      o.poly([[-5, -35], [4, -35], [-1, -24]], C.nL);                                                                                     // collar
      o.line(-5, -35, -1, -24, C.b, 1); o.line(4, -35, -1, -24, C.b, 1); o.line(-1, -24, -3, -5, C.b, 1);                                // lapels and the coat's edge
      [-27, -20, -13].forEach(function (y) { o.R(-8, y, 2, 2, C.b); o.R(4, y, 2, 2, C.b); o.R(-8, y + 1, 1, 1, C.bD); o.R(4, y + 1, 1, 1, C.bD); });
      o.R(-13, -7, 26, 4, C.iD); o.R(-4, -8, 6, 6, C.b); o.R(-2, -6, 2, 2, C.bD);                                                       // belt and buckle
      o.R(-21, -36, 12, 5, C.b); o.R(-21, -32, 12, 1, C.bD); [-21, -18, -15, -12].forEach(function (x) { o.R(x, -31, 1, 3, C.b); });              // epaulettes with fringe
      o.R(9, -36, 10, 5, C.b); o.R(9, -32, 10, 1, C.bD); [11, 14].forEach(function (x) { o.R(x, -31, 1, 2, C.bD); });
    });
    function head(open) {
      return part(40, 40, 20, 32, function (o) {      // pivot: neck; painted at 1.25x; face below the hat; the glowing eye sits at (-7,-10)
        o.R(-4, -3, 8, 4, C.sD);                                                                                                           // neck
        o.poly([[-7, -1], [4, -1], [6, -6], [5, -16], [-6, -16], [-7, -10], [-8, -6]], C.s);
        o.R(3, -15, 3, 14, C.sD); o.R(2, -9, 2, 3, C.sD);                                                                                  // shade on the far cheek, the ear
        o.R(-10, -9, 3, 3, C.s); o.R(-10, -7, 2, 1, C.sD);                                                                                 // nose
        o.Rr(-8, -11, 3, 3, C.m); o.line(-9, -9.6, -3.6, -11.2, C.o, 2); o.Rr(-12, -12, 2, 1, C.o);                                       // eye socket, the ANGRY brow: low at the nose, high outside, sticking out of the face line
        o.line(-1, -12, 1, -7, C.sD, 1);                                                                                                     // scar over the dead eye
        o.R(-1, -10, 2, 1, C.o);
        if (open) { o.R(-8, -5, 6, 5, C.m); o.R(-8, -5, 6, 1, C.w); o.R(-7, -1, 4, 1, C.w); } else o.R(-7, -4, 4, 1, C.o);
        o.R(-6, -18, 11, 3, C.s); o.R(-6, -17, 2, 3, C.gD); o.R(3, -17, 3, 4, C.gD);                                                       // skull top and grey sides (seen when the hat is gone)
      }, 1.25);
    }
    PT.head = head(false); PT.headO = head(true);
    PT.hat = part(62, 30, 31, 38, function (o0) {       // pivot: same as the head (neck); raised 2 art px so the face shows, painted 1.25x
      var o = { R: function (x, y, w, h, c) { o0.R(x, y - 2, w, h, c); }, poly: function (p, c) { o0.poly(p.map(function (q) { return [q[0], q[1] - 2]; }), c); }, line: function (a, b, c, d, e, f) { o0.line(a, b - 2, c, d - 2, e, f); } };
      o.poly([[-10, -16], [9, -16], [8, -21], [4, -24], [-4, -24], [-9, -22]], C.n);
      o.poly([[-10, -16], [-7, -16], [-6, -22], [-4, -24], [-9, -22]], C.nL);
      o.poly([[-22, -17], [-17, -12], [13, -12], [18, -16], [17, -21], [11, -17], [-12, -18]], C.n);                                  // the wide brim: front point forward, back corner cocked up
      o.line(-22, -17, -12, -18, C.b, 1); o.line(-12, -18, 11, -17, C.b, 1); o.line(11, -17, 17, -21, C.b, 1);                         // brass trim on the brim
      o.R(-17, -13, 30, 1, C.nL);
      o.R(-4, -21, 3, 3, C.w); o.R(-3, -20, 1, 1, C.o);                                                                                  // badge: a small skull
    }, 1.25);
    PT.beard = part(22, 26, 11, 4, function (o) {      // pivot: chin
      o.R(-9, -3, 8, 2, C.g); o.R(-10, -2, 2, 2, C.g);                                                                                   // moustache
      o.poly([[-7, -1], [5, -1], [4, 5], [1, 10], [-3, 10], [-7, 5]], C.g); o.poly([[2, -1], [5, -1], [4, 5], [1, 10]], C.gD);
      o.line(-4, 2, -3, 8, C.gD, 1);
    });
    PT.braid = part(9, 18, 4, 2, function (o) {        // pivot: top; hangs from the beard's bottom, swings with lag
      o.R(-1, -1, 3, 3, C.g); o.R(-1, 2, 3, 3, C.gD); o.R(-1, 5, 3, 3, C.g); o.R(-1, 8, 3, 2, C.b); o.R(0, 10, 2, 3, C.g);
    });
    PT.uarm = part(16, 24, 7, 4, function (o) {        // pivot: shoulder; elbow at (0,14)
      o.ell(0, 1, 4.5, 4, C.n); o.R(-4, 0, 9, 15, C.n); o.R(-4, 0, 2, 15, C.nL);
    });
    PT.farm = part(16, 24, 7, 3, function (o) {        // pivot: elbow; fist centre at (0,13)
      o.R(-4, -1, 8, 9, C.n); o.R(-4, -1, 2, 9, C.nL); o.R(-5, 6, 10, 3, C.b); o.R(-5, 8, 10, 1, C.bD);                                // sleeve and brass cuff
      o.R(-4, 9, 9, 8, C.s); o.R(-5, 10, 1, 5, C.s); o.R(2, 10, 3, 7, C.sD); o.R(-3, 12, 5, 1, C.sD); o.R(-3, 14, 5, 1, C.sD);          // the big fist
    });
    PT.anchor = part(34, 40, 17, 5, function (o) {     // pivot: the ring; crown (bottom of the curve) at (0,30)
      o.ell(0, 0, 3.5, 3.5, C.i); o.ell(0, 0, 1.6, 1.6, null, true);
      o.R(-11, 6, 22, 3, C.iD); o.R(-11, 6, 22, 1, C.i); o.R(-12, 5, 2, 5, C.iD); o.R(10, 5, 2, 5, C.iD);                              // the stock
      o.R(-2, 3, 4, 25, C.i); o.R(1, 3, 1, 25, C.iD); o.R(-2, 10, 4, 2, C.b);                                                            // shank, brass band
      for (var k = -12; k <= 12; k += 0.5) { var y = 18 + 11 * (1 - (k * k) / 144); o.R(k - 1, y - 1, 3, 3, k > 2 ? C.iD : C.i); }        // the crown's curve
      o.poly([[-15, 14], [-10, 17], [-12, 22], [-14, 20]], C.i); o.poly([[15, 14], [10, 17], [12, 22], [14, 20]], C.iD);                  // flukes
      o.R(-1, 27, 3, 4, C.i);
    });
    PT.eye = part(5, 5, 2, 2, function (o) { o.R(-1, -1, 3, 3, C.e); o.R(0, 0, 1, 1, C.w); });                                          // 3x3 eye, 1-px bright core
    PT.link0 = part(7, 6, 3, 3, function (o) { o.ell(0, 0, 2.5, 1.8, C.i); o.R(-1, 0, 2, 1, 'rgba(0,0,0,0)'); o.clr(-1, 0, 2, 1); });
    PT.link1 = part(7, 4, 3, 2, function (o) { o.R(-2, 0, 5, 1, C.iD); });
    PT.coin = part(4, 4, 2, 2, function (o) { o.R(-1, -1, 2, 2, C.b); o.R(0, 0, 1, 1, C.bD); });                                         // 12 screen px with its outline
    PT.coinE = part(3, 4, 1, 2, function (o) { o.R(0, -1, 1, 2, C.b); });
  }

  /* ------------------------------------------------------------ the deck: the slice's painter (slice.js drawBg + skyLife), dawn palette, world 1 px = 1 art px */
  var DAWN = { sky: '#3A2A5A', sky2: '#7A4A6A', sky3: '#D88A5A', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };
  var WOY = 41, WW = 428, WH = 242;   // world canvas: row r = world y (r - 41); world y 126 = art y 166.67 (screen 500)
  var bgBack = document.createElement('canvas'), bgFront = document.createElement('canvas'); bgBack.width = bgFront.width = WW; bgBack.height = bgFront.height = WH;
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var MIXC = {};
  function mix(a, b, u) { var k = a + b + u; if (MIXC[k]) return MIXC[k]; var A = hex(a), B = hex(b); return (MIXC[k] = 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'); }
  function paintBg(T) {
    var p = DAWN, c = bgBack.getContext('2d'), f = bgFront.getContext('2d'), i, x, w = WW, x0 = 0, x1 = WW, y0 = -WOY, y1 = WH - WOY, t = T * 0.0022;
    c.setTransform(1, 0, 0, 1, 0, WOY); f.setTransform(1, 0, 0, 1, 0, WOY); c.clearRect(0, -WOY, WW, WH); f.clearRect(0, -WOY, WW, WH);
    c.fillStyle = p.sky; c.fillRect(x0, y0, w, y1 - y0);
    c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20);
    var t0 = Math.floor((x0 + 12) / 280) - 1, t1 = Math.ceil((x1 + 12) / 280) + 1, tile;
    for (tile = t0; tile <= t1; tile++) { var bx = tile * 280 - 12;
      c.fillStyle = p.seaL; for (i = 0; i < 30; i++) c.fillRect(bx + (i * 37) % 280, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      c.fillStyle = p.star; for (i = 0; i < 18; i++) c.fillRect(bx + (i * 71 + 13) % 280, -6 + (i * 17) % 40, 1, 1); }
    var cl = mix(p.sky2, p.sky3, 0.55);
    for (i = 0; i < 5; i++) { var cx = ((i * 97 + t * (1 + (i % 3) * 0.4)) % 460) - 80, cy = 40 + (i * 7) % 16, cw = 26 + (i * 11) % 22;
      c.fillStyle = cl; c.fillRect(Math.round(cx), cy, cw, 3); c.fillRect(Math.round(cx) + 5, cy - 2, cw - 12, 2); c.fillRect(Math.round(cx) + 3, cy + 3, cw - 9, 1); }
    c.fillStyle = mix(p.sky2, p.star, 0.75); for (var q = -6; q <= 6; q++) { var hw = Math.round(Math.sqrt(49 - q * q)); c.fillRect(127 - hw, 52 + q, hw * 2, 1); }
    c.fillStyle = mix(p.sky2, p.star, 0.5); c.fillRect(124, 49, 3, 2); c.fillRect(129, 54, 2, 2); c.fillRect(123, 55, 2, 1);
    var sh = mix(p.sea, p.rail, 0.7), sl = mix(p.sky3, p.rail, 0.45);
    [[268, 1], [18, 0.7]].forEach(function (d) { var bx = d[0] + Math.round(Math.sin(T / 2600 + d[0]) * 1), k = d[1];
      c.fillStyle = sh; c.fillRect(bx, 86 - Math.round(4 * k), Math.round(22 * k), Math.round(4 * k)); c.fillRect(bx + Math.round(10 * k), 86 - Math.round(20 * k), 1, Math.round(16 * k));
      c.fillStyle = sl; c.fillRect(bx + Math.round(3 * k), 86 - Math.round(18 * k), Math.round(6 * k), Math.round(12 * k)); c.fillRect(bx + Math.round(12 * k), 86 - Math.round(16 * k), Math.round(6 * k), Math.round(10 * k)); });
    f.fillStyle = p.rail; f.fillRect(x0, 100, w, 6);
    f.fillStyle = p.post; for (x = Math.floor((x0 + 12) / 22) * 22 - 12; x < x1; x += 22) f.fillRect(x, 92, 3, 10);
    f.fillStyle = p.railL; f.fillRect(x0, 92, w, 2);
    f.fillStyle = p.under; f.fillRect(x0, 106, w, 12);
    f.fillStyle = p.deck; f.fillRect(x0, 118, w, y1 - 118); f.fillStyle = p.deckL; f.fillRect(x0, 118, w, 2);
    f.fillStyle = p.deckD; for (i = 0; i < 8; i++) f.fillRect(x0, 124 + i * 7, w, 1);
    for (tile = t0; tile <= t1; tile++) for (i = 0; i < 50; i++) f.fillRect(tile * 280 - 12 + (i * 53) % 280, 124 + (i % 8) * 7, 1, 7);
    for (i = 0; i < 15; i++) f.fillRect(Math.round(i * 29 + 7), 180 + (i % 3) * 7, 1, 7);
  }
  var RAILTOP = 92 + WOY - WOY + (500 / 3 - 126), DECKTOP = 118 + (500 / 3 - 126);   // art y of the rail top (132.67) and the deck's edge (158.67)

  /* ------------------------------------------------------------ poses */
  var F = ['x', 'y', 'hip', 'lift', 'lean', 'headA', 'fS', 'fE', 'bS', 'bE', 'eye', 'flap', 'mouth', 'sy', 'rot', 'drop', 'kn'];
  var REST = { cx: BX - 29, cy: FY, a: 0.1 };   // the anchor resting on the deck in front of him
  function idle(T) {
    var ph = (T % 2400) / 2400 * TAU, br = (1 - Math.cos(ph)) / 2, sw = Math.sin(ph);
    var fl = 1 + 0.12 * Math.sin(T * 0.031) + 0.08 * Math.sin(T * 0.0173 + 1) - ((Math.floor(T / 140) % 13 === 4) ? 0.45 : 0);
    return { x: BX + 0.6 * sw, y: FY, hip: 24, lift: 0.67 * br, lean: -0.04 + 0.022 * sw, headA: -0.09 + 0.03 * Math.sin(ph + 0.9), fS: 0.5 + 0.03 * sw, fE: 0.2, bS: -0.45 + 0.05 * Math.sin(ph + 0.5), bE: 0.35 + 0.04 * br,
      eye: fl + 0.18 * Math.sin(ph * 2), flap: 0.05 * Math.sin(ph - 0.8), mouth: 0, sy: 1, rot: 0, drop: 0, kn: 0 };
  }
  function keysEval(def, t, base) {
    var out = {}; F.forEach(function (f) {
      var pts = [[0, base[f], 'eio']]; def.keys.forEach(function (k) { if (k[1].idle) pts.push([k[0], base[f], k[2] || 'eio']); else if (k[1][f] !== undefined) pts.push([k[0], k[1][f], k[2] || 'eio']); });
      if (def.hold) { if (pts.length > 1) pts.push([def.dur, pts[pts.length - 1][1], 'eio']); else pts.push([def.dur, base[f], 'eio']); } else pts.push([def.dur, base[f], 'eio']);
      var v = pts[pts.length - 1][1];
      for (var i = 0; i < pts.length - 1; i++) if (t >= pts[i][0] && t <= pts[i + 1][0]) { var d = pts[i + 1][0] - pts[i][0]; v = d <= 0 ? pts[i + 1][1] : lerp(pts[i][1], pts[i + 1][1], EASE[pts[i + 1][2]]((t - pts[i][0]) / d)); break; }
      out[f] = v; });
    return out;
  }
  /* joints of a pose (world art px) */
  var LEGX = { F: -4, B: 5 };
  function legPose(p) {   // crouch from the hip height (both knees bend), blended into the kneel by p.kn
    var th = p.hip < 24 ? Math.acos(clamp(p.hip / 24, 0, 1)) : 0, k = clamp(p.kn || 0, 0, 1);
    return { fT: lerp(0.12 + th, 1.1, k), fK: lerp(-0.12 - 2 * th, -1.75, k), bT: lerp(-0.12 + th, -0.15, k), bK: lerp(0.12 - 2 * th, -1.35, k) };
  }
  function legLow(T, K) { var d = dir(T), b = PT.shin.box, lo = -1e9; [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].forEach(function (c) { var w = rot(c[0], c[1], T + K); lo = Math.max(lo, 11 * d.y + w.y); }); return lo; }
  function solve(p) {
    var lg = legPose(p), drop = Math.max(legLow(lg.fT, lg.fK), legLow(lg.bT, lg.bK)) - 1, lift = p.hip > 24 ? p.hip - 24 : 0;
    var hip = { x: p.x, y: p.y - drop - lift }, L = p.lean;
    function tw(lx, ly) { var r = rot(lx, ly - p.lift, L); return { x: hip.x + r.x, y: hip.y + r.y }; }
    var J = { hip: hip, L: L, torso: tw(0, 0), shF: tw(-12, -30), shB: tw(11, -30), neck: tw(-1, -30), wF: tw(-7, -3), wB: tw(6, -3) };
    function leg(x, T, K) { var h = { x: hip.x + x, y: hip.y }, d = dir(T); return { hip: h, T: T, a2: T + K, knee: { x: h.x + 11 * d.x, y: h.y + 11 * d.y } }; }
    J.lF = leg(LEGX.F, lg.fT, lg.fK); J.lB = leg(LEGX.B, lg.bT, lg.bK);
    J.H = L + p.headA; var ch = rot(-2.5, -2.5, J.H), ey = rot(-7, -10, J.H); J.chin = { x: J.neck.x + ch.x, y: J.neck.y + ch.y }; J.eye = { x: J.neck.x + ey.x, y: J.neck.y + ey.y };
    function arm(sh, s, e) { var a1 = L + s, d1 = dir(a1), el = { x: sh.x + 14 * d1.x, y: sh.y + 14 * d1.y }, a2 = a1 + e, d2 = dir(a2); return { a1: a1, a2: a2, el: el, fist: { x: el.x + 13 * d2.x, y: el.y + 13 * d2.y } }; }
    J.aF = arm(J.shF, p.fS, p.fE); J.aB = arm(J.shB, p.bS, p.bE);
    return J;
  }

  /* ------------------------------------------------------------ the moves */
  function anchorOf(cx, cy, a, back) { return { cx: cx, cy: cy, a: a, back: !!back }; }
  function anchorBlend(A, B, u) { return { cx: lerp(A.cx, B.cx, u), cy: lerp(A.cy, B.cy, u), a: lerp(A.a, B.a, u), back: u < 0.5 ? A.back : B.back }; }
  function heldAt(J, a, r, back) { var d = dir(a), f = J.aF.fist; return anchorOf(f.x + (r || 31) * d.x, f.y + (r || 31) * d.y, a, back); }
  function restA() { return anchorOf(REST.cx, REST.cy, REST.a, false); }
  function toRest(A, u, arc) { var R = anchorBlend(A, restA(), eio(u)); R.cy -= (arc || 0) * Math.sin(PI * clamp(u, 0, 1)); return R; }
  var LAND = { x: 480 / 3, y: FY };
  var M = {};
  M.idle = { dur: 2400, keys: [], name: 'IDLE' };
  M.swing = { dur: 1300, name: 'SWING', hits: [470],
    keys: [[350, { lean: 0.3, x: BX + 3, fS: -2.45, fE: -0.3, bS: 0.75, bE: 0.7, headA: -0.14, eye: 2.6, hip: 23, flap: 0.25 }],
      [470, { lean: -0.34, x: BX - 4, fS: 1.9, fE: 0.05, bS: -0.7, bE: 0.5, headA: -0.2, eye: 1.9, hip: 21.5, flap: -0.35 }, 'ei'],
      [550, { lean: -0.34, x: BX - 4, fS: 1.9, fE: 0.05, bS: -0.7, bE: 0.5, headA: -0.2, eye: 1.9, hip: 21.5, flap: -0.35 }],
      [900, { lean: -0.16, x: BX - 2, fS: 0.85, fE: 0.55, bS: -0.3, bE: 0.4, headA: -0.1, eye: 1.2, hip: 22.5 }]],
    shakes: [[470, 8, 420]], dust: [[470, LAND.x, LAND.y, 14, 3]], cracks: [[470, LAND.x, 16, 5]],
    anchor: function (t, J, at) {
      var phi0 = -2.5;
      if (t < 350) { var u = eio(t / 350); return anchorBlend(restA(), heldAt(J, lerp(REST.a, phi0, u), 31, u > 0.35), u); }
      var J4 = at(470), f4 = J4.aF.fist, phL = angTo(f4.x, f4.y, LAND.x, LAND.y); while (phL > phi0) phL -= TAU;
      var rL = Math.hypot(LAND.x - f4.x, LAND.y - f4.y);
      if (t < 470) { var v = (t - 350) / 120, ph = lerp(phi0, phL, ei(v)), r = lerp(31, rL, ei(v)), d = dir(ph), f = J.aF.fist; return anchorOf(f.x + r * d.x, f.y + r * d.y, ph, ph > -PI); }
      if (t < 550) return anchorOf(LAND.x, LAND.y, phL + TAU, false);
      var A9 = function (tt, JJ) { var cx = lerp(LAND.x, 232, eio((tt - 550) / 350)), f = JJ.aF.fist; return anchorOf(cx, FY, angTo(f.x, f.y, cx, FY), false); };
      if (t < 900) return A9(t, J);
      return toRest(A9(900, at(900)), (t - 900) / 400, 10);
    } };
  M.throw = { dur: 1400, name: 'THROW', hits: [560],
    keys: [[120, { fS: 2.5, fE: 0.25, lean: 0.04, bS: 0.5, bE: 0.6, eye: 1.6 }],
      [400, { fS: 2.95, fE: 0.12, lean: 0.12, x: BX + 1.5, bS: 0.65, bE: 0.5, headA: -0.12, eye: 2.2, flap: 0.15 }],
      [560, { fS: 1.65, fE: 0, lean: -0.32, x: BX - 4, bS: -0.7, bE: 0.4, headA: -0.18, hip: 22, eye: 2.4, flap: -0.3 }, 'ei'],
      [860, { fS: 0.6, fE: 1.1, lean: 0.22, x: BX + 2, bS: 0.35, bE: 0.6, hip: 23, headA: -0.04, eye: 1.4, flap: 0.2 }]],
    shakes: [[560, 4, 220]], dust: [[560, CAPX / 3 + 8, FY - 40, 8, 2]],
    anchor: function (t, J, at) {
      function circ(th, JJ) { var f = JJ.aF.fist, dx = 25 * Math.cos(th), dy = -4 + 7 * Math.sin(th); return anchorOf(f.x + dx, f.y + dy, angTo(f.x, f.y, f.x + dx, f.y + dy), Math.sin(th) < 0); }
      if (t < 120) return anchorBlend(restA(), circ(-PI, J), eio(t / 120));
      if (t < 400) return circ(lerp(-PI, -3 * PI, eio((t - 120) / 280)), J);
      var A4 = circ(-3 * PI, at(400)), TG = { x: 430 / 3, y: 136 };
      if (t < 560) { var v = eo((t - 400) / 160); return anchorOf(lerp(A4.cx, TG.x, v), lerp(A4.cy, TG.y, v), lerp(A4.a, PI / 2, v), false); }
      function yank(tt, JJ) { var u = (tt - 560) / 300, e = eio(u), f = JJ.aF.fist; return anchorOf(lerp(TG.x, f.x - 6, e), lerp(TG.y, f.y + 8, e) + 12 * Math.sin(PI * u), PI / 2 - PI * e, false); }
      if (t < 860) return yank(t, J);
      return toRest(yank(860, at(860)), (t - 860) / 540, 8);
    } };
  var SLAMX = 238;
  M.slam = { dur: 2200, name: 'SLAM', hits: [1251],
    keys: [[300, { hip: 25, lean: 0.06, fS: 2.0, fE: 0.6, bS: 2.0, bE: 0.6, eye: 1.6, headA: -0.05 }],
      [1000, { hip: 27.5, sy: 1.12, lean: 0.17, fS: 2.95, fE: 0.22, bS: 2.85, bE: 0.32, eye: 2.8, headA: 0.06, x: BX + 1, flap: 0.1 }],
      [1140, { hip: 19, kn: 1, lean: -0.55, fS: 1.1, fE: 0.2, bS: 1.0, bE: 0.3, eye: 2, headA: -0.25, x: BX - 4, flap: -0.4 }, 'ei'],
      [1320, { hip: 16, kn: 1, lean: -0.42, fS: 0.95, fE: 0.45, bS: 0.6, bE: 0.7, headA: -0.35, eye: 1.2, x: BX - 4 }],
      [2020, { hip: 16, kn: 1, lean: -0.34, fS: 0.85, fE: 0.55, bS: 0.45, bE: 0.75, headA: -0.22, eye: 1.3, x: BX - 3.5 }]],
    shakes: [[1140, 16, 650]], dust: [[1140, SLAMX, FY, 22, 4], [1140, SLAMX - 30, FY, 10, 3]], cracks: [[1140, SLAMX, 26, 7]],
    anchor: function (t, J, at) {
      function up(JJ, tt) { var tr = tt > 850 ? 0.04 * Math.sin(tt * 0.09) : 0; return heldAt(JJ, JJ.aF.a2 + 0.15 + tr, 31, false); }
      if (t < 300) return anchorBlend(restA(), up(J, t), eio(t / 300));
      if (t < 1000) return up(J, t);
      var J11 = at(1140), f1 = J11.aF.fist, aH = angTo(f1.x, f1.y, SLAMX, FY), rH = Math.hypot(SLAMX - f1.x, FY - f1.y), A10 = up(at(1000), 1000);
      if (t < 1140) { var v = ei((t - 1000) / 140), a = lerp(A10.a, aH, v), r = lerp(31, rH, v), d = dir(a), f = J.aF.fist; return anchorOf(f.x + r * d.x, f.y + r * d.y, a, false); }
      if (t < 2020) return anchorOf(SLAMX, FY, aH, false);
      return toRest(anchorOf(SLAMX, FY, aH, false), (t - 2020) / 180, 4);
    } };
  M.hurt = { dur: 300, name: 'HURT', keys: [[60, { headA: 0.32, x: BX + 2, lean: 0.12, eye: 0.4, flap: 0.2 }, 'eo']], flash: 60 };
  M.stage = { dur: 1200, name: 'STAGE', tear: 400, shakes: [[400, 5, 400]],
    keys: [[250, { lean: -0.12, hip: 22.5, fS: 0.55, fE: 1.15, bS: 0.4, bE: 1.2, headA: -0.22, eye: 1.5 }],
      [450, { lean: 0.2, hip: 24.5, fS: 2.25, fE: 0.15, bS: -2.1, bE: -0.2, headA: 0.55, mouth: 1, eye: 3, flap: 0.45 }, 'eo'],
      [800, { lean: 0.17, hip: 24.5, fS: 2.1, fE: 0.2, bS: -2.0, bE: -0.25, headA: 0.5, mouth: 1, eye: 3, flap: 0.3 }]] };
  /* DEATH 1 timeline: slash 1 drawn 0-60, hit-stop 60-120; slash 2 drawn 120-180, hit-stop 180-240; freeze, screen at 40% saturation 240-360; pieces fly at 360 */
  var CC = { x: BX - 1, y: FY - 44 }, FLY = 360;
  var SL1 = { x: CC.x, y: CC.y, dx: 1, dy: 0.62, t: 0 }, SL2 = { x: CC.x + 2, y: CC.y + 3, dx: 1, dy: -0.85, t: 120 };
  M.death = { dur: 2200, name: 'DEATH', hold: true, shakes: [[60, 7, 130], [180, 7, 130]], dead: true,
    keys: [[60, { lean: 0.1, headA: 0.22, fS: 2.3, fE: 0.4, bS: 0.5, bE: 0.7, eye: 3, x: BX + 1, mouth: 1 }, 'eo']],
    anchor: function (t, J) { return anchorBlend(restA(), heldAt(J, J.aF.a2 + 0.2, 31, false), eo(t / 60)); } };
  /* REACH SLAM: plant, 300 ms tell (dotted arc preview), 140 ms flight in a high arc to x 320, impact (crack stays 2 s), 500 ms drag back along the deck with sparks */
  var REACH = { x: 320 / 3, y: FY, H: 38, back: 236 };
  function reachArc(A0, v) { return { x: lerp(A0.cx, REACH.x, v), y: lerp(A0.cy, REACH.y, v) - REACH.H * 4 * v * (1 - v) * (1 - 0.3 * v) }; }
  M.reach = { dur: 2450, name: 'REACH SLAM', hits: [704], shakes: [[440, 9, 420]], dust: [[440, REACH.x, FY, 14, 3]], cracks: [[440, REACH.x, 18, 6]], crackLife: 2000,
    keys: [[300, { lean: 0.26, x: BX + 2, fS: -2.65, fE: -0.2, bS: 0.9, bE: 0.6, hip: 22, eye: 2.8, headA: -0.1, flap: 0.25 }],
      [440, { lean: -0.3, x: BX - 3, fS: 2.3, fE: 0.0, bS: -0.8, bE: 0.4, hip: 21, eye: 2.2, headA: -0.18, flap: -0.3 }, 'ei'],
      [520, { lean: -0.3, x: BX - 3, fS: 2.3, fE: 0.0, bS: -0.8, bE: 0.4, hip: 21, eye: 2.2, headA: -0.18, flap: -0.3 }],
      [1020, { lean: 0.3, x: BX + 3, fS: 0.4, fE: 1.3, bS: 0.4, bE: 0.6, hip: 22, eye: 1.6, headA: -0.06, flap: 0.25 }],
      [1500, { idle: 1 }]],
    anchor: function (t, J, at) {
      if (t < 300) { var u = eio(t / 300); return anchorBlend(restA(), heldAt(J, lerp(REST.a, -2.7, u), 31, u > 0.35), u); }
      var A3 = heldAt(at(300), -2.7, 31, true);
      if (t < 440) { var v = ei((t - 300) / 140), P = reachArc(A3, v), P2 = reachArc(A3, Math.min(1, v + 0.02)), P0 = reachArc(A3, Math.max(0, v - 0.02)); return anchorOf(P.x, P.y, angTo(P0.x, P0.y, P2.x, P2.y), v < 0.25); }
      var P9 = reachArc(A3, 0.98), aL = angTo(P9.x, P9.y, REACH.x, REACH.y);
      if (t < 520) return anchorOf(REACH.x, REACH.y, aL, false);
      var D = function (tt, JJ) { var cx = lerp(REACH.x, REACH.back, eio((tt - 520) / 500)), f = JJ.aF.fist; return anchorOf(cx, FY, angTo(f.x, f.y, cx, FY), false); };
      if (t < 1020) return D(t, J);
      return toRest(D(1020, at(1020)), (t - 1020) / 480, 10);
    } };
  var HINGE = { dx: 4, y: RAILTOP };
  M.death2 = { dur: 2200, name: 'DEATH 2', hold: true, dead: true, shakes: [[950, 4, 260]], dust: [[950, BX + 44, DECKTOP, 6, 2]],
    keys: [[200, { headA: 0.4, lean: 0.25, x: BX + 4, y: FY - 1, fS: 1.2, fE: 1.4, bS: -1.2, bE: 0.6, eye: 0.7, mouth: 1, flap: 0.3 }, 'eo'],
      [450, { headA: 0.1, lean: 0.1, x: BX + 15, y: FY - 3.5, fS: -0.6, fE: 0.8, bS: 0.9, bE: 0.4, hip: 22.5, mouth: 1 }],
      [700, { headA: 0.45, lean: 0.33, x: BX + 28, y: FY - 6, fS: 1.6, fE: 0.3, bS: -1.6, bE: 0.3, hip: 23.5 }],
      [950, { headA: 0.3, lean: 0.28, x: BX + 40, y: DECKTOP, fS: 2.4, fE: 0.2, bS: -2.2, bE: 0.3, hip: 23, eye: 0.4, rot: 0 }, 'eo'],
      [1500, { rot: 1.95, headA: 0.5, fS: 2.9, bS: 2.6, eye: 0.15, mouth: 1 }, 'ei'],
      [1550, { drop: 0 }], [1900, { drop: 80, eye: 0 }, 'ei']],
    anchor: function (t, J) {
      if (t < 1150) return restA();
      var u = (t - 1150) / 500; if (u < 1) { var e = eio(u), cx = lerp(REST.cx, BX + 38, e), cy = lerp(FY, DECKTOP + 1, e), f = J.aF.fist; return anchorOf(cx, cy, lerp(REST.a, angTo(f.x, f.y, cx, cy), e), false); }
      var v = (t - 1650) / 300, e2 = ei(v); return anchorOf(lerp(BX + 38, BX + 64, e2), DECKTOP + 1 - 34 * Math.sin(PI * Math.min(1, v) * 0.6) + (v > 0.6 ? 140 * (v - 0.6) * (v - 0.6) : 0), PI / 2 + 2.2 * e2, v > 0.55);
    } };

  /* ------------------------------------------------------------ the timeline */
  var B = { hist: [], stage: 1, hatRest: null, auto: true, lastKey: -1e9, sil: false, frozen: null };
  function play(name, T, opt) {
    opt = opt || {}; var prev = B.hist[B.hist.length - 1];
    var st = opt.stage || (prev && M[prev.name].dead && T - prev.t0 >= M[prev.name].dur ? 1 : B.stage);
    if (prev && M[prev.name].dead) { st = opt.stage || 1; B.hatRest = null; }
    var m = { name: name, t0: T, stageFrom: st, stageTo: name === 'stage' ? (st >= 3 ? 2 : st + 1) : st, afterDeath: !!(prev && M[prev.name].dead) };
    if (name === 'stage' && st >= 3) { m.stageFrom = 1; m.stageTo = 2; B.hatRest = null; }
    B.stage = m.stageTo; B.hist.push(m); if (B.hist.length > 4) B.hist.shift();
    return m;
  }
  function moveAt(T) { for (var i = B.hist.length - 1; i >= 0; i--) if (B.hist[i].t0 <= T) return B.hist[i]; return null; }
  function poseAt(T) {
    var m = moveAt(T), base = idle(T); if (!m) return { p: base, m: null, t: 0 };
    var d = M[m.name], t = T - m.t0;
    if (t >= d.dur) { if (d.dead) { var pe = keysEval(d, d.dur, base); return { p: pe, m: m, t: d.dur, def: d }; } return { p: base, m: m, t: t, def: d, over: true }; }
    var p = keysEval(d, t, base);
    if (m.name === 'stage' && t > 450 && t < 800) { p.headA += 0.03 * Math.sin(t * 0.13); p.x += 0.35 * Math.sin(t * 0.21); }
    if (m.name === 'slam' && t > 850 && t < 1000) { p.x += 0.3 * Math.sin(t * 0.17); }
    return { p: p, m: m, t: t, def: d };
  }
  function jointsAt(T) { return solve(poseAt(T).p); }
  function anchorAt(T, J) {
    var q = poseAt(T); if (!q.m || q.over || !q.def.anchor) return restA();
    return q.def.anchor(q.t, J, function (tt) { return solve(keysEval(q.def, tt, idle(q.m.t0 + tt))); });
  }
  function stageVis(q) { if (!q.m) return 1; if (q.m.name === 'stage') return q.t >= M.stage.tear ? q.m.stageTo : q.m.stageFrom; return q.over ? B.stage : q.m.stageFrom; }

  /* ------------------------------------------------------------ building the draw list of the rig */
  function clampFlap(P, w, a, sgn) {   // the coat never goes through the deck: the tip bends outward instead
    for (var i = 0; i < 40; i++) { var b = P.box, lo = -1e9; [[b[0], b[3]], [b[2], b[3]]].forEach(function (c) { lo = Math.max(lo, w.y + rot(c[0], c[1], a).y); }); if (lo <= FY + 0.4) break; a += sgn * 0.05; }
    return a;
  }
  function ringOf(A) { var d = dir(A.a); return { x: A.cx - 30 * d.x, y: A.cy - 30 * d.y }; }
  function rigItems(T) {
    var q = poseAt(T), p = q.p, J = solve(p), A = anchorAt(T, J), stg = stageVis(q);
    var qL = poseAt(T - 100), JL = solve(qL.p), qL2 = poseAt(T - 140), JL2 = solve(qL2.p), qB = poseAt(T - 120), JB = solve(qB.p);
    var vx = (JL.hip.x - JL2.hip.x) / 40 * 1000, vy = (JL.hip.y - JL2.hip.y) / 40 * 1000;    // art px per second, 100 ms ago
    var swing = clamp(vx * 0.012, -0.7, 0.7) - clamp(vy * 0.004, -0.2, 0.2);
    var fl = qL.p.flap;
    var aFF = 0.55 * JL.L + swing + fl + 0.07, aFB = 0.5 * JB.L + clamp((JB.hip.x - solve(poseAt(T - 160).p).hip.x) / 40 * 1000 * 0.012, -0.7, 0.7) + 0.8 * qB.p.flap - 0.1;
    var beardA = 0.45 * JL.H + clamp(vx * 0.008, -0.5, 0.5) + 0.05;
    var J17 = solve(poseAt(T - 170).p), J21 = solve(poseAt(T - 210).p), vx17 = (J17.hip.x - J21.hip.x) / 40 * 1000;
    var br1 = 0.6 * JB.H + clamp((JB.hip.x - solve(poseAt(T - 160).p).hip.x) / 40 * 1000 * 0.016, -0.8, 0.8) + 0.04, br2 = 0.6 * J17.H + clamp(vx17 * 0.016, -0.8, 0.8) - 0.03;
    aFF = clampFlap(PT.flapF, J.wF, aFF, 1); aFB = clampFlap(PT.flapB, J.wB, aFB, -1);
    var torn = stg >= 2, hatOn = !(stg >= 3), I = [];
    function add(pt, x, y, a, z, o) { I.push({ pt: pt, x: x, y: y, a: a, z: z, sy: (o && o.sy) || 1, k: (o && o.k) || '' }); }
    var mouth = p.mouth > 0.5;
    if (A.back) add('anchor', ringOf(A).x, ringOf(A).y, A.a, 0, { k: 'anchor' });
    add('uarm', J.shB.x, J.shB.y, J.aB.a1, 1, { k: 'uarmB' }); add('farm', J.aB.el.x, J.aB.el.y, J.aB.a2, 2, { k: 'farmB' });
    add('thigh', J.lB.hip.x, J.lB.hip.y, J.lB.T, 2.5, { k: 'thighB' }); add('shin', J.lB.knee.x, J.lB.knee.y, J.lB.a2, 2.6, { k: 'shinB' });
    add(torn ? 'flapBt' : 'flapB', J.wB.x, J.wB.y, aFB, 3, { k: 'flapB' });
    add('thigh', J.lF.hip.x, J.lF.hip.y, J.lF.T, 4, { k: 'thighF' }); add('shin', J.lF.knee.x, J.lF.knee.y, J.lF.a2, 4.1, { k: 'shinF' });
    add('torso', J.torso.x, J.torso.y, J.L, 5, { k: 'torso' });
    add(torn ? 'flapFt' : 'flapF', J.wF.x, J.wF.y, aFF, 6, { k: 'flapF' });
    add(mouth ? 'headO' : 'head', J.neck.x, J.neck.y, J.H, 7, { k: 'head' });
    if (hatOn) add('hat', J.neck.x, J.neck.y, J.H, 8, { k: 'hat' });
    add('eye', J.eye.x, J.eye.y, J.H, 9, { k: 'eye' });
    var b1 = rot(-3, 9, beardA), b2 = rot(1, 9, beardA);
    add('braid', J.chin.x + b2.x, J.chin.y + b2.y, br2, 9.8, { k: 'braid2' }); add('braid', J.chin.x + b1.x, J.chin.y + b1.y, br1, 9.9, { k: 'braid1' });
    add('beard', J.chin.x, J.chin.y, beardA, 10, { k: 'beard' });
    add('uarm', J.shF.x, J.shF.y, J.aF.a1, 11, { k: 'uarmF' }); add('farm', J.aF.el.x, J.aF.el.y, J.aF.a2, 12, { k: 'farmF' });
    if (!A.back) add('anchor', ringOf(A).x, ringOf(A).y, A.a, 13, { k: 'anchor' });
    /* the chain: from the fist to the ring, sagging when slack; its middle reads the fist 100 ms ago (lag) */
    var AL = anchorAt(T - 100, JL), rg = ringOf(A), rgL = ringOf(AL), f = J.aF.fist, fL = JL.aF.fist;
    var dist = Math.hypot(rg.x - f.x, rg.y - f.y), slack = Math.max(0, 15 - dist);
    var mx = (f.x + rg.x) / 2 + ((fL.x + rgL.x) / 2 - (f.x + rg.x) / 2) * 0.9, my = (f.y + rg.y) / 2 + ((fL.y + rgL.y) / 2 - (f.y + rg.y) / 2) * 0.9 + slack * 0.9 + 3;
    if (dist > 40) { mx = lerp(mx, (f.x + rg.x) / 2, 0.85); my = lerp(my, (f.y + rg.y) / 2, 0.85); }
    return { I: I, J: J, A: A, p: p, q: q, chain: { f: f, c: { x: mx, y: my }, r: rg }, eye: p.eye, stg: stg };
  }
  function drawPart(ctx, it, mode) {
    var P = PT[it.pt]; if (!P) return; var img = mode === 'sil' ? P.blk : mode === 'white' ? P.wht : P.c;
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.a); if (it.sy !== 1) ctx.scale(1, it.sy); ctx.drawImage(img, -P.px, -P.py); ctx.restore();
  }
  function drawChain(ctx, ch, mode) {
    var n = 40, pts = [], i, L = 0;
    for (i = 0; i <= n; i++) { var u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; pts.push({ x: a * ch.f.x + b * ch.c.x + c * ch.r.x, y: a * ch.f.y + b * ch.c.y + c * ch.r.y }); }
    var acc = 0, k = 0;
    for (i = 1; i <= n; i++) { var dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y, s = Math.hypot(dx, dy); acc += s;
      while (acc >= 2.6) { acc -= 2.6; var P = k % 2 ? PT.link1 : PT.link0, img = mode === 'sil' ? P.blk : P.c; ctx.save(); ctx.translate(pts[i].x, pts[i].y); ctx.rotate(Math.atan2(dy, dx)); ctx.drawImage(img, -P.px, -P.py); ctx.restore(); k++; } }
  }
  function eyeGlow(ctx, x, y, k) {
    if (k <= 0.02) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    var rs = k <= 1.3 ? 10 * (0.8 + 0.2 * k) : 10 + 12 * clamp((k - 1.3) / 1.2, 0, 1), r = rs / SC;   // radius in screen px: ~10 in idle (pulses), 22 in a wind-up
    var gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,120,80,' + Math.min(0.85, 0.45 * k) + ')'); gr.addColorStop(0.45, 'rgba(255,90,60,' + Math.min(0.4, 0.18 * k) + ')'); gr.addColorStop(1, 'rgba(255,90,60,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (k > 2) { ctx.fillStyle = 'rgba(255,140,90,' + Math.min(0.6, (k - 2) * 0.5) + ')'; ctx.fillRect(x - 7 * (k - 1.5), y - 0.5, 14 * (k - 1.5), 1); }   // the flare: a horizontal streak
    ctx.restore();
  }
  function drawRig(ctx, R, mode, alpha) {
    if (alpha !== undefined && alpha < 1) ctx.globalAlpha = alpha;
    var chainDone = false;
    R.I.forEach(function (it) { if (it.k === 'anchor' && !chainDone && !R.A.back) { drawChain(ctx, R.chain, mode); chainDone = true; } drawPart(ctx, it, mode); });
    if (!chainDone) drawChain(ctx, R.chain, mode);
    if (mode !== 'sil') { var e = R.I.filter(function (i) { return i.k === 'eye'; })[0]; if (e) { var c5 = rot(0.5, 0.5, e.a); eyeGlow(ctx, e.x + c5.x, e.y + c5.y, R.eye); } }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ effects (all functions of the move's time: a frozen frame is exact) */
  function dustDraw(ctx, t, e) {   // e = [t0, x, y, n, size]
    var tau = t - e[0]; if (tau < 0 || tau > 700) return; var r = rng(e[0] * 7 + Math.round(e[1]) * 13), u = tau / 700;
    for (var i = 0; i < e[3]; i++) { var side = i % 2 ? 1 : -1, sp = 10 + r() * 28, up = 3 + r() * 9, sz = e[4] * (0.6 + r() * 0.8) * (0.7 + eo(u) * 0.9);
      var x = e[1] + side * sp * eo(u) * (0.4 + r()), y = e[2] - up * eo(u) - 1 - r() * 2;
      ctx.fillStyle = 'rgba(214,180,130,' + (0.85 * (1 - u)).toFixed(3) + ')'; ctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), Math.round(sz), Math.round(sz)); }
  }
  function crackDraw(ctx, t, e, end) {   // e = [t0, x, r, n]
    var tau = t - e[0]; if (tau < 0) return; var a = Math.min(1, tau / 40) * (end ? clamp((end - t) / 300, 0, 1) : 1); if (a <= 0) return;
    var r = rng(e[0] * 3 + 11); ctx.fillStyle = 'rgba(42,22,12,' + (0.9 * a).toFixed(3) + ')';
    for (var i = 0; i < e[3]; i++) { var ang = (i / e[3]) * TAU + r() * 0.5, len = e[2] * (0.5 + r() * 0.6) * eo(tau / 90), x = e[1], y = FY, kx = Math.cos(ang), ky = Math.sin(ang) * 0.22;
      for (var s = 0; s < len; s += 1) { if (s % 5 === 4) { kx += (r() - 0.5) * 0.5; } ctx.fillRect(Math.round(x + kx * s), Math.round(y + ky * s), 1, 1); } }
    ctx.fillStyle = 'rgba(30,16,8,' + (0.7 * a).toFixed(3) + ')'; ctx.fillRect(Math.round(e[1] - 4), Math.round(FY - 1), 8, 2);
  }
  function shakeAt(q) {
    if (!q.m || !q.def || !q.def.shakes) return [0, 0]; var x = 0, y = 0;
    var list = q.def.shakes.slice(); if (q.m.name === 'death') list.push([deathCache(q.m.stageFrom).stickT, 9, 320]);
    list.forEach(function (s) { var tau = q.t - s[0]; if (tau < 0 || tau > s[2]) return; var k = s[1] * Math.pow(1 - tau / s[2], 2); x += k * Math.sin(tau * 0.11 + s[0]); y += k * Math.cos(tau * 0.137 + s[0] * 0.5); });
    return [Math.round(x), Math.round(y)];
  }
  function deckBump(q, xArt) {   // the slam's shockwave makes the planks jump as it passes
    if (!q.m || q.m.name !== 'slam') return 0; var tau = q.t - 1140; if (tau < 0 || tau > 900) return 0;
    var front = 270 * eo(tau / 700), d = Math.abs(xArt - SLAMX), k = (d - front) / 9; return 3 * Math.exp(-k * k) * (1 - tau / 900);
  }
  function under(ctx, q) {   // on the deck, under the fighters
    if (!q.m) return; var t = q.t, d = q.def;
    (d.cracks || []).forEach(function (e) { crackDraw(ctx, t, e, d.crackLife ? e[0] + d.crackLife : d.dur); });
    if (q.m.name === 'slam') {
      if (t < 1300) { var g = eio(t / 1000), rx = 150 * g, fade = t > 1140 ? 1 - (t - 1140) / 160 : 1, blink = (Math.floor(t / 90) & 1);
        if (rx > 1 && fade > 0) { ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = 'rgba(232,40,44,' + (0.22 + 0.14 * g) + ')'; ctx.beginPath(); ctx.ellipse(CAPX / 3, FY + 1, rx, rx * 0.15, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = blink ? '#ff4a3a' : '#7a1622'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); } }
      var tau = t - 1140; if (tau >= 0 && tau < 800) { var u = tau / 800, rr = 270 * eo(tau / 700);
        ctx.save(); ctx.strokeStyle = 'rgba(255,244,216,' + (0.9 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(SLAMX, FY, rr, rr * 0.16, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,140,60,' + (0.7 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(SLAMX, FY, rr * 0.8, rr * 0.13, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    }
  }
  function over(ctx, q) {
    if (!q.m) return; var t = q.t, d = q.def;
    (d.dust || []).forEach(function (e) { dustDraw(ctx, t, e); });
    if (q.m.name === 'swing' && t >= 470 && t < 560) { ctx.fillStyle = 'rgba(255,244,216,' + (1 - (t - 470) / 90) + ')'; ctx.fillRect(LAND.x - 10, FY - 1, 20, 2); }   // impact flash on the deck
    if (q.m.name === 'death') [SL1, SL2].forEach(function (S) { var tau = t - S.t; if (tau < 0) return; var L = eo(tau / 60), al = t < FLY ? 1 : clamp(1 - (t - FLY) / 160, 0, 1); if (al <= 0) return;
      var n = Math.hypot(S.dx, S.dy), ux = S.dx / n, uy = S.dy / n, x0 = S.x - 62 * ux, y0 = S.y - 62 * uy, x1 = x0 + 124 * ux * L, y1 = y0 + 124 * uy * L;
      ctx.save(); ctx.lineCap = 'square'; ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * al) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); });
    if (q.m.name === 'reach') reachFx(ctx, q);
  }
  function reachFx(ctx, q) {
    var t = q.t;
    if (t < 440) {   // the tell: a dotted arc on the air from his hand to where it will land
      var J3 = solve(keysEval(M.reach, 300, idle(q.m.t0 + 300))), A3 = heldAt(J3, -2.7, 31, true), shown = t < 300 ? eo(t / 300) : 1, al = t < 300 ? 1 : 1 - (t - 300) / 140, blink = (Math.floor(t / 80) & 1);
      for (var i = 2; i <= 30; i++) { var v = i / 30; if (v > shown) break; var P = reachArc(A3, v); ctx.fillStyle = (i % 2 ? (blink ? 'rgba(255,74,58,' : 'rgba(255,244,216,') : 'rgba(255,74,58,') + (0.9 * al).toFixed(3) + ')'; ctx.fillRect(Math.round(P.x) - 1, Math.round(P.y) - 1, 2, 2); }
      if (shown >= 1 || t > 200) { ctx.strokeStyle = 'rgba(255,74,58,' + (0.8 * al) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(REACH.x, FY, 10, 2, 0, 0, TAU); ctx.stroke(); } }
    if (t >= 520 && t < 1220) {   // sparks along the planks while he drags it back
      var r = rng(31);
      for (var s = 520; s < Math.min(t, 1020); s += 16) { var tau = t - s; if (tau > 200) { r(); r(); r(); continue; } var cx = lerp(REACH.x, REACH.back, eio((s - 520) / 500));
        for (var k = 0; k < 2; k++) { var vx = -(30 + r() * 60), vy = -(20 + r() * 50), x = cx + vx * tau / 1000, y = FY + vy * tau / 1000 + 0.5 * 500 * (tau / 1000) * (tau / 1000), u = tau / 200;
          ctx.fillStyle = k ? 'rgba(255,210,60,' + (1 - u) + ')' : 'rgba(255,244,216,' + (1 - u) + ')'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
      if (t < 1020) { var cx2 = lerp(REACH.x, REACH.back, eio((t - 520) / 500)); ctx.fillStyle = 'rgba(42,22,12,0.6)'; ctx.fillRect(Math.round(REACH.x), Math.round(FY), Math.round(cx2 - REACH.x), 1); } }   // the gouge it leaves
  }

  /* ------------------------------------------------------------ DEATH 1: two crossing slashes cut the ASSEMBLED boss image into pieces (masks over the real drawing).
     Every frame re-simulates the pieces from the moment they fly (120 Hz), so a frozen frame is exact. */
  var DC = {}, G = 2200 / SC, BOX = { x0: BX - 62, y0: FY - 112, w: 124, h: 120 };
  function sideOf(S, x, y) { return S.dx * (y - S.y) - S.dy * (x - S.x); }
  function deathCache(stg) {
    if (DC[stg]) return DC[stg];
    var T0 = 1e6, keep = B.hist; B.hist = [{ name: 'death', t0: T0 - FLY, stageFrom: stg, stageTo: stg }];
    var R = rigItems(T0); B.hist = keep;
    var big = document.createElement('canvas'); big.width = BOX.w; big.height = BOX.h; var g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(-BOX.x0, -BOX.y0);
    R.I.forEach(function (it) { if (it.k !== 'anchor') drawPart(g, it, ''); });
    var d = g.getImageData(0, 0, BOX.w, BOX.h).data, groups = {}, x, y;
    /* the two slashes, plus two jagged fracture lines (waist and spine), give up to 11 pieces */
    function sig(wx, wy) {
      var a = sideOf(SL1, wx, wy) < 0 ? 1 : 0, b = sideOf(SL2, wx, wy) < 0 ? 2 : 0;
      var c = wy < FY - 23 + 2 * Math.sin(wx * 0.9) + (wx % 3 === 0 ? 1 : 0) ? 4 : 0, e = wx < BX + 1 + 2 * Math.sin(wy * 0.7) ? 8 : 0;
      return a + b + c + e;
    }
    for (y = 0; y < BOX.h; y++) for (x = 0; x < BOX.w; x++) if (d[(y * BOX.w + x) * 4 + 3]) { var k = sig(BOX.x0 + x + 0.5, BOX.y0 + y + 0.5); (groups[k] = groups[k] || []).push(y * BOX.w + x); }
    var r = rng(4242), pieces = [];
    Object.keys(groups).forEach(function (k) {
      var px = groups[k]; if (px.length < 10) return;
      var c = document.createElement('canvas'); c.width = BOX.w; c.height = BOX.h; var cg = c.getContext('2d'), im = cg.createImageData(BOX.w, BOX.h), sx = 0, sy = 0;
      px.forEach(function (i) { for (var q = 0; q < 4; q++) im.data[i * 4 + q] = d[i * 4 + q]; sx += i % BOX.w; sy += Math.floor(i / BOX.w); });
      cg.putImageData(im, 0, 0); outline(c);   // the cut edge gets its own dark outline
      var lx = sx / px.length + 0.5, ly = sy / px.length + 0.5, cx = BOX.x0 + lx, cy = BOX.y0 + ly, f = finish(c, lx, ly);
      var dx = cx - CC.x, dy = cy - CC.y, n = Math.hypot(dx, dy) || 1, sp = 30 + r() * 40;
      pieces.push({ P: f, x: cx, y: cy, vx: dx / n * sp + (r() - 0.5) * 20, vy: dy / n * sp * 0.5 - 120 - r() * 80, w: (r() < 0.5 ? -1 : 1) * (2 + 4 * r()), floor: FY + 1 + r() * 6, n: px.length });
    });
    var A = R.A, coins = [];
    for (var i = 0; i < 40; i++) { var an = -PI / 2 + (i / 39 - 0.5) * 2.2 + (r() - 0.5) * 0.15, spd = 150 + r() * 120; coins.push({ x: CC.x + (r() - 0.5) * 6, y: CC.y + (r() - 0.5) * 4, vx: Math.cos(an) * spd, vy: Math.sin(an) * spd, floor: FY + 1 + r() * 9, ph: r() }); }
    var avy = -200, tl = (-avy + Math.sqrt(avy * avy + 2 * G * (FY + 4 - A.cy))) / G;
    DC[stg] = { pieces: pieces, A: A, coins: coins, tl: tl, stickT: FLY + tl * 1000, avy: avy };
    return DC[stg];
  }
  function simDeath(t, stg) {
    var D = deathCache(stg), dt = 1 / 120, n = Math.max(0, Math.floor((t - FLY) / (1000 * dt))), dust = [];
    var S = D.pieces.map(function (p) { return { p: p, x: p.x, y: p.y, a: 0, vx: p.vx, vy: p.vy, w: p.w, hits: 0, landT: null }; });
    var Cn = D.coins.map(function (c) { return { c: c, x: c.x, y: c.y, vx: c.vx, vy: c.vy, hits: 0 }; });
    for (var k = 0; k < n; k++) { var tt = FLY + (k + 1) * 1000 * dt;
      S.forEach(function (s) {
        if (s.hits < 2) { s.vy += G * dt; s.y += s.vy * dt; s.a += s.w * dt; }
        s.x += s.vx * dt;
        var b = s.p.P.box, lo = -1e9; [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].forEach(function (c) { lo = Math.max(lo, s.y + rot(c[0], c[1], s.a).y); });
        if (lo > s.p.floor) { s.y -= lo - s.p.floor;
          if (s.hits === 0) { s.hits = 1; s.landT = tt; s.vy = -0.3 * s.vy; s.vx *= 0.6; s.w *= 0.45; dust.push([tt, s.x, s.p.floor, 6, 2]); }
          else if (s.vy > 0) { s.hits = 2; s.vy = 0; s.w = 0; } }
        if (s.hits === 2) s.vx *= 1 - 7 * dt; });
      Cn.forEach(function (c) { if (c.hits < 2) { c.vy += G * dt; c.y += c.vy * dt; } c.x += c.vx * dt;
        if (c.y > c.c.floor) { c.y = c.c.floor; if (c.hits === 0) { c.hits = 1; c.vy = -0.4 * c.vy; c.vx *= 0.6; } else { c.hits = 2; c.vy = 0; } }
        if (c.hits === 2) c.vx *= 1 - 8 * dt; });
    }
    /* the anchor drops last: tossed up when the fist lets go, turns crown-down and sticks in the deck */
    var A = D.A, tau = Math.max(0, (t - FLY) / 1000), stuck = tau >= D.tl, ty = stuck ? D.tl : tau;
    var An = anchorOf(A.cx + 14 * ty, A.cy + D.avy * ty + 0.5 * G * ty * ty, lerp(A.a, -0.2 + TAU * Math.round((A.a + 0.2) / TAU), eo(ty / D.tl)), false);
    if (stuck) { An.cy = FY + 4; dust.push([D.stickT, An.cx, FY, 16, 3]); }
    return { S: S, coins: Cn, A: An, dust: dust, stuckT: stuck ? D.stickT : null };
  }
  function drawDeath(ctx, t, mode, stg) {
    var R = simDeath(t, stg);
    if (R.stuckT !== null) crackDraw(ctx, t, [R.stuckT, R.A.cx, 14, 6], null);
    R.S.forEach(function (s) { var al = s.landT === null ? 1 : 1 - clamp((t - s.landT - 900) / 400, 0, 1); if (al <= 0) return;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.drawImage(mode === 'sil' ? s.p.P.blk : s.p.P.c, -s.p.P.px, -s.p.P.py); ctx.restore(); });
    var rg = ringOf(R.A);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 427, R.stuckT !== null ? FY + 1.5 : 400); ctx.clip();
    drawChain(ctx, { f: rg, c: { x: rg.x + 6, y: rg.y + 8 }, r: { x: rg.x + 3, y: Math.min(FY, rg.y + 15) } }, mode);
    drawPart(ctx, { pt: 'anchor', x: rg.x, y: rg.y, a: R.A.a, sy: 1 }, mode); ctx.restore();
    R.coins.forEach(function (c) { var sp = Math.floor(t * 0.025 + c.c.ph * 4) % 4, P = sp === 1 ? PT.coinE : PT.coin; ctx.drawImage(mode === 'sil' ? P.blk : P.c, Math.round(c.x) - P.px, Math.round(c.y) - P.py);
      if (Math.floor(t / 45 + c.c.ph * 9) % 7 === 0) { ctx.fillStyle = C.w; var X0 = Math.round(c.x), Y0 = Math.round(c.y) - 1; ctx.fillRect(X0 - 1, Y0, 3, 1); ctx.fillRect(X0, Y0 - 1, 1, 3); } });   // twinkle
    R.dust.forEach(function (e) { dustDraw(ctx, t, e); });
  }

  /* ------------------------------------------------------------ the hat in stage 3: it flies off and lands behind him */
  function hatAt(m, t) {
    var T0 = m.t0 + M.stage.tear, J = solve(poseAt(T0).p), tau = Math.max(0, (t - M.stage.tear) / 1000);
    var c0 = rot(-2.5, -24, J.H), x0 = J.neck.x + c0.x, y0 = J.neck.y + c0.y, vx = 70, vy = -100, g = 800, w = 9, floor = FY - 6;   // the hat's own centre flies
    var tl = (-vy + Math.sqrt(vy * vy + 2 * g * (floor - y0))) / g, tt = Math.min(tau, tl);
    var x = x0 + vx * tt + (tau > tl ? 5 * eo((tau - tl) / 0.07) : 0), y = y0 + vy * tt + 0.5 * g * tt * tt, a = J.H + w * tt;
    if (tau > tl) { var aEnd = Math.round(a / TAU) * TAU + 0.12; a = lerp(a, aEnd, eo((tau - tl) / 0.07)); }
    return { x: x, y: y, a: a };
  }

  /* ------------------------------------------------------------ DEATH 2: over the rail */
  function drawDeath2(ctx, R, q, layer) {   // layer 'back' (behind the rail) or 'front' (the part still on the deck side)
    var p = R.p, hx = p.x + HINGE.dx, hy = HINGE.y, t = q.t;
    var behindAll = t >= 1500;
    ctx.save(); ctx.translate(hx, hy + p.drop); ctx.rotate(p.rot); ctx.translate(-hx, -hy);
    if (layer === 'front') { if (behindAll) { ctx.restore(); return; } ctx.beginPath(); ctx.rect(hx - 200, hy, 400, 200); ctx.clip(); }
    R.I.forEach(function (it) { if (it.k !== 'anchor') drawPart(ctx, it, ''); });
    var e = R.I.filter(function (i) { return i.k === 'eye'; })[0]; if (e) eyeGlow(ctx, e.x, e.y, R.eye);
    ctx.restore();
  }
  function fistWorld(R, q) { var p = R.p, hx = p.x + HINGE.dx, hy = HINGE.y, f = R.J.aF.fist, w = rot(f.x - hx, f.y - hy, p.rot); return { x: hx + w.x, y: hy + p.drop + w.y }; }
  function splash(ctx, t) {
    var tau = t - 1820; if (tau < 0) return; var r = rng(5), u = tau / 600;
    for (var i = 0; i < 54; i++) { var vx = (r() - 0.5) * 70, vy = -(90 + r() * 170), x = BX + 62 + vx * tau / 1000, y = RAILTOP + 4 + vy * tau / 1000 + 0.5 * 380 * (tau / 1000) * (tau / 1000);
      if (y > RAILTOP + 6) continue; ctx.fillStyle = i % 3 ? 'rgba(236,246,255,' + clamp(1.2 - u, 0, 1) + ')' : 'rgba(150,190,230,' + clamp(1.2 - u, 0, 1) + ')'; var s = 2 + (i % 2); ctx.fillRect(Math.round(x), Math.round(y), s, s); }
  }

  /* ------------------------------------------------------------ the captain (PEOPLE avatar, idle; flinches when hit) */
  var CAP = { h: null, cv: null };
  function capDraw(ctx, T, q) {
    if (!CAP.h) return; var g = CAP.cv.getContext('2d'); g.clearRect(0, 0, 200, 150);
    var hitT = -1; if (q.m && q.def && q.def.hits) q.def.hits.forEach(function (h) { if (q.t >= h && q.t - h < 380) hitT = q.t - h; });
    var push = 0, anim = 'idle', tick = Math.floor(T / 100) % CAP.len, white = 0;
    if (hitT >= 0) { anim = 'hit'; tick = Math.min(CAP.lenHit - 1, Math.floor(hitT / 70)); white = hitT < 60 ? 1 : 0; push = -10 * Math.sin(PI * Math.min(1, hitT / 380)) * (1 - hitT / 760); }
    window.PEOPLE.draw(g, CAP.h, 100, 130, { size: 'stage', anim: anim, tick: tick, white: white });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; var sh = SHK;
    ctx.drawImage(CAP.cv, CAPX + push - 100 * CAPK + sh[0], CAPY - 130 * CAPK + sh[1], 200 * CAPK, 150 * CAPK); ctx.restore();
  }

  /* ------------------------------------------------------------ the frame */
  var SHK = [0, 0], DS = document.createElement('canvas'); DS.width = 1280; DS.height = 720;
  function render(T) {
    var q = poseAt(T); SHK = shakeAt(q);
    paintBg(T);
    X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.fillStyle = '#05070F'; X.fillRect(0, 0, 1280, 720);
    var ox = SHK[0], oy = SHK[1], yOff = 500 - 126 * SC - WOY * SC;
    X.drawImage(bgBack, 0, 0, WW, WH, ox, yOff + oy, WW * SC, WH * SC);
    var art = function () { X.setTransform(SC, 0, 0, SC, ox, oy); X.imageSmoothingEnabled = false; };
    var R = null, isD1 = q.m && q.m.name === 'death' && q.t >= FLY, isD2 = q.m && q.m.name === 'death2';
    if (!isD1) R = rigItems(T);
    if (isD2) { art(); drawDeath2(X, R, q, 'back'); var A2 = R.A; if (A2.back) { var rg2 = ringOf(A2); drawChain(X, { f: fistWorld(R, q), c: { x: (rg2.x + fistWorld(R, q).x) / 2, y: (rg2.y + fistWorld(R, q).y) / 2 + 4 }, r: rg2 }, ''); drawPart(X, { pt: 'anchor', x: rg2.x, y: rg2.y, a: A2.a, sy: 1 }, ''); } splash(X, q.t); }
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(bgFront, 0, 0, WW, WH, ox, yOff + oy, WW * SC, WH * SC);
    if (q.m && q.m.name === 'slam') { var dTop = 118 + WOY; for (var sx = 0; sx < WW; sx += 4) { var b = deckBump(q, sx + 2); if (b > 0.05) X.drawImage(bgFront, sx, dTop, 4, WH - dTop, sx * SC + ox, yOff + (dTop - b) * SC + oy, 4 * SC, (WH - dTop) * SC); } }
    art(); under(X, q);
    capDraw(X, T, q);
    art();
    var mode = B.sil ? 'sil' : (q.def && q.def.flash && q.t < q.def.flash) ? 'white' : '';
    var alpha = q.m && q.m.afterDeath && !M[q.m.name].dead ? clamp(q.t / 300, 0, 1) : 1;
    var hatShow = q.m && (q.m.name === 'stage' && q.m.stageTo === 3 && q.t >= M.stage.tear) ? hatAt(q.m, q.t) : (B.hatRestFor(q) || null);
    if (isD1) drawDeath(X, q.t, mode, q.m.stageFrom);
    else if (isD2) { drawDeath2(X, R, q, 'front'); if (!R.A.back) { var rg = ringOf(R.A), fw = fistWorld(R, q); if (q.t < 1500) drawChain(X, { f: fw, c: { x: (rg.x + fw.x) / 2, y: Math.max(rg.y, fw.y) + 4 }, r: rg }, ''); drawPart(X, { pt: 'anchor', x: rg.x, y: rg.y, a: R.A.a, sy: 1 }, ''); } }
    else if (!(q.m && M[q.m.name].dead && q.over)) drawRig(X, R, mode, alpha);
    if (hatShow) { var HP = PT.hat; X.save(); X.translate(hatShow.x, hatShow.y); X.rotate(hatShow.a); X.drawImage(B.sil ? HP.blk : HP.c, -HP.px + 2.5, -HP.py + 24); X.restore(); }
    if (q.m && q.m.name === 'stage' && q.t >= M.stage.tear && q.t < M.stage.tear + 500 && q.m.stageFrom < 2) scraps(X, q, R);
    over(X, q);
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (q.m && q.m.name === 'death' && q.t >= 240 && q.t < FLY) { DS.getContext('2d').drawImage(cv, 0, 0); X.filter = 'saturate(40%)'; X.drawImage(DS, 0, 0); X.filter = 'none'; }   // the freeze: the world drains to 40%
    label(q);
  }
  B.hatRestFor = function (q) { if (!q.m || stageVis(q) < 3) return null; var h = B.hist.filter(function (m) { return m.name === 'stage' && m.stageTo === 3; }).pop(); return h ? hatAt(h, 5000) : null; };
  function scraps(ctx, q, R) {   // torn cloth flies off the coat
    var tau = (q.t - M.stage.tear) / 1000, r = rng(9), J = R.J;
    for (var i = 0; i < 9; i++) { var bx = i % 2 ? J.wF.x : J.wB.x, by = (i % 2 ? J.wF.y : J.wB.y) + 16 + r() * 6, vx = (r() - 0.5) * 120, vy = -40 - r() * 80;
      var x = bx + vx * tau, y = by + vy * tau + 0.5 * 300 * tau * tau; ctx.fillStyle = C.o; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 3); ctx.fillStyle = i % 3 ? C.n : C.nL; ctx.fillRect(Math.round(x), Math.round(y), 2, 1); }
  }
  function label(q) {
    var n = q.m ? M[q.m.name].name : 'IDLE'; if (q.m && q.over && !M[q.m.name].dead) n = 'IDLE';
    X.font = "28px 'Jersey 25', monospace"; X.textAlign = 'left'; X.textBaseline = 'top';
    X.fillStyle = '#120c1c'; X.fillRect(12, 12, 300, 56); X.fillStyle = '#fff4d8'; X.fillText(n + (q.m && q.m.name === 'stage' ? ' ' + stageVis(q) : ''), 22, 14);
    X.font = "18px 'Jersey 25', monospace"; X.fillStyle = '#d9a441'; X.fillText('KEYS 1-8, D   ' + (B.auto ? 'AUTO LOOP' : 'MANUAL'), 22, 44);
  }

  /* ------------------------------------------------------------ loop, keys, auto cycle */
  var AUTO = ['idle', 'swing', 'throw', 'slam', 'reach', 'hurt', 'stage', 'stage', 'death', 'death2'], autoI = 0, nextAt = 0;
  function now() { return performance.now(); }
  function tick(ts) {
    var T = B.frozen !== null ? B.frozen : ts;
    if (B.frozen === null) {
      if (ts - B.lastKey > 3000) { B.auto = true; var m = B.hist[B.hist.length - 1], d = m ? M[m.name] : null;
        if (!m || ts - m.t0 >= d.dur + (d.dead ? 900 : 0)) { play(AUTO[autoI % AUTO.length], ts); autoI++; } } else B.auto = false;
    }
    try { render(T); } catch (e) { ERR.push(String(e && e.stack || e)); if (ERR.length < 3) console.error(e); }
    if (B.lastTs) FT.push(ts - B.lastTs); B.lastTs = ts; if (FT.length > 300) FT.shift();
    requestAnimationFrame(tick);
  }
  var KEYS = { '1': 'idle', '2': 'swing', '3': 'throw', '4': 'slam', '5': 'hurt', '6': 'stage', '7': 'death', '8': 'reach', 'd': 'death2', 'D': 'death2' };
  addEventListener('keydown', function (e) { var k = KEYS[e.key]; if (!k) return; B.frozen = null; B.lastKey = now(); B.auto = false; play(k, now()); });

  window.BOSS1 = {
    ready: false, errors: function () { return ERR.slice(); },
    fps: function () { if (FT.length < 10) return 0; var s = 0; FT.forEach(function (v) { s += v; }); return Math.round(10000 / (s / FT.length)) / 10; },
    resetFps: function () { FT = []; B.lastTs = 0; },
    freeze: function (name, ms, opt) { opt = opt || {}; B.sil = !!opt.sil; var T = 200000; B.hist = []; B.stage = opt.stage || 1; if (opt.prev) play(opt.prev.name, T - ms - opt.prev.ago, { stage: opt.stage }); play(name, T - ms, { stage: opt.stage }); B.frozen = T; render(T); return true; },
    resume: function () { B.frozen = null; B.sil = false; B.lastKey = -1e9; },
    dur: function (n) { return M[n].dur; }, pieces: function () { return deathCache(1).pieces.length; }
  };
  window.PEOPLE.ready(function () {
    try { buildParts(); CAP.h = window.PEOPLE.avatar(); CAP.len = window.PEOPLE.len(CAP.h, 'idle'); CAP.lenHit = window.PEOPLE.len(CAP.h, 'hit'); CAP.cv = document.createElement('canvas'); CAP.cv.width = 200; CAP.cv.height = 150; }
    catch (e) { ERR.push(String(e && e.stack || e)); console.error(e); }
    var go = function () { window.BOSS1.ready = true; requestAnimationFrame(tick); };
    if (document.fonts && document.fonts.load) document.fonts.load("28px 'Jersey 25'").then(go, go); else go();
  });
})();
