/* THE HARBOUR WARDEN as a module for the fight slice (brief 071). The parts rig of boss1/boss1.js (brief 069, read-only there), copied:
   every part is painted in code onto its own small canvas (1-px #120c1c outline made automatically) and placed with rotation and
   fractional positions, nearest neighbour. Moves are eased keyframes; coat flaps, beard, braids and chain read the body 100-210 ms in the past.
   Every frame is a pure function of time (the caller's game clock), so hit-stops freeze him and frame strips are exact.
   API (window.WARDEN):
     draw(ctx, x, feetY, t, state)  x/feetY = his feet on the 1280x720 canvas; state = { layer: 'back'|'under'|'body'|'over', white: bool }
     play(move, t)   'idle','enter','swing','throw','slam','reach','hurt','stage','kneel','death','death2'
     busy(t)  setStage(1|2|3)  deathPieces()  aim({...})  contacts(move)  slamAt(screenX)  dragAt(screenX)  strideNow(t)  shakeNow(t)  greyNow(t)  dur(move)  reset()
   Rig coordinates: art px with his feet at (300, 166.67); drawn at SC screen px per art px (2.6: he stands about 230 px). */
(function () {
  'use strict';
  var SC = 2.6, FY = 500 / 3, BX = 300;
  var PI = Math.PI, TAU = PI * 2;
  var ERR = [], READY = false;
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
  var C = { o: '#120c1c', n: '#1d2440', nL: '#34407a', b: '#d9a441', bD: '#8a5a1c', s: '#e0a47a', sD: '#a8624a', g: '#a4a8b0', gD: '#5e6470', e: '#ff5a3c', i: '#5a6070', iD: '#2e3240', w: '#fff4d8', m: '#7a1622', nD: '#121830', mD: '#4e0e18', mL: '#a3303a', br: '#6a4426', brL: '#9a6a3a', brD: '#3e2616', bL: '#f4d27a', sc: '#f6d2b0', sL: '#f0bc94', tat: '#2a4a8a', or: '#ff8a2c', orD: '#a84a1a', hot: '#ffd060' };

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
    /* round 071 additions (owner: "looks made fast"): a second shade and a lit edge on coat and trousers (flat, no dither), 2x2 brass buttons and fringe,
       a wide belt, boots with turned-down tops, two beads per braid, a scar across the brow; stage-2/3 parts (bare tattooed arm, coat in strips, loose hair, hot anchor) */
    PT.thigh = part(14, 18, 6, 3, function (o) {      // pivot: hip joint; knee at (0,11)
      o.R(-4, -2, 8, 14, C.m); o.R(1, -2, 3, 14, C.mD); o.R(-4, -2, 1, 14, C.mL); o.ell(0, 11, 4, 2.5, C.m); o.R(1, 9, 3, 3, C.mD);
    });
    PT.shin = part(24, 20, 11, 3, function (o) {      // pivot: knee; sole at y 13; toe to the front; a turned-down leather top
      o.R(-4, -2, 8, 15, C.iD); o.R(-8, 9, 12, 4, C.iD); o.R(-4, 2, 1, 8, C.i); o.R(-7, 9, 3, 1, C.i); o.R(-8, 12, 12, 1, C.o);
      o.R(-5, -2, 10, 4, C.br); o.R(-5, -2, 10, 1, C.brL); o.R(2, -1, 3, 3, C.brD); o.R(-5, 2, 10, 1, C.brD); o.R(-1, 4, 2, 2, C.b);
    });
    function flap(front, torn, strips) {
      return part(30, 34, 15, 2, function (o) {
        var L = front ? 20 : 21; if (strips) L += 4;
        var base = front ? C.n : C.nD;
        if (front) o.poly([[-6, 0], [8, 0], [7, L - 1], [-3, L + 1], [-14, L]], base); else o.poly([[-8, 0], [6, 0], [14, L], [4, L + 1], [-7, L - 1]], base);
        if (front) { o.line(4, 0, 4, L - 1, C.nD, 3); o.line(-6, 0, -13, L, C.nL, 2); o.line(-6, 1, -12, L - 1, C.b, 1); } else { o.line(-6, 0, 0, L, C.n, 2); o.line(6, 1, 12, L - 1, C.nL, 1); }
        o.line(front ? -14 : -7, L - 1, front ? 7 : 14, L - 1, C.b, 1);                                                                  // brass hem
        if (torn && !strips) { var cut = L - 7; o.clr(-15, cut, 30, 12); var teeth = front ? [[-10, 2], [-7, 5], [-4, 1], [-1, 4], [2, 2]] : [[-2, 3], [1, 1], [4, 5], [7, 2], [10, 4]];
          teeth.forEach(function (t) { o.R(t[0], cut, 3, t[1], base); }); o.clr(front ? -2 : 1, 8, 2, 3); o.clr(front ? 2 : -2, 13, 1, 2); }
        if (strips) { for (var x = -15; x < 15; x += 4) o.clr(x, 5 + ((x + 15) % 3), 1, 30);   // hanging in strips, ragged ends
          [[-13, 3], [-9, 6], [-5, 1], [-1, 5], [3, 2], [7, 7], [11, 3]].forEach(function (t) { o.clr(t[0], L - t[1], 3, 8); }); }
      });
    }
    PT.flapF = flap(true, false); PT.flapB = flap(false, false); PT.flapFt = flap(true, true); PT.flapBt = flap(false, true); PT.flapFs = flap(true, true, true); PT.flapBs = flap(false, true, true);
    PT.torso = part(40, 42, 20, 38, function (o) {     // pivot: waist centre (bottom); shoulders at (-12,-30) and (11,-30), neck (-1,-34)
      o.poly([[-12, 0], [12, 0], [16, -18], [17, -28], [13, -35], [-14, -35], [-18, -28], [-17, -18]], C.n);
      o.poly([[5, 0], [12, 0], [16, -18], [17, -28], [13, -35], [8, -35], [10, -24]], C.nD);                                           // the far side in shade
      o.poly([[-12, 0], [-10, 0], [-14, -18], [-15, -28], [-18, -28], [-17, -18]], C.nL);                                              // lit front edge
      o.poly([[-5, -35], [4, -35], [-1, -24]], C.nL);                                                                                     // collar
      o.line(-5, -35, -1, -24, C.b, 1); o.line(4, -35, -1, -24, C.b, 1); o.line(-1, -24, -3, -5, C.b, 1);                                // lapels and the coat's edge
      [-28, -21, -14].forEach(function (y) { o.R(-8, y, 2, 2, C.b); o.R(-8, y, 1, 1, C.bL); o.R(3, y, 2, 2, C.bD); });                  // brass buttons, 2x2
      o.R(-14, -8, 28, 5, C.o); o.R(-13, -7, 26, 3, C.br); o.R(-13, -7, 26, 1, C.brL); o.R(-5, -9, 7, 7, C.o); o.R(-4, -8, 5, 5, C.b); o.R(-3, -7, 3, 3, C.o); o.R(-4, -8, 1, 1, C.bL);   // a wide belt, a square buckle
      o.R(-21, -36, 12, 5, C.b); o.R(-21, -36, 12, 1, C.bL); o.R(-21, -32, 12, 1, C.bD); [-21, -18, -15, -12].forEach(function (x) { o.R(x, -31, 2, 2, C.b); o.R(x + 1, -30, 1, 1, C.bD); });   // epaulettes with 2x2 fringe
      o.R(9, -36, 10, 5, C.bD); o.R(9, -36, 10, 1, C.b); [10, 14].forEach(function (x) { o.R(x, -31, 2, 2, C.bD); });
    });
    function head(open) {
      return part(40, 40, 20, 32, function (o) {      // pivot: neck; painted at 1.25x; face below the hat; the glowing eye sits at (-7,-10)
        o.R(-4, -3, 8, 4, C.sD);                                                                                                           // neck
        o.poly([[-7, -1], [4, -1], [6, -6], [5, -16], [-6, -16], [-7, -10], [-8, -6]], C.s);
        o.R(3, -15, 3, 14, C.sD); o.R(2, -9, 2, 3, C.sD);                                                                                  // shade on the far cheek, the ear
        o.R(-10, -9, 3, 3, C.s); o.R(-10, -7, 2, 1, C.sD);                                                                                 // nose
        o.Rr(-8, -11, 3, 3, C.m); o.line(-9, -9.6, -3.6, -11.2, C.o, 2); o.Rr(-12, -12, 2, 1, C.o);                                       // eye socket, the ANGRY brow: low at the nose, high outside, sticking out of the face line
        o.line(-6.5, -14.5, -3.5, -9.5, C.sc, 1);                                                                                          // a pale scar across the brow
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
      o.poly([[3, -16], [9, -16], [8, -21], [4, -24]], C.nD);
      o.poly([[-10, -16], [-7, -16], [-6, -22], [-4, -24], [-9, -22]], C.nL);
      o.poly([[-22, -17], [-17, -12], [13, -12], [18, -16], [17, -21], [11, -17], [-12, -18]], C.n);                                  // the wide brim: front point forward, back corner cocked up
      o.line(-22, -17, -12, -18, C.b, 1); o.line(-12, -18, 11, -17, C.b, 1); o.line(11, -17, 17, -21, C.b, 1);                         // brass trim on the brim
      o.R(-17, -13, 30, 1, C.nL);
      o.R(-4, -21, 3, 3, C.w); o.R(-3, -20, 1, 1, C.o);                                                                                  // badge: a small skull
    }, 1.25);
    PT.hair = part(30, 24, 3, 6, function (o) {       // stage 3: loose grey hair blowing back (pivot: back of the skull)
      [[0, -3, 14, -1], [0, -1, 16, 2], [0, 1, 12, 5], [-1, 3, 15, 8], [0, 5, 10, 11]].forEach(function (s, i) { o.line(s[0], s[1], s[2], s[3], i % 2 ? C.gD : C.g, 2); });
    });
    PT.beard = part(22, 26, 11, 4, function (o) {      // pivot: chin
      o.R(-9, -3, 8, 2, C.g); o.R(-10, -2, 2, 2, C.g);                                                                                   // moustache
      o.poly([[-7, -1], [5, -1], [4, 5], [1, 10], [-3, 10], [-7, 5]], C.g); o.poly([[2, -1], [5, -1], [4, 5], [1, 10]], C.gD);
      o.line(-4, 2, -3, 8, C.gD, 1); o.line(-1, 1, 0, 8, C.gD, 1);
    });
    PT.braid = part(9, 20, 4, 2, function (o) {        // pivot: top; hangs from the beard's bottom, swings with lag; braided, two brass beads
      o.R(-1, -1, 3, 2, C.g); o.R(-1, 1, 3, 2, C.b); o.R(-1, 1, 1, 1, C.bL); o.R(-1, 3, 3, 2, C.g); o.R(0, 4, 2, 1, C.gD); o.R(-1, 5, 3, 2, C.gD); o.R(-1, 7, 3, 2, C.b); o.R(-1, 7, 1, 1, C.bL); o.R(0, 9, 2, 3, C.g); o.R(0, 12, 1, 1, C.gD);
    });
    PT.uarm = part(16, 24, 7, 4, function (o) {        // pivot: shoulder; elbow at (0,14)
      o.ell(0, 1, 4.5, 4, C.n); o.R(-4, 0, 9, 15, C.n); o.R(2, 0, 3, 15, C.nD); o.R(-4, 0, 1, 15, C.nL);
    });
    PT.uarmT = part(16, 24, 7, 4, function (o) {       // stage 2+: the sleeve ripped off at the shoulder, a bare upper arm
      o.ell(0, 1, 4.5, 4, C.n); o.R(-4, 0, 9, 5, C.n); o.R(2, 0, 3, 5, C.nD); [[-4, 2], [-1, 4], [2, 1]].forEach(function (t) { o.R(t[0], 5, 3, t[1], C.n); });
      o.R(-4, 5, 9, 10, C.s); o.R(2, 5, 3, 10, C.sD); o.R(-4, 5, 9, 1, C.n);
    });
    PT.farm = part(16, 24, 7, 3, function (o) {        // pivot: elbow; fist centre at (0,13)
      o.R(-4, -1, 8, 9, C.n); o.R(2, -1, 2, 9, C.nD); o.R(-4, -1, 1, 9, C.nL); o.R(-5, 6, 10, 3, C.b); o.R(-5, 6, 10, 1, C.bL); o.R(-5, 8, 10, 1, C.bD);   // sleeve and brass cuff
      o.R(-4, 9, 9, 8, C.s); o.R(-5, 10, 1, 5, C.s); o.R(2, 10, 3, 7, C.sD); o.R(-3, 12, 5, 1, C.sD); o.R(-3, 14, 5, 1, C.sD);          // the big fist
    });
    PT.farmT = part(16, 24, 7, 3, function (o) {       // stage 2+: the bare forearm with an anchor tattoo
      o.R(-4, -1, 8, 10, C.s); o.R(2, -1, 2, 10, C.sD); o.R(-4, -1, 1, 10, C.sL);
      o.R(-1, 0, 1, 6, C.tat); o.R(-3, 5, 5, 1, C.tat); o.R(-3, 4, 1, 1, C.tat); o.R(1, 4, 1, 1, C.tat); o.R(-2, 1, 3, 1, C.tat);        // the tattoo
      o.R(-4, 9, 9, 8, C.s); o.R(-5, 10, 1, 5, C.s); o.R(2, 10, 3, 7, C.sD); o.R(-3, 12, 5, 1, C.sD); o.R(-3, 14, 5, 1, C.sD);
    });
    function anchorPart(c1, c2, band) {
      return part(34, 40, 17, 5, function (o) {     // pivot: the ring; crown (bottom of the curve) at (0,30)
        o.ell(0, 0, 3.5, 3.5, c1); o.ell(0, 0, 1.6, 1.6, null, true);
        o.R(-11, 6, 22, 3, c2); o.R(-11, 6, 22, 1, c1); o.R(-12, 5, 2, 5, c2); o.R(10, 5, 2, 5, c2);                              // the stock
        o.R(-2, 3, 4, 25, c1); o.R(1, 3, 1, 25, c2); o.R(-2, 10, 4, 2, band);                                                            // shank, brass band
        for (var k = -12; k <= 12; k += 0.5) { var y = 18 + 11 * (1 - (k * k) / 144); o.R(k - 1, y - 1, 3, 3, k > 2 ? c2 : c1); }        // the crown's curve
        o.poly([[-15, 14], [-10, 17], [-12, 22], [-14, 20]], c1); o.poly([[15, 14], [10, 17], [12, 22], [14, 20]], c2);                  // flukes
        o.R(-1, 27, 3, 4, c1);
      });
    }
    PT.anchor = anchorPart(C.i, C.iD, C.b); PT.anchorH = anchorPart(C.hot, C.or, C.w);
    PT.eye = part(5, 5, 2, 2, function (o) { o.R(-1, -1, 3, 3, C.e); o.R(0, 0, 1, 1, C.w); });                                          // 3x3 eye, 1-px bright core
    PT.eyeE = part(5, 5, 2, 2, function (o) { o.R(-1, -1, 3, 3, C.hot); o.R(0, 0, 1, 1, C.w); });                                       // stage 3: an ember
    function links(c0, c1) { return [part(7, 6, 3, 3, function (o) { o.ell(0, 0, 2.5, 1.8, c0); o.clr(-1, 0, 2, 1); }), part(7, 4, 3, 2, function (o) { o.R(-2, 0, 5, 1, c1); })]; }
    var lk = links(C.i, C.iD); PT.link0 = lk[0]; PT.link1 = lk[1]; lk = links(C.orD, C.orD); PT.link0o = lk[0]; PT.link1o = lk[1]; lk = links(C.or, C.hot); PT.link0h = lk[0]; PT.link1h = lk[1];
    PT.coin = part(4, 4, 2, 2, function (o) { o.R(-1, -1, 2, 2, C.b); o.R(0, 0, 1, 1, C.bD); });                                         // 12 screen px with its outline
    PT.coinE = part(3, 4, 1, 2, function (o) { o.R(0, -1, 1, 2, C.b); });
  }

  /* ------------------------------------------------------------ geometry of a move (rig art px). aim() sets it from screen px just before play();
     play() freezes a copy into the move, so a move is a pure function of its own time. */
  var GEO = { land: { x: 160, y: FY - 22 }, tg: { x: 143, y: FY - 27 }, reach: { x: 107, y: FY - 22, back: BX - 64, H: 38, cap: { x: 140, y: FY - 22 } }, slam: { x: 140, y: FY - 22, crew: [] }, zone: { x: 133, rx: 60 }, stride: 46, railTop: FY - 39, deckTop: FY - 23 };
  var CG = GEO, SX = 0, BL = 220;   // CG: the geometry of the move being evaluated; SX: its stride (art px) at that time; BL: blend from the previous pose (ms)
  function copyGeo() { return JSON.parse(JSON.stringify(GEO)); }

  /* ------------------------------------------------------------ brief 087: THE OPEN WINDOW. From his last contact to the end of SWING/THROW/SLAM/REACH the fight
     hits him x1.5 (slice.js f.open). Here his guard drops for exactly that time: torso 5 art px lower (it sinks onto the hips), head 8.6 deg forward of his idle,
     the weapon arm hanging, the anchor lying on the deck (no reel-in: it is dragged home along the planks at the end), a 1.6 px stagger in the first 120 ms;
     in over 120 ms, out over 150 ms. ?open=rim (A, default): a 1-screen-px gold rim (#FFD36A, 0.7) round his body only while open. ?open=drag (B): no rim;
     the anchor scrapes home across the whole window, kicking up 3 dust puffs (dustDraw). All of it is a function of the move's time (strips stay exact). */
  var OPEN = { look: /[?&]open=drag(&|$)/.test(location.search) ? 'drag' : 'rim', inMs: 120, outMs: 150, stag: 120, stagPx: 1.6, sink: 5, lean: -0.22, headA: -0.06, rim: '#FFD36A', rimA: 0.85,
    arm: { fS: 0.12, fE: 0.06, bS: -0.12, bE: 0.3 }, eye: 0.75, dragA: [220, 520, 3.5], puffs: [0.08, 0.42, 0.76], bDelay: 150 };
  var OPENMV = { swing: 1, throw: 1, slam: 1, reach: 1 };
  function openStart(m) { if (!m || !OPENMV[m.name]) return null; var c = contactsOf(m.name, m.geo); return c.length ? c[c.length - 1] : null; }   // move time of his last contact
  function openW(m, t) {   // 0..1: how far his guard is down at move time t
    var c0 = openStart(m); if (c0 === null || t < c0 || B.noOpen) return 0; var k = m.k || 1, d = M[m.name].dur;
    if (t < d) return eo((t - c0) / (OPEN.inMs * k));
    if (B.openHold) return 1;   // the fight still holds him open (a card's clip freezes the fight, not his clock): the sag holds
    return 1 - eio((t - d) / (OPEN.outMs * k));
  }
  function openPose(m, t, p, w) {
    var c0 = openStart(m), tau = (t - c0) / (m.k || 1), A = OPEN.arm;
    if (m.name === 'slam') { p.headA -= 0.15 * w; }   // he is already down on one knee: the head drops further
    else { p.lean = lerp(p.lean, OPEN.lean, w); p.headA = lerp(p.headA, OPEN.headA, w); }
    p.lift -= OPEN.sink * w;   // the torso sinks onto the hips
    p.fS = lerp(p.fS, A.fS, w); p.fE = lerp(p.fE, A.fE, w); p.bS = lerp(p.bS, A.bS, w); p.bE = lerp(p.bE, A.bE, w);
    p.eye = lerp(p.eye, OPEN.eye, w); p.flap = lerp(p.flap, -0.12, w);
    if (tau >= 0 && tau < OPEN.stag) p.x += OPEN.stagPx * Math.sin(PI * tau / OPEN.stag);   // knocked off balance by his own blow
    return p;
  }
  function openLie(m, c0) {   // where (art px on the deck) and from when (move time) the anchor lies still
    var G = m.geo;
    if (m.name === 'swing') return { t: 550, x: G.land.x - 2 };
    if (m.name === 'throw') return { t: 560, x: G.tg.x, fall: 120 };   // it drops out of the air onto the planks
    if (m.name === 'slam') return { t: Math.max(c0, 1180), x: G.slam.x };
    return { t: 1020, x: G.reach.back };   // reach: its drag runs on to here, then it lies
  }
  function openDrag(m, c0, L) {   // when the anchor starts being dragged home (move time)
    var d = M[m.name].dur, k = m.k || 1, D = OPEN.dragA;
    if (OPEN.look === 'drag') return Math.max(L.t + (L.fall || 0), c0 + OPEN.bDelay * k);
    return d - clamp(Math.abs(L.x - REST.cx) * D[2], D[0], D[1]) * k;
  }
  function openDragX(m, t, L, t0) { var d = M[m.name].dur; return t < t0 ? L.x : lerp(L.x, REST.cx + SX, eio((t - t0) / (d - t0))); }
  function openAnchor(q, J, A0) {
    var m = q.m, t = q.t, c0 = openStart(m); if (c0 === null || t < c0 || t >= M[m.name].dur) return A0;
    var L = openLie(m, c0); if (t < L.t) return A0;   // the blow itself still plays (the smash into the planks, the reach's drag)
    var f = J.aF.fist, d = M[m.name].dur;
    if (L.fall && t < L.t + L.fall) { var v = ei((t - L.t) / L.fall), cy0 = lerp(m.geo.tg.y, FY, v); return anchorOf(L.x, cy0, lerp(PI / 2, angTo(f.x, f.y, L.x, FY), v), false); }
    var t0 = openDrag(m, c0, L), cx = openDragX(m, t, L, t0), A = anchorOf(cx, FY, angTo(f.x, f.y, cx, FY), false), u = t < t0 ? 0 : (t - t0) / (d - t0);
    if (u > 0.7) A = anchorBlend(A, restA(), eio((u - 0.7) / 0.3));   // the last of the drag sets it upright at his feet (his rest)
    return A;
  }
  function openPuffs(ctx, q) {   // B: the scrape kicks up three puffs of the existing deck dust, each at the anchor's crown when it was there
    var m = q.m, c0 = openStart(m); if (c0 === null || q.t < c0) return; var L = openLie(m, c0), t0 = openDrag(m, c0, L), d = M[m.name].dur;
    OPEN.puffs.forEach(function (fr, i) { var tp = t0 + fr * (d - t0); if (q.t < tp) return; var keep = SX; SX = strideOf(m, tp); var x = openDragX(m, tp, L, t0); SX = keep;
      dustDraw(ctx, tp + (q.t - tp) * 2, [tp + i, x, FY, 7, 3]); });   // played at 2x: 350 ms a puff, so none is cut by the next move
  }
  function aim(o) {
    var ax = function (v) { return BX + (v - o.x) / SC; }, ay = function (v) { return FY + (v - o.y) / SC; };
    if (o.land) GEO.land = { x: ax(o.land.x), y: ay(o.land.y) };                 // every strike point is the target's BODY CENTRE (screen px in, art px kept)
    if (o.tg) GEO.tg = { x: ax(o.tg.x), y: ay(o.tg.y) };
    if (o.reach) { var rx = ax(o.reach.x); GEO.reach = { x: rx, y: ay(o.reach.y), back: BX - 64, H: 30 + 0.06 * (BX - rx), cap: { x: ax(o.reach.cap.x), y: ay(o.reach.cap.y) } }; }
    if (o.slam) GEO.slam = { x: ax(o.slam.x), y: ay(o.slam.y), crew: (o.slam.crew || []).map(ax) };
    if (o.zone) GEO.zone = { x: ax(o.zone.x), rx: o.zone.rx / SC };
    if (o.stride !== undefined) GEO.stride = o.stride / SC;
    if (o.railTop !== undefined) GEO.railTop = ay(o.railTop);
    if (o.deckTop !== undefined) GEO.deckTop = ay(o.deckTop);
  }

  /* ------------------------------------------------------------ poses */
  var F = ['x', 'y', 'hip', 'lift', 'lean', 'headA', 'fS', 'fE', 'bS', 'bE', 'eye', 'flap', 'mouth', 'sy', 'rot', 'drop', 'kn', 'wk'];
  var REST = { cx: BX - 29, cy: FY, a: 0.1 };   // the anchor resting on the deck in front of him
  function idle(T) {   // stage 2 breathes faster and leans in; stage 3 faster still, leaning forward
    var sg = B.stage || 1, per = sg >= 3 ? 1400 : sg >= 2 ? 1900 : 2400, lean0 = sg >= 3 ? -0.15 : sg >= 2 ? -0.08 : -0.04, bk = sg >= 3 ? 1.6 : 1;
    var ph = (T % per) / per * TAU, br = (1 - Math.cos(ph)) / 2 * bk, sw = Math.sin(ph);
    var fl = 1 + 0.12 * Math.sin(T * 0.031) + 0.08 * Math.sin(T * 0.0173 + 1) - ((Math.floor(T / 140) % 13 === 4) ? 0.45 : 0);
    return { x: BX + 0.6 * sw, y: FY, hip: sg >= 3 ? 23.2 : 24, lift: 0.67 * br, lean: lean0 + 0.022 * sw, headA: -0.09 + 0.03 * Math.sin(ph + 0.9), fS: 0.5 + 0.03 * sw, fE: 0.2, bS: -0.45 + 0.05 * Math.sin(ph + 0.5), bE: 0.35 + 0.04 * br,
      eye: fl + 0.18 * Math.sin(ph * 2), flap: 0.05 * Math.sin(ph - 0.8), mouth: 0, sy: 1, rot: 0, drop: 0, kn: 0, wk: 0 };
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
  var LEGX = { F: -4, B: 5 };
  function legPose(p) {   // crouch from the hip height (both knees bend), blended into the kneel by p.kn; p.wk swings the legs for a stride
    var th = p.hip < 24 ? Math.acos(clamp(p.hip / 24, 0, 1)) : 0, k = clamp(p.kn || 0, 0, 1), w = p.wk || 0;
    return { fT: lerp(0.12 + th, 1.1, k) + w, fK: lerp(-0.12 - 2 * th, -1.75, k) - 0.7 * Math.max(0, -w), bT: lerp(-0.12 + th, -0.15, k) - w, bK: lerp(0.12 - 2 * th, -1.35, k) - 0.7 * Math.max(0, w) };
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
  function restA() { return anchorOf(REST.cx + SX, REST.cy, REST.a, false); }
  function toRest(A, u, arc) { var R = anchorBlend(A, restA(), eio(u)); R.cy -= (arc || 0) * Math.sin(PI * clamp(u, 0, 1)); return R; }
  function fxList(d, k) { var v = d[k]; return typeof v === 'function' ? v() : (v || []); }
  var M = {};
  M.idle = { dur: 2400, keys: [], name: 'IDLE' };
  /* SWING: he strides into the gap (GEO.stride), the anchor goes over his head and lands on GEO.land at 470 ms, drags back, he strides home */
  function strideOf(m, t) { if (!m || m.name !== 'swing') return 0; var s = m.geo.stride; if (t < 350) return -s * eio(t / 350); if (t < 900) return -s; if (t < 1300) return -s * (1 - eio((t - 900) / 400)); return 0; }
  function hopOf(m, t) { if (!m || m.name !== 'swing') return 0; if (t < 350) return 11 * Math.sin(PI * t / 350); if (t > 900 && t < 1300) return 8 * Math.sin(PI * (t - 900) / 400); return 0; }   // he LUNGES: both feet leave the deck, he lands planted (no sliding)
  M.swing = { dur: 1300, name: 'SWING', hits: [470],
    keys: [[350, { lean: 0.3, x: BX + 3, fS: -2.45, fE: -0.3, bS: 0.75, bE: 0.7, headA: -0.14, eye: 2.6, hip: 23, flap: 0.25 }],
      [470, { lean: -0.34, x: BX - 4, fS: 1.9, fE: 0.05, bS: -0.7, bE: 0.5, headA: -0.2, eye: 1.9, hip: 21.5, flap: -0.35 }, 'ei'],
      [550, { lean: -0.34, x: BX - 4, fS: 1.9, fE: 0.05, bS: -0.7, bE: 0.5, headA: -0.2, eye: 1.9, hip: 21.5, flap: -0.35 }],
      [900, { lean: -0.16, x: BX - 2, fS: 0.85, fE: 0.55, bS: -0.3, bE: 0.4, headA: -0.1, eye: 1.2, hip: 22.5 }]],
    shakes: [[350, 4, 160]],   /* brief 078: the contact shake (470) comes from the fight's feel() ladder; 350 is his own landing stomp */ dust: function () { return [[350, BX - CG.stride - 6, FY, 16, 4], [350, BX - CG.stride + 8, FY, 10, 3], [520, CG.land.x - 2, FY, 14, 3], [1300, BX + 4, FY, 10, 3]]; }, cracks: function () { return [[520, CG.land.x - 2, 16, 5]]; },
    anchor: function (t, J, at) {
      var phi0 = -2.5, LAND = CG.land;
      if (t < 350) { var u = eio(t / 350); return anchorBlend(restA(), heldAt(J, lerp(REST.a, phi0, u), 31, u > 0.35), u); }
      var J4 = at(470), f4 = J4.aF.fist, phL = angTo(f4.x, f4.y, LAND.x, LAND.y); while (phL > phi0) phL -= TAU;
      var rL = Math.hypot(LAND.x - f4.x, LAND.y - f4.y);
      if (t < 470) { var v = (t - 350) / 120, ph = lerp(phi0, phL, ei(v)), r = lerp(31, rL, ei(v)), d = dir(ph), f = J.aF.fist; return anchorOf(f.x + r * d.x, f.y + r * d.y, ph, ph > -PI); }
      var DK = LAND.x - 2, fj = J.aF.fist;   // 470 ms: the crown is IN his body centre (the damage frame); it smashes on down into the planks by 520
      if (t < 520) { var w = eo((t - 470) / 50), cx0 = lerp(LAND.x, DK, w), cy0 = lerp(LAND.y, FY, w); return anchorOf(cx0, cy0, angTo(fj.x, fj.y, cx0, cy0), false); }
      if (t < 550) return anchorOf(DK, FY, angTo(fj.x, fj.y, DK, FY), false);
      var back = BX - 68 - CG.stride, A9 = function (tt, JJ) { var cx = lerp(DK, back, eio((tt - 550) / 350)), f = JJ.aF.fist; return anchorOf(cx, FY, angTo(f.x, f.y, cx, FY), false); };
      if (t < 900) return A9(t, J);
      return toRest(A9(900, at(900)), (t - 900) / 400, 10);
    } };
  /* THROW: two turns of the anchor round his fist, thrown flat across the gap to GEO.tg (contact 560 ms), yanked back on the chain */
  M.throw = { dur: 1400, name: 'THROW', hits: [560],
    keys: [[120, { fS: 2.5, fE: 0.25, lean: 0.04, bS: 0.5, bE: 0.6, eye: 1.6 }],
      [400, { fS: 2.95, fE: 0.12, lean: 0.12, x: BX + 1.5, bS: 0.65, bE: 0.5, headA: -0.12, eye: 2.2, flap: 0.15 }],
      [560, { fS: 1.65, fE: 0, lean: -0.32, x: BX - 4, bS: -0.7, bE: 0.4, headA: -0.18, hip: 22, eye: 2.4, flap: -0.3 }, 'ei'],
      [860, { fS: 0.6, fE: 1.1, lean: 0.22, x: BX + 2, bS: 0.35, bE: 0.6, hip: 23, headA: -0.04, eye: 1.4, flap: 0.2 }]],
    /* brief 078: the contact shake at 560 comes from feel() */ dust: function () { return [[560, CG.tg.x + 3, CG.tg.y - 4, 8, 2]]; },
    anchor: function (t, J, at) {
      function circ(th, JJ) { var f = JJ.aF.fist, dx = 25 * Math.cos(th), dy = -4 + 7 * Math.sin(th); return anchorOf(f.x + dx, f.y + dy, angTo(f.x, f.y, f.x + dx, f.y + dy), Math.sin(th) < 0); }
      if (t < 120) return anchorBlend(restA(), circ(-PI, J), eio(t / 120));
      if (t < 400) return circ(lerp(-PI, -3 * PI, eio((t - 120) / 280)), J);
      var A4 = circ(-3 * PI, at(400)), TG = CG.tg;
      if (t < 560) { var v = eo((t - 400) / 160); return anchorOf(lerp(A4.cx, TG.x, v), lerp(A4.cy, TG.y, v), lerp(A4.a, PI / 2, v), false); }
      function yank(tt, JJ) { var u = (tt - 560) / 300, e = eio(u), f = JJ.aF.fist; return anchorOf(lerp(TG.x, f.x - 6, e), lerp(TG.y, f.y + 8, e) + 12 * Math.sin(PI * u), PI / 2 - PI * e, false); }
      if (t < 860) return yank(t, J);
      return toRest(yank(860, at(860)), (t - 860) / 540, 8);
    } };
  /* SLAM: both hands up (the red zone grows on GEO.zone), down at 1140 ms in front of him; a shock ring runs along the deck; he kneels until 2020 */
  var SLAMX = BX - 62, SHOCK = { r: 270, ms: 700 };
  M.slam = { dur: 2200, name: 'SLAM',
    keys: [[300, { hip: 25, lean: 0.06, fS: 2.0, fE: 0.6, bS: 2.0, bE: 0.6, eye: 1.6, headA: -0.05 }],
      [1000, { hip: 27.5, sy: 1.12, lean: 0.17, fS: 2.95, fE: 0.22, bS: 2.85, bE: 0.32, eye: 2.8, headA: 0.06, x: BX + 1, flap: 0.1 }],
      [1140, { hip: 19, kn: 1, lean: -0.55, fS: 1.1, fE: 0.2, bS: 1.0, bE: 0.3, eye: 2, headA: -0.25, x: BX - 4, flap: -0.4 }, 'ei'],
      [1320, { hip: 16, kn: 1, lean: -0.42, fS: 0.95, fE: 0.45, bS: 0.6, bE: 0.7, headA: -0.35, eye: 1.2, x: BX - 4 }],
      [2020, { hip: 16, kn: 1, lean: -0.34, fS: 0.85, fE: 0.55, bS: 0.45, bE: 0.75, headA: -0.22, eye: 1.3, x: BX - 3.5 }]],
    /* brief 078: the contact shake at 1140 comes from feel() */ dust: function () { return [[1180, CG.slam.x, FY, 22, 4], [1180, CG.slam.x + 30, FY, 10, 3]]; }, cracks: function () { return [[1180, CG.slam.x, 26, 7]]; },
    anchor: function (t, J, at) {
      function up(JJ, tt) { var tr = tt > 850 ? 0.04 * Math.sin(tt * 0.09) : 0; return heldAt(JJ, JJ.aF.a2 + 0.15 + tr, 31, false); }
      if (t < 300) return anchorBlend(restA(), up(J, t), eio(t / 300));
      if (t < 1000) return up(J, t);
      var SP = CG.slam, J11 = at(1140), f1 = J11.aF.fist, aH = angTo(f1.x, f1.y, SP.x, SP.y), rH = Math.hypot(SP.x - f1.x, SP.y - f1.y), A10 = up(at(1000), 1000);   // thrown far: the crown comes down IN the captain's body centre at 1140
      if (t < 1140) { var v = ei((t - 1000) / 140), a = lerp(A10.a, aH, v), r = lerp(31, rH, v), d = dir(a), f = J.aF.fist; return anchorOf(f.x + r * d.x, f.y + r * d.y, a, false); }
      var fj = J.aF.fist;
      if (t < 1180) { var w = eo((t - 1140) / 40), cy = lerp(SP.y, FY, w); return anchorOf(SP.x, cy, angTo(fj.x, fj.y, SP.x, cy), false); }
      if (t < 2020) return anchorOf(SP.x, FY, angTo(fj.x, fj.y, SP.x, FY), false);
      return toRest(anchorOf(SP.x, FY, angTo(fj.x, fj.y, SP.x, FY), false), (t - 2020) / 180, 14);
    } };
  /* WAIT (between his moves; scaled to the wait the fight gives him): one step toward us and back with the anchor twirling at his fist,
     then the last 40% he plants his feet, grips the chain and his eye flares (the tell is coming) */
  M.wait = { dur: 1000, name: 'WAIT', hold: true,
    keys: [[300, { x: BX - 7, wk: 0.32, hip: 23, lean: -0.1, fS: 0.9, fE: 0.5, eye: 1.3 }], [420, { x: BX - 7, wk: 0, hip: 23.5 }],
      [600, { x: BX - 1, wk: -0.25, hip: 23, lean: 0.02, fS: 1.0, fE: 0.6, eye: 1.4 }], [700, { x: BX, wk: 0, hip: 24 }],
      [1000, { x: BX, hip: 22.6, lean: -0.16, fS: 1.25, fE: 0.45, bS: -0.2, bE: 0.9, headA: -0.16, eye: 2.9 }]],
    anchor: function (t, J) {
      function circ(th, JJ) { var f = JJ.aF.fist, dx = 22 * Math.cos(th), dy = 10 + 6 * Math.sin(th); return anchorOf(f.x + dx, f.y + dy, angTo(f.x, f.y, f.x + dx, f.y + dy), Math.sin(th) < 0); }
      if (t < 120) return anchorBlend(restA(), circ(-PI / 2, J), eio(t / 120));
      if (t < 600) return circ(lerp(-PI / 2, -PI / 2 - TAU, eio((t - 120) / 480)), J);
      var H = heldAt(J, J.aF.a2 + 0.1, 31, false); if (t < 760) return anchorBlend(circ(-PI / 2 - TAU, J), H, eio((t - 600) / 160)); return H;
    } };
  M.hurt = { dur: 300, name: 'HURT', keys: [[60, { headA: 0.32, x: BX + 2, lean: 0.12, eye: 0.4, flap: 0.2 }, 'eo']], flash: 60 };
  /* STAGE: 1.0 s (the rig's 1.2 s scaled); the coat tears at 333 ms, in stage 3 the hat flies off and lands inside the move */
  M.stage = { dur: 1000, name: 'STAGE', tear: 333, shakes: [[333, 5, 400]],
    keys: [[208, { lean: -0.12, hip: 22.5, fS: 0.55, fE: 1.15, bS: 0.4, bE: 1.2, headA: -0.22, eye: 1.5 }],
      [375, { lean: 0.2, hip: 24.5, fS: 2.25, fE: 0.15, bS: -2.1, bE: -0.2, headA: 0.55, mouth: 1, eye: 3, flap: 0.45 }, 'eo'],
      [667, { lean: 0.17, hip: 24.5, fS: 2.1, fE: 0.2, bS: -2.0, bE: -0.25, headA: 0.5, mouth: 1, eye: 3, flap: 0.3 }]] };
  /* ENTRANCE 1.2 s: he stands on the moored ship's rail (GEO enter offsets), crouches, leaps, falls onto our deck at 700 ms, absorbs it, stands */
  var ENT = { dx: 23, dy: -65 };
  M.enter = { dur: 1200, name: 'ENTER', shakes: [[700, 12, 420]], dust: [[700, BX - 14, FY, 14, 4], [700, BX + 14, FY, 12, 3]], cracks: [[700, BX - 2, 22, 6]],
    keys: [[0, { x: BX + ENT.dx, y: FY + ENT.dy, hip: 21.5, lean: 0.12, fS: 0.4, fE: 0.5, bS: -0.5, bE: 0.6, headA: 0.05, eye: 1.6 }],
      [200, { x: BX + ENT.dx + 1, y: FY + ENT.dy, hip: 19, lean: 0.24, fS: 0.9, fE: 0.6, bS: 0.6, bE: 0.7, eye: 2.2, headA: -0.05 }],
      [380, { x: BX + ENT.dx * 0.55, y: FY + ENT.dy - 18, hip: 25.5, lean: -0.08, fS: 2.2, fE: 0.3, bS: -1.6, bE: 0.3, headA: -0.12, eye: 2.6, flap: 0.3 }, 'eo'],
      [700, { x: BX, y: FY, hip: 24, lean: -0.18, fS: 1.6, fE: 0.3, bS: -1.2, bE: 0.4, headA: -0.15, eye: 2.4, flap: 0.45 }, 'ei'],
      [790, { x: BX - 1, y: FY, hip: 17, kn: 0.7, lean: -0.42, fS: 0.9, fE: 0.4, bS: 0.5, bE: 0.7, headA: -0.3, eye: 2.4, flap: -0.3 }, 'eo'],
      [1050, { x: BX, hip: 21, kn: 0.2, lean: -0.12, headA: -0.14, eye: 1.8 }]],
    anchor: function (t, J) { var H = heldAt(J, J.aF.a2 + 0.25, 31, false); if (t < 700) return H; if (t < 760) return anchorBlend(H, anchorOf(SLAMX + 6, FY, 0.4, false), eo((t - 700) / 60)); return toRest(anchorOf(SLAMX + 6, FY, 0.4, false), (t - 760) / 400, 3); } };
  /* KNEEL (the BREAK window): SLAM's recovery pose, held; the anchor stays planted where the slam would leave it; he pants */
  M.kneel = { dur: 300, name: 'KNEEL', hold: true, shakes: [[240, 4, 200]], dust: [[240, BX - 12, FY, 8, 2]],
    keys: [[300, { hip: 16, kn: 1, lean: -0.36, fS: 0.85, fE: 0.55, bS: 0.45, bE: 0.75, headA: -0.26, eye: 1.0, x: BX - 3.5, flap: -0.1 }, 'eo']],
    anchor: function (t, J) { var f = J.aF.fist; return anchorOf(SLAMX, FY, angTo(f.x, f.y, SLAMX, FY), false); } };
  /* DEATH 1 timeline: slash 1 drawn 0-60, hit-stop 60-120; slash 2 drawn 120-180, hit-stop 180-240; freeze, screen at 40% saturation 240-360; pieces fly at 360 */
  var CC = { x: BX - 1, y: FY - 44 }, FLY = 360;
  var SL1 = { x: CC.x, y: CC.y, dx: 1, dy: 0.62, t: 0 }, SL2 = { x: CC.x + 2, y: CC.y + 3, dx: 1, dy: -0.85, t: 120 };
  M.death = { dur: 2200, name: 'DEATH', hold: true, shakes: [[60, 7, 130], [180, 7, 130]], dead: true,
    keys: [[60, { lean: 0.1, headA: 0.22, fS: 2.3, fE: 0.4, bS: 0.5, bE: 0.7, eye: 3, x: BX + 1, mouth: 1 }, 'eo']],
    anchor: function (t, J) { return anchorBlend(restA(), heldAt(J, J.aF.a2 + 0.2, 31, false), eo(t / 60)); } };
  /* REACH SLAM: 300 ms tell (dotted arc), 140 ms flight in a high arc to GEO.reach.x (contact 440 ms), crack stays 2 s, 500 ms drag back along the deck */
  function reachArc(A0, v) { var R = CG.reach; return { x: lerp(A0.cx, R.x, v), y: lerp(A0.cy, R.y, v) - R.H * 4 * v * (1 - v) * (1 - 0.3 * v) }; }   // ends IN the mate's body centre
  function dragX(t) { var R = CG.reach; return lerp(R.x, R.back, eio((t - 520) / 500)); }
  function dragY(x) { var C2 = CG.reach.cap, k = (x - C2.x) / 7; return FY - (FY - C2.y) * Math.exp(-k * k); }   // on the drag it snags up through the captain's body centre
  M.reach = { dur: 2450, name: 'REACH SLAM', /* brief 078: the contact shake at 440 comes from feel() */ dust: function () { return [[500, CG.reach.x, FY, 14, 3]]; }, cracks: function () { return [[500, CG.reach.x, 18, 6]]; }, crackLife: 2000,
    keys: [[300, { lean: 0.26, x: BX + 2, fS: -2.65, fE: -0.2, bS: 0.9, bE: 0.6, hip: 22, eye: 2.8, headA: -0.1, flap: 0.25 }],
      [440, { lean: -0.3, x: BX - 3, fS: 2.3, fE: 0.0, bS: -0.8, bE: 0.4, hip: 21, eye: 2.2, headA: -0.18, flap: -0.3 }, 'ei'],
      [520, { lean: -0.3, x: BX - 3, fS: 2.3, fE: 0.0, bS: -0.8, bE: 0.4, hip: 21, eye: 2.2, headA: -0.18, flap: -0.3 }],
      [1020, { lean: 0.3, x: BX + 3, fS: 0.4, fE: 1.3, bS: 0.4, bE: 0.6, hip: 22, eye: 1.6, headA: -0.06, flap: 0.25 }],
      [1500, { idle: 1 }]],
    anchor: function (t, J, at) {
      if (t < 300) { var u = eio(t / 300); return anchorBlend(restA(), heldAt(J, lerp(REST.a, -2.7, u), 31, u > 0.35), u); }
      var A3 = heldAt(at(300), -2.7, 31, true);
      if (t < 440) { var v = ei((t - 300) / 140), P = reachArc(A3, v), P2 = reachArc(A3, Math.min(1, v + 0.02)), P0 = reachArc(A3, Math.max(0, v - 0.02)); return anchorOf(P.x, P.y, angTo(P0.x, P0.y, P2.x, P2.y), v < 0.25); }
      var P9 = reachArc(A3, 0.98), aL = angTo(P9.x, P9.y, CG.reach.x, CG.reach.y);
      if (t < 500) { var w = eo((t - 440) / 60), cy0 = lerp(CG.reach.y, FY, w); return anchorOf(CG.reach.x, cy0, lerp(aL, angTo(J.aF.fist.x, J.aF.fist.y, CG.reach.x, FY), w), false); }
      if (t < 520) return anchorOf(CG.reach.x, FY, angTo(J.aF.fist.x, J.aF.fist.y, CG.reach.x, FY), false);
      var D = function (tt, JJ) { var cx = dragX(tt), cy = dragY(cx), f = JJ.aF.fist; return anchorOf(cx, cy, angTo(f.x, f.y, cx, cy), false); };
      if (t < 1020) return D(t, J);
      return toRest(D(1020, at(1020)), (t - 1020) / 480, 10);
    } };
  /* DEATH 2: he staggers back to the rail and tips over it (hinge on the rail top); the anchor follows him over */
  M.death2 = { dur: 2200, name: 'DEATH 2', hold: true, dead: true, shakes: [[950, 4, 260]], dust: function () { return [[950, BX + 44, CG.deckTop, 6, 2]]; } };
  function death2Keys(dt) {
    M.death2.keys = [[200, { headA: 0.4, lean: 0.25, x: BX + 4, y: FY - 1, fS: 1.2, fE: 1.4, bS: -1.2, bE: 0.6, eye: 0.7, mouth: 1, flap: 0.3 }, 'eo'],
      [450, { headA: 0.1, lean: 0.1, x: BX + 15, y: lerp(FY, dt, 0.2), fS: -0.6, fE: 0.8, bS: 0.9, bE: 0.4, hip: 22.5, mouth: 1 }],
      [700, { headA: 0.45, lean: 0.33, x: BX + 28, y: lerp(FY, dt, 0.5), fS: 1.6, fE: 0.3, bS: -1.6, bE: 0.3, hip: 23.5 }],
      [950, { headA: 0.3, lean: 0.28, x: BX + 40, y: dt, fS: 2.4, fE: 0.2, bS: -2.2, bE: 0.3, hip: 23, eye: 0.4, rot: 0 }, 'eo'],
      [1500, { rot: 1.95, headA: 0.5, fS: 2.9, bS: 2.6, eye: 0.15, mouth: 1 }, 'ei'],
      [1550, { drop: 0 }], [1900, { drop: 80, eye: 0 }, 'ei']];
  }
  death2Keys(GEO.deckTop);
  M.death2.anchor = function (t, J) {
    var DT = CG.deckTop;
    if (t < 1150) return restA();
    var u = (t - 1150) / 500; if (u < 1) { var e = eio(u), cx = lerp(REST.cx, BX + 38, e), cy = lerp(FY, DT + 1, e), f = J.aF.fist; return anchorOf(cx, cy, lerp(REST.a, angTo(f.x, f.y, cx, cy), e), false); }
    var v = (t - 1650) / 300, e2 = ei(v); return anchorOf(lerp(BX + 38, BX + 64, e2), DT + 1 - 34 * Math.sin(PI * Math.min(1, v) * 0.6) + (v > 0.6 ? 140 * (v - 0.6) * (v - 0.6) : 0), PI / 2 + 2.2 * e2, v > 0.55);
  };

  /* ------------------------------------------------------------ the timeline (T = the caller's clock in ms) */
  var B = { hist: [], stage: 1, hatM: null, n: 0, lastT: 0 };
  function moveAt(T) { for (var i = B.hist.length - 1; i >= 0; i--) if (B.hist[i].t0 <= T) return B.hist[i]; return null; }
  function poseOf(m, t) {
    var d = M[m.name], base = idle(m.t0 + t), p;
    if (t >= d.dur) p = d.hold ? keysEval(d, d.dur, base) : base; else p = keysEval(d, t, base);
    if (m.name === 'stage' && t > 375 && t < 667) { p.headA += 0.03 * Math.sin(t * 0.13); p.x += 0.35 * Math.sin(t * 0.21); }
    if (m.name === 'slam' && t > 850 && t < 1000) p.x += 0.3 * Math.sin(t * 0.17);
    if (m.name === 'kneel' && t > 300) { var ph = (t - 300) / 760 * TAU; p.lift = 0.8 * (1 - Math.cos(ph)) / 2; p.headA += 0.05 * Math.sin(ph); p.eye = 0.9 + 0.25 * Math.sin(t * 0.02); }   // he pants on one knee
    var ow = openW(m, t);   // brief 087: his guard drops in the open window
    if (m.name === 'swing') { var hh = hopOf(m, t) * (t > 900 ? 1 - 0.7 * ow : 1); p.x += strideOf(m, t); p.y -= hh; if (hh > 0) { var hk = hh / (t < 350 ? 11 : 8); p.wk = (t < 350 ? 0.35 : -0.3) * hk; p.hip = lerp(p.hip, Math.min(p.hip, 22.5), hk); } }   // open: the hop home becomes a tired 2-3 px shuffle
    if (ow > 0) openPose(m, t, p, ow);
    var bl = m.bl || BL; if (m.from && t < bl) { var u = eio(t / bl); F.forEach(function (f) { if (m.from[f] !== undefined) p[f] = lerp(m.from[f], p[f], u); }); }
    return p;
  }
  function poseAt(T) {
    var m = moveAt(T); if (!m) return { p: idle(T), m: null, t: 0 };
    var d = M[m.name], t = (T - m.t0) * (m.k || 1);   // stage 3: his attacks play 15% faster (move time runs at 1/0.85)
    return { p: poseOf(m, t), m: m, t: t, def: d, over: t >= d.dur && !d.hold };
  }
  function jointsAt(T) { return solve(poseAt(T).p); }
  function anchorAt(T, J) {
    var q = poseAt(T); SX = q.m && !q.over ? strideOf(q.m, q.t) : 0; CG = q.m ? q.m.geo : GEO;
    var A = (!q.m || q.over || !q.def.anchor) ? restA() : q.def.anchor(q.t, J, function (tt) { return solve(poseOf(q.m, tt)); });
    if (q.m && !q.over) A = openAnchor(q, J, A);   // brief 087: in the open window the anchor lies on the deck (no reel-in)
    var bl = q.m && q.m.bl || BL; if (q.m && q.m.fromA && q.t < bl) A = anchorBlend(q.m.fromA, A, eio(q.t / bl));
    return A;
  }
  function play(name, T, ms) {
    if (!M[name]) return null; if (T === undefined) T = B.lastT;
    var prev = moveAt(T), from = null, fromA = null;
    if (prev && !M[prev.name].dead && name !== 'enter' && READY) { try { from = poseAt(T).p; fromA = anchorAt(T, solve(from)); } catch (e) { from = null; } }
    var st = B.stage, m = { name: name, t0: T, geo: copyGeo(), k: ms ? M[name].dur / Math.max(150, ms) : kOf(name), stageFrom: st, stageTo: name === 'stage' ? Math.min(3, st + 1) : st, from: from, fromA: fromA };
    if (from && prev && OPENMV[prev.name]) { var qp = poseAt(T); if (openW(prev, qp.t) > 0) m.bl = OPEN.outMs; }   // brief 087: out of the open sag in 150 ms
    B.stage = m.stageTo; if (name === 'stage' && m.stageTo === 3 && st < 3) B.hatM = m;
    B.hist.push(m); if (B.hist.length > 4) B.hist.shift(); B.n++;
    return m;
  }
  function kOf(name) { return B.stage >= 3 && /^(swing|throw|slam|reach)$/.test(name) ? 1 / 0.85 : 1; }
  function contactsOf(name, G) {   // move-time ms of each contact, in the order the fight deals damage
    if (name === 'swing') return [470];
    if (name === 'throw') return [560];
    if (name === 'reach') { var R = G.reach, u = clamp((R.cap.x - R.x) / (R.back - R.x), 0, 1), lo = 0, hi = 1; for (var i = 0; i < 30; i++) { var mid = (lo + hi) / 2; if (eio(mid) < u) lo = mid; else hi = mid; } return [440, Math.round(520 + 500 * (lo + hi) / 2)]; }
    if (name === 'slam') return [1140].concat(G.slam.crew.map(function (x) { var k = clamp(Math.abs(x - G.slam.x) / SHOCK.r, 0, 0.999); return Math.round(1180 + SHOCK.ms * (1 - Math.cbrt(1 - k))); }));
    return [];
  }
  function stageVis(q) { if (q.m && q.m.name === 'stage' && q.t < M.stage.tear) return q.m.stageFrom; return B.stage; }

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
    var J16 = solve(poseAt(T - 160).p);
    var aFF = 0.55 * JL.L + swing + fl + 0.07, aFB = 0.5 * JB.L + clamp((JB.hip.x - J16.hip.x) / 40 * 1000 * 0.012, -0.7, 0.7) + 0.8 * qB.p.flap - 0.1;
    var beardA = 0.45 * JL.H + clamp(vx * 0.008, -0.5, 0.5) + 0.05;
    var J17 = solve(poseAt(T - 170).p), J21 = solve(poseAt(T - 210).p), vx17 = (J17.hip.x - J21.hip.x) / 40 * 1000;
    var br1 = 0.6 * JB.H + clamp((JB.hip.x - J16.hip.x) / 40 * 1000 * 0.016, -0.8, 0.8) + 0.04, br2 = 0.6 * J17.H + clamp(vx17 * 0.016, -0.8, 0.8) - 0.03;
    aFF = clampFlap(PT.flapF, J.wF, aFF, 1); aFB = clampFlap(PT.flapB, J.wB, aFB, -1);
    var torn = stg >= 2, strips = stg >= 3, hatOn = !(stg >= 3), I = [];
    function add(pt, x, y, a, z, o) { I.push({ pt: pt, x: x, y: y, a: a, z: z, sy: (o && o.sy) || 1, k: (o && o.k) || '' }); }
    var mouth = p.mouth > 0.5;
    if (A.back) add('anchor', ringOf(A).x, ringOf(A).y, A.a, 0, { k: 'anchor' });
    var trail = []; if (stg >= 2) [24, 48, 72].forEach(function (dt) { var Jt = solve(poseAt(T - dt).p); trail.push({ x: Jt.eye.x, y: Jt.eye.y }); });   // the eye leaves a short red trail
    add('uarm', J.shB.x, J.shB.y, J.aB.a1, 1, { k: 'uarmB' }); add('farm', J.aB.el.x, J.aB.el.y, J.aB.a2, 2, { k: 'farmB' });
    add('thigh', J.lB.hip.x, J.lB.hip.y, J.lB.T, 2.5, { k: 'thighB' }); add('shin', J.lB.knee.x, J.lB.knee.y, J.lB.a2, 2.6, { k: 'shinB' });
    add(strips ? 'flapBs' : torn ? 'flapBt' : 'flapB', J.wB.x, J.wB.y, aFB, 3, { k: 'flapB' });
    add('thigh', J.lF.hip.x, J.lF.hip.y, J.lF.T, 4, { k: 'thighF' }); add('shin', J.lF.knee.x, J.lF.knee.y, J.lF.a2, 4.1, { k: 'shinF' });
    add('torso', J.torso.x, J.torso.y, J.L, 5, { k: 'torso' });
    add(strips ? 'flapFs' : torn ? 'flapFt' : 'flapF', J.wF.x, J.wF.y, aFF, 6, { k: 'flapF' });
    if (strips) { var hb = rot(5, -19, J.H), fl2 = 0.18 * Math.sin(T * 0.023) + 0.1 * Math.sin(T * 0.051) + clamp(vx * 0.01, -0.4, 0.4);   // loose grey hair blowing back
      add('hair', J.neck.x + hb.x, J.neck.y + hb.y, J.H + 0.35 + fl2, 6.8, { k: 'hair' }); add('hair', J.neck.x + hb.x - 1, J.neck.y + hb.y + 2, J.H + 0.7 + fl2 * 1.3, 6.7, { k: 'hair2' }); }
    add(mouth ? 'headO' : 'head', J.neck.x, J.neck.y, J.H, 7, { k: 'head' });
    if (hatOn) add('hat', J.neck.x, J.neck.y, J.H, 8, { k: 'hat' });
    add(stg >= 3 ? 'eyeE' : 'eye', J.eye.x, J.eye.y, J.H, 9, { k: 'eye' });
    var b1 = rot(-3, 9, beardA), b2 = rot(1, 9, beardA);
    add('braid', J.chin.x + b2.x, J.chin.y + b2.y, br2, 9.8, { k: 'braid2' }); add('braid', J.chin.x + b1.x, J.chin.y + b1.y, br1, 9.9, { k: 'braid1' });
    add('beard', J.chin.x, J.chin.y, beardA, 10, { k: 'beard' });
    add(torn ? 'uarmT' : 'uarm', J.shF.x, J.shF.y, J.aF.a1, 11, { k: 'uarmF' }); add(torn ? 'farmT' : 'farm', J.aF.el.x, J.aF.el.y, J.aF.a2, 12, { k: 'farmF' });   // stage 2: the sleeve is ripped off
    if (!A.back) add('anchor', ringOf(A).x, ringOf(A).y, A.a, 13, { k: 'anchor' });
    /* the chain: from the fist to the ring, sagging when slack; its middle reads the fist 100 ms ago (lag) */
    var AL = anchorAt(T - 100, JL), rg = ringOf(A), rgL = ringOf(AL), f = J.aF.fist, fL = JL.aF.fist;
    var dist = Math.hypot(rg.x - f.x, rg.y - f.y), slack = Math.max(0, 15 - dist);
    var mx = (f.x + rg.x) / 2 + ((fL.x + rgL.x) / 2 - (f.x + rg.x) / 2) * 0.9, my = (f.y + rg.y) / 2 + ((fL.y + rgL.y) / 2 - (f.y + rg.y) / 2) * 0.9 + slack * 0.9 + 3;
    if (dist > 40) { mx = lerp(mx, (f.x + rg.x) / 2, 0.85); my = lerp(my, (f.y + rg.y) / 2, 0.85); }
    var ow = q.m ? openW(q.m, q.t) : 0; if (ow > 0) my = lerp(my, Math.max(my, FY + 14), ow);   // brief 087: open, the slack chain lies along the planks
    CG = q.m ? q.m.geo : GEO;
    I.sort(function (a, b) { return a.z - b.z; });
    return { I: I, J: J, A: A, p: p, q: q, chain: { f: f, c: { x: mx, y: my }, r: rg, floor: ow > 0 }, eye: p.eye, stg: stg, trail: trail, T: T, open: ow };
  }
  function drawPart(ctx, it, mode) {
    var P = PT[it.pt === 'anchor' && it.hot ? 'anchorH' : it.pt]; if (!P) return; var img = mode === 'sil' ? P.blk : mode === 'white' ? P.wht : P.c;
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.a); if (it.sy !== 1) ctx.scale(1, it.sy); ctx.drawImage(img, -P.px, -P.py); ctx.restore();
  }
  function drawChain(ctx, ch, mode, stg, T) {
    var n = 40, pts = [], i;
    for (i = 0; i <= n; i++) { var u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; pts.push({ x: a * ch.f.x + b * ch.c.x + c * ch.r.x, y: a * ch.f.y + b * ch.c.y + c * ch.r.y }); if (ch.floor) pts[i].y = Math.min(pts[i].y, FY - 1); }   // brief 087: never through the deck
    var acc = 0, k = 0;
    for (i = 1; i <= n; i++) { var dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y, s = Math.hypot(dx, dy); acc += s;
      while (acc >= 2.6) { acc -= 2.6; var glow = stg >= 3 ? 'h' : stg >= 2 && ((k + Math.floor((T || 0) / 45)) % 14) < 5 ? 'o' : '', P = PT[(k % 2 ? 'link1' : 'link0') + glow] || (k % 2 ? PT.link1 : PT.link0), img = mode === 'sil' ? P.blk : mode === 'white' ? P.wht : P.c; ctx.save(); ctx.translate(pts[i].x, pts[i].y); ctx.rotate(Math.atan2(dy, dx)); ctx.drawImage(img, -P.px, -P.py); ctx.restore(); k++; } }
  }
  function eyeGlow(ctx, x, y, k) {
    if (k <= 0.02) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    var rs = k <= 1.3 ? 10 * (0.8 + 0.2 * k) : 10 + 12 * clamp((k - 1.3) / 1.2, 0, 1), r = rs / SC;   // radius in screen px: ~10 in idle (pulses), 22 in a wind-up
    var gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,120,80,' + Math.min(0.85, 0.45 * k) + ')'); gr.addColorStop(0.45, 'rgba(255,90,60,' + Math.min(0.4, 0.18 * k) + ')'); gr.addColorStop(1, 'rgba(255,90,60,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (k > 2) { ctx.fillStyle = 'rgba(255,140,90,' + Math.min(0.6, (k - 2) * 0.5) + ')'; ctx.fillRect(x - 7 * (k - 1.5), y - 0.5, 14 * (k - 1.5), 1); }   // the flare: a horizontal streak
    ctx.restore();
  }
  /* part 'body': everything but a thrown/landed anchor and its chain; part 'over': only those (drawn over our fighters) */
  function sparks(ctx, A, T) {   // stage 3: sparks drip from the hot anchor
    var r = rng(77); for (var i = 0; i < 12; i++) { var per = 420 + Math.floor(r() * 300), age = ((T + r() * 900) % per) / 1000, vx = (r() - 0.5) * 30, x = A.cx + (r() - 0.5) * 16 + vx * age, y = A.cy - 3 - r() * 6 + 0.5 * 420 * age * age;
      if (y > FY + 1) continue; ctx.fillStyle = age < 0.15 ? C.w : age < 0.3 ? C.hot : C.or; ctx.globalAlpha = clamp(1 - age / (per / 1000), 0, 1); ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, 1, 1); } ctx.globalAlpha = 1;
  }
  function drawRig(ctx, R, mode, part) {
    var out = !R.A.back, hot = R.stg >= 3, T = R.T;
    R.I.forEach(function (it) { if (it.k === 'anchor') it.hot = hot && mode !== 'white'; });
    if (part === 'over') { if (out) R.I.forEach(function (it) { if (it.k === 'anchor') { drawChain(ctx, R.chain, mode, R.stg, T); drawPart(ctx, it, mode); if (hot) sparks(ctx, R.A, T); } }); return; }
    R.I.forEach(function (it) { if (it.k === 'anchor' && out) return; drawPart(ctx, it, mode); });
    if (!out) { drawChain(ctx, R.chain, mode, R.stg, T); if (hot && mode !== 'sil') sparks(ctx, R.A, T); }
    if (mode === 'sil') return;   // a silhouette (the open rim's mask) has no light: no eye glow, no ember, no trail
    var e = R.I.filter(function (i) { return i.k === 'eye'; })[0]; if (!e) return; var c5 = rot(0.5, 0.5, e.a), ex = e.x + c5.x, ey = e.y + c5.y;
    if (R.trail && R.trail.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; R.trail.forEach(function (p, i) { var d = Math.hypot(p.x - e.x, p.y - e.y); if (d < 0.6) return; ctx.fillStyle = 'rgba(255,60,40,' + (0.55 - i * 0.16) + ')'; ctx.fillRect(p.x + 0.5 * (i + 1) * 0 - 1, p.y - 0.5, 2.2 - i * 0.4, 1.2); }); ctx.restore(); }
    if (hot) {   // the ember: red light flickering on his face and shoulders (additive, radius 40 screen px)
      var fl = 0.75 + 0.25 * Math.sin(T * 0.037) * Math.sin(T * 0.011 + 1) + ((Math.floor(T / 90) % 7 === 3) ? -0.25 : 0), r = 40 / SC;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; var gr = ctx.createRadialGradient(ex, ey + 4, 0, ex, ey + 4, r); gr.addColorStop(0, 'rgba(255,70,40,' + (0.42 * fl).toFixed(3) + ')'); gr.addColorStop(0.5, 'rgba(200,30,20,' + (0.18 * fl).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(160,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(ex - r, ey + 4 - r, r * 2, r * 2); ctx.restore(); }
    eyeGlow(ctx, ex, ey, hot ? Math.max(R.eye, 2.2) : R.eye);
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
  function shakeAt(q) {   // screen px
    if (!q.m || !q.def || !q.def.shakes) return [0, 0]; var x = 0, y = 0;
    var list = q.def.shakes.slice(); if (q.m.name === 'death') list.push([deathCache(q.m.stageFrom).stickT, 9, 320]);
    list.forEach(function (s) { var tau = q.t - s[0]; if (tau < 0 || tau > s[2]) return; var k = s[1] * Math.pow(1 - tau / s[2], 2); x += k * Math.sin(tau * 0.11 + s[0]); y += k * Math.cos(tau * 0.137 + s[0] * 0.5); });
    return [Math.round(x), Math.round(y)];
  }
  function under(ctx, q, T) {   // on the deck, under the fighters
    if (B.stage >= 3 && !(q.m && M[q.m.name].dead)) { var pu = 0.5 + 0.5 * Math.sin(T / 520); ctx.save(); ctx.fillStyle = 'rgba(230,30,30,' + (0.10 + 0.16 * pu).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(BX + (q.p ? q.p.x - BX : 0), FY + 1, 30 + 8 * pu, 4.5 + pu, 0, 0, TAU); ctx.fill(); ctx.restore(); }   // a slow red pulse on the deck under him
    if (!q.m) return; var t = q.t, d = q.def;
    fxList(d, 'cracks').forEach(function (e) { crackDraw(ctx, t, e, d.crackLife ? e[0] + d.crackLife : (d.hold ? null : d.dur)); });
    if (q.m.name === 'slam') { var Z = CG.zone;
      if (t < 1300) { var g = eio(t / 1000), rx = Z.rx * g, fade = t > 1140 ? 1 - (t - 1140) / 160 : 1, blink = (Math.floor(t / 90) & 1);
        if (rx > 1 && fade > 0) { ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = 'rgba(232,40,44,' + (0.22 + 0.14 * g) + ')'; ctx.beginPath(); ctx.ellipse(Z.x, FY + 1, rx, rx * 0.15, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = blink ? '#ff4a3a' : '#7a1622'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); } }
      var tau = t - 1180, SLX = CG.slam.x; if (tau >= 0 && tau < 800) { var u = tau / 800, rr = SHOCK.r * eo(tau / SHOCK.ms);
        ctx.save(); ctx.strokeStyle = 'rgba(255,244,216,' + (0.9 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(SLX, FY, rr, rr * 0.16, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,140,60,' + (0.7 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(SLX, FY, rr * 0.8, rr * 0.13, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    }
  }
  function over(ctx, q) {
    if (!q.m) return; var t = q.t, d = q.def;
    fxList(d, 'dust').forEach(function (e) { dustDraw(ctx, t, e); });
    if (q.m.name === 'swing' && t >= 520 && t < 610) { ctx.fillStyle = 'rgba(255,244,216,' + (1 - (t - 520) / 90) + ')'; ctx.fillRect(CG.land.x - 12, FY - 1, 20, 2); }   // impact flash on the deck
    if (q.m.name === 'death') [SL1, SL2].forEach(function (S) { var tau = t - S.t; if (tau < 0) return; var L = eo(tau / 60), al = t < FLY ? 1 : clamp(1 - (t - FLY) / 160, 0, 1); if (al <= 0) return;
      var n = Math.hypot(S.dx, S.dy), ux = S.dx / n, uy = S.dy / n, x0 = S.x - 62 * ux, y0 = S.y - 62 * uy, x1 = x0 + 124 * ux * L, y1 = y0 + 124 * uy * L;
      ctx.save(); ctx.lineCap = 'square'; ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * al) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); });
    if (q.m.name === 'reach') reachFx(ctx, q);
    if (OPEN.look === 'drag' && OPENMV[q.m.name]) openPuffs(ctx, q);   // brief 087 B: the anchor scrapes home
  }
  function reachFx(ctx, q) {
    var t = q.t, R = CG.reach;
    if (t >= 520 && t < 1220) {   // sparks along the planks while he drags it back
      var r = rng(31);
      for (var s = 520; s < Math.min(t, 1020); s += 16) { var tau = t - s; if (tau > 200) { r(); r(); r(); r(); continue; } var cx = dragX(s);
        for (var k = 0; k < 2; k++) { var vx = -(30 + r() * 60), vy = -(20 + r() * 50), x = cx + vx * tau / 1000, y = FY + vy * tau / 1000 + 0.5 * 500 * (tau / 1000) * (tau / 1000), u = tau / 200;
          ctx.fillStyle = k ? 'rgba(255,210,60,' + (1 - u) + ')' : 'rgba(255,244,216,' + (1 - u) + ')'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
      if (t < 1020) { var cx2 = dragX(t); ctx.fillStyle = 'rgba(42,22,12,0.6)'; ctx.fillRect(Math.round(R.x), Math.round(FY), Math.round(cx2 - R.x), 1); } }   // the gouge it leaves
  }

  /* ------------------------------------------------------------ DEATH 1: two crossing slashes cut the ASSEMBLED rig image into pieces (masks over the real drawing).
     Every frame re-simulates the pieces from the moment they fly (120 Hz), so a frozen frame is exact. */
  var DC = {}, G = 2200 / 3, BOX = { x0: BX - 62, y0: FY - 112, w: 124, h: 120 };   // gravity in art px/s² as in the rig (tuned at 3 px per art px)
  function sideOf(S, x, y) { return S.dx * (y - S.y) - S.dy * (x - S.x); }
  function deathCache(stg) {
    if (DC[stg]) return DC[stg];
    var T0 = 1e7, keep = B.hist, keepS = B.stage; B.hist = [{ name: 'death', t0: T0 - FLY, stageFrom: stg, stageTo: stg, geo: copyGeo() }]; B.stage = stg;
    var R = rigItems(T0); B.hist = keep; B.stage = keepS;
    var big = document.createElement('canvas'); big.width = BOX.w; big.height = BOX.h; var g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(-BOX.x0, -BOX.y0);
    R.I.forEach(function (it) { if (it.k !== 'anchor') drawPart(g, it, ''); });
    var d = g.getImageData(0, 0, BOX.w, BOX.h).data, groups = {}, x, y;
    function sig(wx, wy) {   // the two slashes, plus two jagged fracture lines (waist and spine)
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
    var D = deathCache(stg), dt = 1 / 120, n = Math.max(0, Math.floor((Math.min(t, 2600) - FLY) / (1000 * dt))), dust = [];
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
    var A = D.A, tau = Math.max(0, (t - FLY) / 1000), stuck = tau >= D.tl, ty = stuck ? D.tl : tau;   // the anchor drops last: tossed up, turns crown-down, sticks in the deck
    var An = anchorOf(A.cx + 14 * ty, A.cy + D.avy * ty + 0.5 * G * ty * ty, lerp(A.a, -0.2 + TAU * Math.round((A.a + 0.2) / TAU), eo(ty / D.tl)), false);
    if (stuck) { An.cy = FY + 4; dust.push([D.stickT, An.cx, FY, 16, 3]); }
    return { S: S, coins: Cn, A: An, dust: dust, stuckT: stuck ? D.stickT : null };
  }
  function drawDeath(ctx, t, stg) {
    var R = simDeath(t, stg);
    if (R.stuckT !== null) crackDraw(ctx, t, [R.stuckT, R.A.cx, 14, 6], null);
    R.S.forEach(function (s) { var al = s.landT === null ? 1 : 1 - clamp((t - s.landT - 900) / 400, 0, 1); if (al <= 0) return;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.drawImage(s.p.P.c, -s.p.P.px, -s.p.P.py); ctx.restore(); });
    var rg = ringOf(R.A), fadeA = clamp(1 - (t - 1800) / 400, 0, 1);
    if (fadeA > 0) { ctx.save(); ctx.globalAlpha = fadeA; ctx.beginPath(); ctx.rect(BX - 400, FY - 300, 800, R.stuckT !== null ? 301.5 : 500); ctx.clip();
      drawChain(ctx, { f: rg, c: { x: rg.x + 6, y: rg.y + 8 }, r: { x: rg.x + 3, y: Math.min(FY, rg.y + 15) } }, '');
      drawPart(ctx, { pt: 'anchor', x: rg.x, y: rg.y, a: R.A.a, sy: 1 }, ''); ctx.restore(); }
    R.coins.forEach(function (c) { var sp = Math.floor(t * 0.025 + c.c.ph * 4) % 4, P = sp === 1 ? PT.coinE : PT.coin; ctx.save(); ctx.globalAlpha = fadeA; ctx.drawImage(P.c, Math.round(c.x) - P.px, Math.round(c.y) - P.py); ctx.restore();
      if (fadeA > 0 && Math.floor(t / 45 + c.c.ph * 9) % 7 === 0) { ctx.fillStyle = C.w; var X0 = Math.round(c.x), Y0 = Math.round(c.y) - 1; ctx.fillRect(X0 - 1, Y0, 3, 1); ctx.fillRect(X0, Y0 - 1, 1, 3); } });   // twinkle
    R.dust.forEach(function (e) { dustDraw(ctx, t, e); });
  }

  /* ------------------------------------------------------------ the hat in stage 3: it flies off and lands behind him */
  function hatAt(m, t) {
    if (!m.hat0) { var J = solve(poseOf(m, M.stage.tear)), c0 = rot(-2.5, -24, J.H); m.hat0 = { x0: J.neck.x + c0.x, y0: J.neck.y + c0.y, H: J.H }; }
    var h = m.hat0, tau = Math.max(0, (t - M.stage.tear) / 1000), vx = 70, vy = -100, g = 800, w = 9, floor = FY - 6;
    var tl = (-vy + Math.sqrt(vy * vy + 2 * g * (floor - h.y0))) / g, tt = Math.min(tau, tl);
    var x = h.x0 + vx * tt + (tau > tl ? 5 * eo((tau - tl) / 0.07) : 0), y = h.y0 + vy * tt + 0.5 * g * tt * tt, a = h.H + w * tt;
    if (tau > tl) { var aEnd = Math.round(a / TAU) * TAU + 0.12; a = lerp(a, aEnd, eo((tau - tl) / 0.07)); }
    return { x: x, y: y, a: a };
  }

  /* ------------------------------------------------------------ DEATH 2: over the rail */
  function drawDeath2(ctx, R, q, layer) {   // layer 'back' (behind the rail) or 'front' (the part still on the deck side)
    var p = R.p, hx = p.x + 4, hy = CG.railTop, t = q.t;
    ctx.save(); ctx.translate(hx, hy + p.drop); ctx.rotate(p.rot); ctx.translate(-hx, -hy);
    if (layer === 'front') { if (t >= 1500) { ctx.restore(); return; } ctx.beginPath(); ctx.rect(hx - 200, hy, 400, 200); ctx.clip(); }
    R.I.forEach(function (it) { if (it.k !== 'anchor') drawPart(ctx, it, ''); });
    var e = R.I.filter(function (i) { return i.k === 'eye'; })[0]; if (e) eyeGlow(ctx, e.x, e.y, R.eye);
    ctx.restore();
  }
  function fistWorld(R) { var p = R.p, hx = p.x + 4, hy = CG.railTop, f = R.J.aF.fist, w = rot(f.x - hx, f.y - hy, p.rot); return { x: hx + w.x, y: hy + p.drop + w.y }; }
  function splash(ctx, t) {
    var tau = t - 1820; if (tau < 0) return; var r = rng(5), u = tau / 600, RT = CG.railTop;
    for (var i = 0; i < 70; i++) { var vx = (r() - 0.5) * 80, vy = -(90 + r() * 190), x = BX + 62 + vx * tau / 1000, y = RT + 4 + vy * tau / 1000 + 0.5 * 380 * (tau / 1000) * (tau / 1000);
      if (y > RT + 6) continue; ctx.fillStyle = i % 3 ? 'rgba(236,246,255,' + clamp(1.2 - u, 0, 1) + ')' : 'rgba(150,190,230,' + clamp(1.2 - u, 0, 1) + ')'; var s = 2 + (i % 2); ctx.fillRect(Math.round(x), Math.round(y), s, s); }
  }
  function scraps(ctx, q, R) {   // torn cloth flies off the coat
    var tau = (q.t - M.stage.tear) / 1000, r = rng(9), J = R.J;
    for (var i = 0; i < 9; i++) { var bx = i % 2 ? J.wF.x : J.wB.x, by = (i % 2 ? J.wF.y : J.wB.y) + 16 + r() * 6, vx = (r() - 0.5) * 120, vy = -40 - r() * 80;
      var x = bx + vx * tau, y = by + vy * tau + 0.5 * 300 * tau * tau; ctx.fillStyle = C.o; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 3); ctx.fillStyle = i % 3 ? C.n : C.nL; ctx.fillRect(Math.round(x), Math.round(y), 2, 1); }
  }

  /* ------------------------------------------------------------ drawing one layer */
  var RC = { T: null, n: -1, R: null };
  function itemsAt(T) { if (RC.T === T && RC.n === B.n && RC.h === B.openHold) return RC.R; RC = { T: T, n: B.n, h: B.openHold, R: rigItems(T) }; return RC.R; }
  var RIM = null;   // brief 087 A: the offscreen mask for the gold rim (520 x 440 screen px round his feet)
  var RIMD = []; [2, 3].forEach(function (r) { [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (u) { RIMD.push([Math.round(u[0] * r), Math.round(u[1] * r)]); }); });   // two rings x 8 directions = a 3-px rim
  function drawRim(ctx, R, x, feetY, k) {
    if (!RIM) { RIM = document.createElement('canvas'); RIM.width = 520; RIM.height = 440; }
    var g = RIM.getContext('2d'), ox = Math.round(x) - 300, oy = Math.round(feetY) - 400;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, RIM.width, RIM.height);
    g.setTransform(SC, 0, 0, SC, x - BX * SC - ox, feetY - FY * SC - oy); g.imageSmoothingEnabled = false; drawRig(g, R, 'sil', 'body');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = OPEN.rim; g.fillRect(0, 0, RIM.width, RIM.height); g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = OPEN.rimA * k;
    RIMD.forEach(function (d) { ctx.drawImage(RIM, ox + d[0], oy + d[1]); });   // 2026-12-15 (Opus, after 087): 3 screen px all round (was 1: invisible at real size); the body drawn next covers the inside
    ctx.restore();
  }
  function draw(ctx, x, feetY, T, st) {
    if (!READY) return; st = st || {}; B.lastT = T; if (st.open !== undefined) B.openHold = !!st.open;   // brief 087: the fight's f.open (it stays true while a card's clip holds the fight)
    var layer = st.layer || 'body', q = poseAt(T);
    CG = q.m ? q.m.geo : GEO;
    var isD1 = q.m && q.m.name === 'death' && q.t >= FLY, isD2 = q.m && q.m.name === 'death2', R;
    ctx.save(); ctx.setTransform(SC, 0, 0, SC, x - BX * SC, feetY - FY * SC); ctx.imageSmoothingEnabled = false;
    try {
      if (layer === 'under') under(ctx, q, T);
      else if (layer === 'back') { if (isD2) { R = itemsAt(T); CG = q.m.geo; drawDeath2(ctx, R, q, 'back'); var A2 = R.A; if (A2.back) { var rg2 = ringOf(A2), fw2 = fistWorld(R); drawChain(ctx, { f: fw2, c: { x: (rg2.x + fw2.x) / 2, y: (rg2.y + fw2.y) / 2 + 4 }, r: rg2 }, ''); drawPart(ctx, { pt: 'anchor', x: rg2.x, y: rg2.y, a: A2.a, sy: 1 }, ''); } splash(ctx, q.t); } }
      else if (layer === 'body') {
        if (isD1) drawDeath(ctx, q.t, q.m.stageFrom);
        else if (isD2) { R = itemsAt(T); CG = q.m.geo; drawDeath2(ctx, R, q, 'front'); if (!R.A.back) { var rg = ringOf(R.A), fw = fistWorld(R); if (q.t < 1500) drawChain(ctx, { f: fw, c: { x: (rg.x + fw.x) / 2, y: Math.max(rg.y, fw.y) + 4 }, r: rg }, ''); drawPart(ctx, { pt: 'anchor', x: rg.x, y: rg.y, a: R.A.a, sy: 1 }, ''); } }
        else { R = itemsAt(T); var mode = st.white || (q.def && q.def.flash && q.t < q.def.flash) ? 'white' : '';
          if (OPEN.look === 'rim' && R.open > 0 && st.open !== false) drawRim(ctx, R, x, feetY, Math.min(1, R.open));   // brief 087 A: the gold rim, only while open
          drawRig(ctx, R, mode, 'body');
          if (q.m && q.m.name === 'stage' && q.t >= M.stage.tear && q.t < M.stage.tear + 500 && q.m.stageFrom < 2) scraps(ctx, q, R); }
        var hs = null; if (q.m && q.m.name === 'stage' && q.m.stageTo === 3 && q.m.stageFrom < 3 && q.t >= M.stage.tear) hs = hatAt(q.m, q.t); else if (B.stage >= 3 && B.hatM && !isD2) hs = hatAt(B.hatM, 5000);
        if (hs && !(q.m && M[q.m.name].dead && q.t > 2000)) { var HP = PT.hat; ctx.save(); ctx.translate(hs.x, hs.y); ctx.rotate(hs.a); ctx.drawImage(HP.c, -HP.px + 2.5, -HP.py + 24); ctx.restore(); }
      }
      else if (layer === 'over') { if (!isD1 && !isD2) { R = itemsAt(T); drawRig(ctx, R, st.white ? 'white' : '', 'over'); } CG = q.m ? q.m.geo : GEO; over(ctx, q); }
    } catch (e) { ERR.push(String(e && e.stack || e)); if (ERR.length < 3) console.error(e); }
    ctx.restore();
  }

  /* ------------------------------------------------------------ contact times (ms from the move's start) for the caller's damage */
  function slamAt(sxv) { var d = Math.abs(BX + (sxv - LX) / SC - SLAMX), k = clamp(d / SHOCK.r, 0, 0.999); return Math.round(1140 + SHOCK.ms * (1 - Math.cbrt(1 - k))); }
  function dragAt(sxv) { var R = GEO.reach, x = BX + (sxv - LX) / SC, u = clamp((x - R.x) / (R.back - R.x), 0, 1), lo = 0, hi = 1;
    for (var i = 0; i < 30; i++) { var mid = (lo + hi) / 2; if (eio(mid) < u) lo = mid; else hi = mid; } return Math.round(520 + 500 * (lo + hi) / 2); }
  var LX = 930;
  window.WARDEN = {
    SC: SC, errors: function () { return ERR.slice(); }, get ready() { return READY; },
    draw: draw,
    play: function (name, T, ms) { return !!play(name, T, ms); },
    busy: function (T) { var q = poseAt(T === undefined ? B.lastT : T); return !!(q.m && !q.over && q.t < M[q.m.name].dur); },
    move: function (T) { var q = poseAt(T === undefined ? B.lastT : T); return q.m ? { name: q.m.name, t: q.t, over: !!q.over } : null; },
    setStage: function (n) { B.stage = clamp(n | 0, 1, 3); if (B.stage < 3) B.hatM = null; },
    stage: function () { return B.stage; },
    deathPieces: function () { return deathCache(B.stage).pieces.length; },
    aim: function (o) { LX = o.x; aim(o); if (o.deckTop !== undefined) death2Keys(GEO.deckTop); },
    contacts: function (name) { var k = kOf(name); return contactsOf(name, GEO).map(function (v) { return v / k; }); },   // real ms, for the move about to be played with the geometry just aimed
    contactsNow: function (T) { var m = moveAt(T); if (!m) return []; var k = m.k || 1; return contactsOf(m.name, m.geo).map(function (v) { return v / k; }); },
    durOf: function (name) { return M[name] ? M[name].dur / kOf(name) : 0; },
    retarget: function (o, T) { var m = moveAt(T); if (!m || M[m.name].dead) return; var keep = GEO; GEO = m.geo; LX = o.x; try { aim(o); } finally { GEO = keep; } },   // the landing follows the live target (a GAP change mid-move)
    headAt: function (T, x, feetY) { var J = solve(poseAt(T).p), h = rot(-2, -10, J.H); return { x: x + (J.neck.x + h.x - BX) * SC, y: feetY + (J.neck.y + h.y - FY) * SC }; },   // the face's centre, screen px (portraits)
    crownAt: function (T, x, feetY) { var q = poseAt(T), J = solve(q.p), A = anchorAt(T, J); return { x: x + (A.cx - BX) * SC, y: feetY + (A.cy - FY) * SC }; },   // the anchor's striking point (crown), screen px
    slamAt: slamAt, dragAt: dragAt,
    strideNow: function (T) { var q = poseAt(T); return q.m && !q.over ? strideOf(q.m, q.t) * SC : 0; },
    shakeNow: function (T) { return shakeAt(poseAt(T)); },
    greyNow: function (T) { var q = poseAt(T); return !!(q.m && q.m.name === 'death' && q.t >= 240 && q.t < FLY); },
    dur: function (n) { return M[n] ? M[n].dur : 0; },
    reset: function () { B.hist = []; B.stage = 1; B.hatM = null; B.n++; },
    openLook: function (v) { if (v === 'rim' || v === 'drag') OPEN.look = v; return OPEN.look; },   // brief 087: A 'rim' (default) / B 'drag'
    openNow: function (T) { var q = poseAt(T === undefined ? B.lastT : T); return q.m ? openW(q.m, q.t) : 0; },   // 0..1, how far his guard is down
    jointsAt: function (T, bare) { B.noOpen = !!bare; try { var J = solve(poseAt(T === undefined ? B.lastT : T).p); } finally { B.noOpen = false; } return { torsoY: J.torso.y, neckY: J.neck.y, H: J.H, fist: J.aF.fist }; }   // test: art px (feet at y 166.67); bare = without the open sag
  };
  try { buildParts(); READY = true; } catch (e) { ERR.push(String(e && e.stack || e)); console.error(e); }
})();
