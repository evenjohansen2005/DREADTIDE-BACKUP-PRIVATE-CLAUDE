/* a08: LEGENDARY, "SUNBURST AND COMIC PAGE" (army round 1). Opus 5.5, 2026-12-16.
   One continuous LEGENDARY set piece, from the floating EPIC chest to the crowned chest landing in golden hour.
   Every shot is drawn on a small ART canvas and blown up by a whole number, so one frame = one pixel size:
     wide shots: 428x240 art px at 3x (the deck seen at 1.5x), the reaction close-up: 320x180 at 4x.
   Everything is a pure function of t (seekable for film.js). All bakes happen once, before window.PIECE exists. */
(function () {
  'use strict';
  var S, AW = 320, AH = 180, BW = 320, BH = 180, EW = 320, EH = 180;
  var A, a, B, b, E, e, TMP, tmp;                       // art canvases (3x, 4x) and a scratch canvas
  var IM = {};                                    // loaded images
  var K = {};                                     // baked canvases
  var DUR = 9600;

  /* ------------------------------------------------------------ THE BEAT SHEET (ms) */
  var T = {
    charge: 500,      // the seal strains: SYMMETRIC (identical whether or not the step comes)
    hold: 1200,       // ma: the motes freeze, the chest trembles alone
    resolve: 1360,    // the step is decided: a gold crack runs from the lock (from here on, every sign is true)
    face: 1700,       // CUT: reaction first, the captain's face
    faceGold: 1950,   // gold light climbs his face from below
    impact: 2750,     // two-tone impact frames (gold / dark), the chest grows a step underneath
    sun: 2850,        // THE SUNBURST owns the whole frame
    crown0: 3280,     // a shaft from above; the crown descends
    crown: 3850,      // the crown lands: CLANK, hit-stop, the chest is crowned
    p1: 4050, p2: 4400, p3: 4680,   // the comic page: three faces, three accelerating beats
    word: 4890,       // LEGENDARY falls...
    wordHit: 5050,    // ...and slams (the fourth, biggest beat)
    out: 6550,        // the panels leave the way they came
    iris: 6750, irisEnd: 7250,      // the sunburst collapses INTO the chest; golden hour underneath
    land: 7320, thud: 7480,         // the crowned chest drops to the deck
    fade: 9200
  };

  /* ------------------------------------------------------------ small helpers */
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, x, y) { return cl((t - x) / (y - x)); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function eback(k) { var s = 1.9; k = k - 1; return 1 + (s + 1) * k * k * k + s * k * k; }
  function hsh(i, j) { var h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); }
  function R(v) { return Math.round(v); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function load(name, src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { IM[name] = i; res(); }; i.onerror = function () { console.error('missing ' + src); res(); }; i.src = src; }); }
  /* shake: whole art px, deterministic per 33 ms frame. amp decays from `at` over `len`. vertical bias for a heavy, heavenly thud */
  function shake(t, at, amp, len, seed) {
    if (t < at || t > at + len) return [0, 0];
    var k = 1 - (t - at) / len, f = Math.floor((t - at) / 33), A0 = amp * k * k;
    return [R((hsh(f, seed) * 2 - 1) * A0 * 0.5), R((f % 2 ? 1 : -1) * A0 * (0.6 + 0.4 * hsh(f, seed + 9)))];
  }
  /* a pixel-hard mask -> a canvas filled with one colour where mask alpha >= 128 */
  function silhouette(src, col, grow) {
    var w = src.width + 2 * (grow || 0), h = src.height + 2 * (grow || 0), g = grow || 0;
    var c = cv(w, h), x = c.getContext('2d'); x.drawImage(src, g, g);
    var d = x.getImageData(0, 0, w, h), p = d.data, rgb = hex(col), m = new Uint8Array(w * h), i, j;
    for (i = 0; i < w * h; i++) m[i] = p[i * 4 + 3] >= 128 ? 1 : 0;
    for (var s = 0; s < g; s++) { var m2 = m.slice(); for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (!m[j * w + i] && ((i > 0 && m[j * w + i - 1]) || (i < w - 1 && m[j * w + i + 1]) || (j > 0 && m[(j - 1) * w + i]) || (j < h - 1 && m[(j + 1) * w + i]))) m2[j * w + i] = 1; m = m2; }
    for (i = 0; i < w * h; i++) { p[i * 4] = rgb[0]; p[i * 4 + 1] = rgb[1]; p[i * 4 + 2] = rgb[2]; p[i * 4 + 3] = m[i] ? 255 : 0; }
    x.putImageData(d, 0, 0); return c;
  }
  /* a diagonal shine band clipped to a mask, N frames */
  function shineFrames(src, n, col, bw) {
    var out = [], w = src.width, h = src.height, x0 = src.getContext ? src : null;
    var c0 = cv(w, h), g0 = c0.getContext('2d'); g0.drawImage(src, 0, 0); var md = g0.getImageData(0, 0, w, h).data, rgb = hex(col);
    for (var f = 0; f < n; f++) {
      var c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), p = d.data, pos = -h + (w + 2 * h) * f / (n - 1);
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
        var k = j * w + i, u = i + j * 0.7 - pos;
        if (md[k * 4 + 3] >= 128 && u >= 0 && u < bw) { p[k * 4] = rgb[0]; p[k * 4 + 1] = rgb[1]; p[k * 4 + 2] = rgb[2]; p[k * 4 + 3] = (u < 1 || u >= bw - 1) ? 150 : 255; }
      }
      g.putImageData(d, 0, 0); out.push(c);
    }
    return out;
  }
  /* hard-edged disc masks for the iris */
  function disc(r, cx, cy) {
    var c = cv(AW, AH), g = c.getContext('2d'), d = g.createImageData(AW, AH), p = d.data;
    for (var j = 0; j < AH; j++) for (var i = 0; i < AW; i++) { var dx = i - cx, dy = (j - cy); if (dx * dx + dy * dy <= r * r) p[(j * AW + i) * 4 + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  }
  /* a hard polygon mask (even-odd scanline) */
  function polyMask(w, h, pts) {
    var c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), p = d.data;
    for (var j = 0; j < h; j++) {
      var y = j + 0.5, xs = [];
      for (var k = 0; k < pts.length; k++) { var P = pts[k], Q = pts[(k + 1) % pts.length]; if ((P[1] <= y && Q[1] > y) || (Q[1] <= y && P[1] > y)) xs.push(P[0] + (y - P[1]) * (Q[0] - P[0]) / (Q[1] - P[1])); }
      xs.sort(function (u, v) { return u - v; });
      for (var q = 0; q + 1 < xs.length; q += 2) for (var i = Math.ceil(xs[q] - 0.5); i < xs[q + 1] - 0.5; i++) if (i >= 0 && i < w) p[(j * w + i) * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0); return c;
  }

  /* ------------------------------------------------------------ geometry of the shots */
  // ESTABLISHING (4x, same window as later: v1 was 3x and the charge was too small to read): the chest stands at deck (320, 300)
  var EVX = 160, EVY = 142, EFOOT = 158, ECX = 160;
  // FROM THE IMPACT ON (4x, a whole-step push-in hidden under the impact frame): window 320x180 from (160, 142)
  var VX = 160, VY = 142, FOOT = 158, CX = 160, FLOAT = 136;
  var SUNY = 94;                        // sunburst centre (the chest's lock while floating at foot 136)

  /* ------------------------------------------------------------ BAKES */
  function bakeDeck() {
    var c = cv(640, 360), g = c.getContext('2d');
    ['sky', 'ship', 'deck', 'us'].forEach(function (n) { var im = S.img('deck-' + n); if (im && im.width) g.drawImage(im, 0, 0); });
    K.dusk = c;
    // GOLDEN HOUR: the dusk deck re-graded once (composite ops, no filter): an overlay of warm gold, then a soft multiply of amber
    var gcv = cv(640, 360), gg = gcv.getContext('2d'); gg.drawImage(c, 0, 0);
    gg.globalCompositeOperation = 'overlay'; gg.globalAlpha = 0.75; gg.fillStyle = '#FFB43C'; gg.fillRect(0, 0, 640, 360);
    gg.globalCompositeOperation = 'soft-light'; gg.globalAlpha = 0.5; gg.fillStyle = '#FFD86A'; gg.fillRect(0, 0, 640, 200);
    gg.globalCompositeOperation = 'destination-in'; gg.globalAlpha = 1; gg.drawImage(c, 0, 0);
    gg.globalCompositeOperation = 'source-over'; K.gold = gcv;
    // god rays from the top-left (light from ABOVE is LEGENDARY's direction): 4 hard beams, 2 tones
    var rc = cv(AW + 60, AH), rg = rc.getContext('2d'), rd = rg.createImageData(AW + 60, AH), rp = rd.data;
    var beams = [[20, 16, 0.2], [70, 10, 0.13], [112, 22, 0.17], [178, 9, 0.11], [226, 16, 0.13]];
    var i, j, k;
    for (j = 0; j < AH; j++) for (i = 0; i < AW + 60; i++) {
      var u = i - j * 0.62, best = 0;
      beams.forEach(function (B0) { var v = u - B0[0]; if (v >= 0 && v < B0[1]) best = Math.max(best, (v < 2 || v >= B0[1] - 2) ? B0[2] * 0.55 : B0[2]); });
      if (best) { k = (j * (AW + 60) + i) * 4; rp[k] = 255; rp[k + 1] = 236; rp[k + 2] = 160; rp[k + 3] = R(best * 255 * (1 - j / AH * 0.7)); }
    }
    rg.putImageData(rd, 0, 0); K.rays = rc;
  }
  function bakeSun() {
    // THE SUNBURST: 20 wedges, two hue-shifted gold ramps, hard radial bands. 36 frames = 36 degrees (one wedge pair), 1 deg per frame.
    var L = ['#FFF1C2', '#FFE58A', '#FFD23C', '#F7B52C', '#E8921E', '#C86A16'].map(hex);
    var D = ['#FFE07A', '#F9C640', '#F0A92A', '#DD8A1E', '#C26818', '#9A4A14'].map(hex);
    K.sun = []; K.sunP = [];
    for (var f = 0; f < 72; f++) {
      var bands = f < 36 ? [18, 40, 70, 106, 150, 999] : [24, 52, 86, 126, 172, 999];
      var SW = AW + 16, SH = AH + 16;   // 8 px margin all round so a shaken sunburst never shows an edge
      var c = cv(SW, SH), g = c.getContext('2d'), d = g.createImageData(SW, SH), p = d.data;
      for (var j = 0; j < SH; j++) for (var i = 0; i < SW; i++) {
        var dx = i - 8 - CX + 0.5, dy = j - 8 - SUNY + 0.5, r = Math.sqrt(dx * dx + dy * dy);
        var ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360 + f % 36) % 36, w = ang < 18 ? 0 : 1;
        var bi = 0; while (r > bands[bi]) bi++;
        // saw-toothed band edges: the band boundary steps every 2 wedges so the rings read as light, not as circles
        var col = (w ? D : L)[bi], k = (j * SW + i) * 4;
        p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
      }
      g.putImageData(d, 0, 0); (f < 36 ? K.sun : K.sunP).push(c);
    }
    K.discs = {}; for (var rr = 0; rr <= 192; rr += 4) K.discs[rr] = disc(rr, CX, SUNY);   // the iris masks, all baked up front
  }
  function getDisc(r) { r = Math.max(0, Math.round(r / 4) * 4); if (!K.discs[r]) K.discs[r] = disc(r, CX, SUNY); return K.discs[r]; }
  function bakeChest() {
    ['epic', 'leg_body', 'leg_crowned', 'crown', 'crack1', 'crack2', 'crack3'].forEach(function (n) { K[n] = IM[n]; });
    K.epicHalo1 = silhouette(IM.epic, '#B060FF', 2); K.epicHalo2 = silhouette(IM.epic, '#5A1E9A', 4);
    K.legHalo = [silhouette(IM.leg_crowned, '#FFF1C2', 3), silhouette(IM.leg_crowned, '#FFE58A', 6), silhouette(IM.leg_crowned, '#FFD23C', 10)];
    K.legHaloB = [silhouette(IM.leg_body, '#FFF1C2', 3), silhouette(IM.leg_body, '#FFE58A', 6), silhouette(IM.leg_body, '#FFD23C', 10)];
    K.silDark = silhouette(IM.leg_body, '#2A1206', 0); K.silCream = silhouette(IM.leg_body, '#FFF1C2', 0);
    K.silDarkC = silhouette(IM.leg_crowned, '#2A1206', 0);
    K.glint = shineFrames(IM.leg_crowned, 14, '#FFF6D0', 3);
    K.crownGlow = silhouette(IM.crown, '#FFF1C2', 1);
    // impact frame A: gold field, dark cast rays from the chest (sun-ray shadows), dark chest; B: dark field, cream chest, thin gold rays
    function impact(field, ray, chest, nr, wdeg) {
      var c = cv(AW, AH), g = c.getContext('2d'), d = g.createImageData(AW, AH), p = d.data, F = hex(field), Rr = hex(ray);
      for (var j = 0; j < AH; j++) for (var i = 0; i < AW; i++) {
        var dx = i - CX, dy = j - SUNY, ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % (360 / nr), r = Math.sqrt(dx * dx + dy * dy);
        var on = ang < wdeg * Math.min(1, 40 / Math.max(r, 1) + 0.35) && r > 30, col = on ? Rr : F, k = (j * AW + i) * 4;
        p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
      }
      g.putImageData(d, 0, 0); g.drawImage(chest, CX - chest.width / 2, FLOAT - chest.height); return c;
    }
    K.impA = impact('#FFD23C', '#B8661A', K.silDark, 14, 9);
    K.impB = impact('#2A1206', '#E8921E', K.silCream, 14, 4);
  }
  function bakeWord() {
    // LEGENDARY: rendered once at art size with the pixel font, thresholded, filled with a hue-shifted gold ramp, 2 px dark outline
    function make(sy) {
      var px = 39, w = 220, h = 64, c = cv(w, h), g = c.getContext('2d');
      g.font = px + "px 'Jersey 25'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      g.save(); g.translate(w / 2, h / 2); g.scale(1, sy); g.fillText('LEGENDARY', 0, 1); g.restore();
      var d = g.getImageData(0, 0, w, h), p = d.data, m = new Uint8Array(w * h), i, j, top = h, bot = 0;
      for (i = 0; i < w * h; i++) { m[i] = p[i * 4 + 3] >= 110 ? 1 : 0; if (m[i]) { j = Math.floor(i / w); top = Math.min(top, j); bot = Math.max(bot, j); } }
      var ramp = ['#FFF6C8', '#FFE77A', '#FFD23C', '#FFD23C', '#F4AE26', '#DA8418'].map(hex), dark = hex('#2A0E06'), mid = hex('#8A3E0E');
      var out = g.createImageData(w, h), o = out.data;
      function put(k, col) { o[k * 4] = col[0]; o[k * 4 + 1] = col[1]; o[k * 4 + 2] = col[2]; o[k * 4 + 3] = 255; }
      function M(x, y) { return x >= 0 && y >= 0 && x < w && y < h && m[y * w + x]; }
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        var k = j * w + i;
        if (m[k]) {
          var f = (j - top) / Math.max(1, bot - top), col = ramp[Math.min(5, Math.floor(f * 6))];
          if (!M(i, j + 1) || !M(i + 1, j + 1)) col = mid;               // a 1 px warm under-edge: the letters stand off the page
          else if (!M(i, j - 1)) col = ramp[0];                          // a pale top edge
          put(k, col);
        } else {
          for (var dy = -2; dy <= 3; dy++) for (var dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && M(i + dx, j + dy)) { put(k, dark); dy = 9; break; }
        }
      }
      g.clearRect(0, 0, w, h); g.putImageData(out, 0, 0);
      return c;
    }
    K.word = make(1); K.wordSq = make(0.84);
    var fill = silhouette(K.word, '#000', 0); // mask of the whole word incl. outline is fine for the shine; restrict to inner later
    K.wordShine = shineFrames(K.word, 12, '#FFFBE6', 4);
    K.wordGlow = silhouette(K.word, '#FFE58A', 2);
  }
  function bakeFace() {
    // the reaction close-up background: dusk plum bands + dark focus lines toward the face
    var c = cv(BW, BH), g = c.getContext('2d'), d = g.createImageData(BW, BH), p = d.data;
    K.faceBgLit = null;
    var bands = ['#1C0E2A', '#26123A', '#321848', '#3E1E52'].map(hex), line = hex('#120820'), lineLit = hex('#E8921E'), litc = cv(BW, BH), lgx = litc.getContext('2d'), ld = lgx.createImageData(BW, BH), lp = ld.data;
    for (var j = 0; j < BH; j++) for (var i = 0; i < BW; i++) {
      var col = bands[Math.min(3, Math.floor(j / BH * 4))], dx = i - 160, dy = j - 92, r = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx);
      var lw = (Math.sin(an * 23) + Math.sin(an * 37 + 1.3)) > 1.35 && r > 70;
      if (lw) col = line;
      var k = (j * BW + i) * 4; p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
      var col2 = lw ? (j > 100 ? hex('#FFD23C') : lineLit) : col; lp[k] = col2[0]; lp[k + 1] = col2[1]; lp[k + 2] = col2[2]; lp[k + 3] = 255;
    }
    g.putImageData(d, 0, 0); K.faceBg = c; lgx.putImageData(ld, 0, 0); K.faceBgLit = litc;
    // gold up-light: 4 hard bands, as a full-width overlay, drawn rising
    var u = cv(BW, 90), ug = u.getContext('2d');
    [['#FFE58A', 0.85, 0], ['#FFD23C', 0.62, 22], ['#F7B52C', 0.4, 44], ['#C86A16', 0.22, 66]].forEach(function (q) { ug.globalAlpha = q[1]; ug.fillStyle = q[0]; ug.fillRect(0, 90 - q[2] - 22, BW, 22); });
    K.upLight = u;
    // the captain before the light: the unlit 'wow' bust dimmed toward dusk plum (baked once, composite only)
    var dimc = cv(96, 112), dg = dimc.getContext('2d'); dg.drawImage(IM.busts_captain, 96, 0, 96, 112, 0, 0, 96, 112);
    dg.globalCompositeOperation = 'source-atop'; dg.globalAlpha = 0.42; dg.fillStyle = '#2A1240'; dg.fillRect(0, 0, 96, 112); K.capDim = dimc;
    // the lit bust gets a hot rim along its bottom edge rows (the light source is right below him)
    var litc = cv(96, 112), lg = litc.getContext('2d'); lg.drawImage(IM.busts_captain, 0, 112, 96, 112, 0, 0, 96, 112);
    lg.globalCompositeOperation = 'source-atop'; [[0.22, 70], [0.14, 50]].forEach(function (q) { lg.globalAlpha = q[0]; lg.fillStyle = '#FFD23C'; lg.fillRect(0, q[1], 96, 112 - q[1]); }); K.capLit = litc;
  }
  /* the comic page: three panels laid out around the chest (art px in the 428x240 frame) */
  var PANELS = [
    { who: 'captain', row: 1, col: 1, from: -1, pts: [[4, 36], [112, 28], [106, 166], [8, 172]], bx: 0, top: 34 },     // tears of joy, fist up
    { who: 'brakka', row: 1, col: 1, from: 1, pts: [[208, 26], [316, 32], [312, 98], [212, 94]], bx: 2, top: -6 },     // the wrench in the air
    { who: 'wren', row: 1, col: 2, from: 1, pts: [[214, 102], [316, 106], [318, 174], [206, 170]], bx: 0, top: -12 }   // a gold-lit grin
  ];
  function bakePanels() {
    PANELS.forEach(function (P, idx) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      P.pts.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
      x0 -= 3; y0 -= 3; x1 += 3; y1 += 3; P.x = x0; P.y = y0; P.w = x1 - x0; P.h = y1 - y0;
      var loc = P.pts.map(function (q) { return [q[0] - x0, q[1] - y0]; });
      var inner = loc.map(function (q) { var cxp = P.w / 2, cyp = P.h / 2; return [q[0] + (q[0] < cxp ? 3 : -3), q[1] + (q[1] < cyp ? 3 : -3)]; });
      var mOut = polyMask(P.w, P.h, loc), mIn = polyMask(P.w, P.h, inner);
      var key = silhouette(mIn, '#FFF1C2', 1), brd = silhouette(mIn, '#1A0A06', 3);
      // border canvas = outer dark ring + cream keyline, minus the interior
      var bc = cv(P.w, P.h), bg = bc.getContext('2d'); bg.drawImage(brd, -3, -3); bg.drawImage(key, -1, -1);
      bg.globalCompositeOperation = 'destination-out'; bg.drawImage(mIn, 0, 0); P.border = bc;
      // interior: warm gold field, halftone dots getting denser at the edges, white-gold focus lines toward the face
      var fc = cv(P.w, P.h), fg = fc.getContext('2d'), d = fg.createImageData(P.w, P.h), p = d.data, i, j;
      var fcx = P.w / 2, fcy = P.h * 0.45, base = ['#FFE07A', '#FFD23C', '#F7B52C', '#E8921E'].map(hex), dot = hex('#C86A16'), ln = hex('#FFF4C8');
      for (j = 0; j < P.h; j++) for (i = 0; i < P.w; i++) {
        var dx = i - fcx, dy = j - fcy, r = Math.sqrt(dx * dx + dy * dy) / Math.max(P.w, P.h), an = Math.atan2(dy, dx);
        var col = base[Math.min(3, Math.floor(r * 5))];
        var cell = 4, ci = i % cell, cj = j % cell, rad = r * 3.2;            // halftone: dot radius grows outward
        if ((ci - 1.5) * (ci - 1.5) + (cj - 1.5) * (cj - 1.5) < rad * rad && r > 0.22) col = dot;
        if (Math.sin(an * 19 + idx) > 0.93 && r > 0.18) col = ln;              // focus lines (variant 0)
        var k = (j * P.w + i) * 4; p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
      }
      fg.putImageData(d, 0, 0); P.fills = [fc]; P.mask = mIn;
      // two more fills with the focus lines moved (they flicker, re-drawn every 100 ms like anime focus lines)
      for (var vv = 1; vv < 3; vv++) {
        var fc2 = cv(P.w, P.h), fg2 = fc2.getContext('2d'), d2 = fg2.createImageData(P.w, P.h), p2 = d2.data;
        for (j = 0; j < P.h; j++) for (i = 0; i < P.w; i++) {
          var dx2 = i - fcx, dy2 = j - fcy, r2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) / Math.max(P.w, P.h), an2 = Math.atan2(dy2, dx2), k2 = (j * P.w + i) * 4;
          var col2 = base[Math.min(3, Math.floor(r2 * 5))], ci2 = i % 4, cj2 = j % 4, rad2 = r2 * 3.2;
          if ((ci2 - 1.5) * (ci2 - 1.5) + (cj2 - 1.5) * (cj2 - 1.5) < rad2 * rad2 && r2 > 0.22) col2 = dot;
          if (Math.sin(an2 * 19 + idx + vv * 2.1) > 0.93 && r2 > 0.18 + 0.05 * vv) col2 = ln;
          p2[k2] = col2[0]; p2[k2 + 1] = col2[1]; p2[k2 + 2] = col2[2]; p2[k2 + 3] = 255;
        }
        fg2.putImageData(d2, 0, 0); P.fills.push(fc2);
      }
      P.cnv = cv(P.w, P.h);
    });
  }

  /* ------------------------------------------------------------ PARTICLES (all analytic in t) */
  // converging motes for the charge (neutral pale, like every charge)
  var MOTES = []; (function () { for (var i = 0; i < 34; i++) { var an = hsh(i, 1) * Math.PI * 2; MOTES.push({ a: an, r: 110 + hsh(i, 2) * 70, t0: T.charge + hsh(i, 3) * 600, sz: hsh(i, 4) < 0.3 ? 2 : 1 }); } })();
  // coins: 18 burst from the chest at the hit, 54 rain from the top through the sunburst
  var COINS = []; (function () {
    var i;
    for (i = 0; i < 18; i++) { var an = -Math.PI / 2 + (hsh(i, 11) - 0.5) * 2.6; var sp = 120 + hsh(i, 12) * 100; COINS.push({ t0: T.sun, x: CX + (hsh(i, 13) - 0.5) * 30, y: SUNY, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 40, ph: i, bounce: false }); }
    for (i = 0; i < 54; i++) COINS.push({ t0: T.sun + 150 + hsh(i, 21) * 3300, x: 8 + hsh(i, 22) * (AW - 16), y: -12, vx: (hsh(i, 23) - 0.5) * 24, vy: 15 + hsh(i, 24) * 40, ph: i * 3, bounce: true });
  })();
  var G = 330; // art px / s^2
  function coinPos(C, t) {
    var s = (t - C.t0) / 1000; if (s < 0) return null;
    var x = C.x + C.vx * s, y = C.y + C.vy * s + 0.5 * G * s * s;
    if (C.bounce && Math.abs(C.x + C.vx * s - CX) < 32) {
      // bounce once off the chest lid
      var lid = FLOAT - 60, A2 = 0.5 * G, B2 = C.vy, C2 = C.y - lid, disc2 = B2 * B2 - 4 * A2 * C2;
      if (disc2 > 0) { var th = (-B2 + Math.sqrt(disc2)) / (2 * A2); if (s > th && th > 0) { var vy1 = -(C.vy + G * th) * 0.45, s2 = s - th, dir = (C.x + C.vx * th) < CX ? -1 : 1; x = C.x + C.vx * th + dir * 60 * s2; y = lid + vy1 * s2 + 0.5 * G * s2 * s2; } }
    }
    if (y > AH + 12) return null;
    return [x, y, Math.floor((t - C.t0) / 70 + C.ph) % 4];
  }
  // coins that stay on the deck after the landing (the afterglow: the win changes the room)
  var PILE = []; (function () { for (var i = 0; i < 16; i++) { var side = i % 2 ? 1 : -1; PILE.push({ x: CX + side * (44 + hsh(i, 31) * 60), y: FOOT + 2 + R(hsh(i, 32) * 12), f: hsh(i, 33) < 0.6 ? 0 : (hsh(i, 34) < 0.5 ? 1 : 2), d: hsh(i, 35) * 260 }); } })();

  /* ------------------------------------------------------------ DRAW PIECES */
  function deckView(c, src, ox, oy) { c.drawImage(src, VX - ox, VY - oy, AW, AH, 0, 0, AW, AH); }
  function deckViewE(c, src, ox, oy) { c.drawImage(src, EVX - ox, EVY - oy, EW, EH, 0, 0, EW, EH); }
  function chestAtE(c, im, foot, dx) { c.drawImage(im, R(ECX - im.width / 2 + (dx || 0)), R(foot - im.height)); }
  function chestAt(c, im, foot, dx) { c.drawImage(im, R(CX - im.width / 2 + (dx || 0)), R(foot - im.height)); }
  function shadow(c, foot, w, col) { c.fillStyle = col; var rows = [[w, 0], [w - 6, 1], [w - 14, -1]]; rows.forEach(function (q) { c.fillRect(R(CX - q[0] / 2), FOOT + q[1], q[0], 1); }); }
  function coinsDraw(c, t, tEnd) {
    for (var i = 0; i < COINS.length; i++) { var C = COINS[i]; if (C.t0 > tEnd) continue; var p = coinPos(C, t); if (!p) continue; c.drawImage(IM.coins, p[2] * 9, 0, 9, 9, R(p[0] - 4), R(p[1] - 4), 9, 9); }
  }
  function star(c, x, y, size) { c.drawImage(IM.stars, size * 15, 0, 15, 15, R(x - 7), R(y - 7), 15, 15); }
  function letterbox(c, k) { var h = R(14 * k); if (h <= 0) return; c.fillStyle = '#05030A'; c.fillRect(0, 0, AW, h); c.fillRect(0, AH - h, AW, h); }

  /* shot 1: the deck at dusk, EPIC floating, then the symmetric charge, then the resolve (gold cracks) */
  function shotDeckEpic(c, t) {
    var tr = 0;
    if (t > T.charge && t < T.resolve) { var k = seg(t, T.charge, T.hold); tr = (Math.floor(t / 33) % 2 ? 1 : -1) * (k > 0.66 ? 2 : k > 0.25 ? 1 : 0); }
    if (t >= T.hold && t < T.resolve) tr = (Math.floor(t / 33) % 2 ? 1 : -1);
    var sh = shake(t, T.resolve, 3, 300, 7), sh2 = shake(t, T.resolve + 110, 2, 200, 8), sh3 = shake(t, T.resolve + 220, 2, 160, 9);
    var ox = sh[0] + sh2[0] + sh3[0], oy = sh[1] + sh2[1] + sh3[1];
    deckViewE(c, K.dusk, ox, oy);
    var bob = t < T.charge ? R(Math.sin(t / 1200 * Math.PI * 2) * 2) : 0, foot = 146 + bob + oy;
    // squash during the strain: a 1 px sink, no scaling
    if (t > T.charge + 300 && t < T.resolve) foot += 1;
    c.fillStyle = 'rgba(20,6,30,0.45)'; c.fillRect(ECX - 26, EFOOT, 52, 1); c.fillRect(ECX - 23, EFOOT + 1, 46, 1); c.fillRect(ECX - 19, EFOOT - 1, 38, 1);
    // EPIC halo (purple), breathing in 2 hard steps
    var hb = Math.floor(t / 300) % 2;
    c.globalAlpha = 0.55; chestAtE(c, K.epicHalo2, foot + 4, tr + ox); c.globalAlpha = hb ? 0.9 : 0.6; chestAtE(c, K.epicHalo1, foot + 2, tr + ox); c.globalAlpha = 1;
    chestAtE(c, K.epic, foot, tr + ox);
    // the charge motes converge on the lock (same for every seal: symmetric suspense)
    var lockX = ECX - 1 + tr + ox, lockY = foot - 31;
    for (var i = 0; i < MOTES.length; i++) {
      var M = MOTES[i], tt = Math.min(t, T.hold); if (t < M.t0 || t > T.resolve + 60) continue;
      var k2 = seg(tt, M.t0, M.t0 + 700); if (t > T.resolve) k2 = 1; if (k2 >= 1 && t <= T.resolve) continue;
      var e = ei(k2), r = M.r * (1 - e), x = lockX + Math.cos(M.a) * r, y = lockY + Math.sin(M.a) * r * 0.62;
      var e2 = ei(Math.max(0, k2 - 0.1)), r2 = M.r * (1 - e2), x2 = lockX + Math.cos(M.a) * r2, y2 = lockY + Math.sin(M.a) * r2 * 0.62;
      c.fillStyle = '#8A5ACF'; c.fillRect(R(x2), R(y2), 1, 1);                       // a short trail (the motes are drawn in)
      c.fillStyle = '#F4ECFF'; if (M.sz === 2) { c.fillRect(R(x) - 1, R(y), 3, 1); c.fillRect(R(x), R(y) - 1, 1, 3); } else c.fillRect(R(x), R(y), 1, 1);
    }
    // the lock gem pulses three times, faster each time (the heartbeat), in the CURRENT tier's colour
    [T.charge + 60, T.charge + 380, T.charge + 590].forEach(function (pt) { if (t >= pt && t < pt + 90) { c.fillStyle = '#F0DCFF'; c.fillRect(lockX - 4, lockY - 2, 3, 1); c.fillRect(lockX - 3, lockY - 3, 1, 3); } });
    // RESOLVE: gold cracks run from the lock in 3 steps, light leaks upward from them
    if (t >= T.resolve) {
      var st = t < T.resolve + 110 ? 1 : t < T.resolve + 220 ? 2 : 3;
      if (t < T.resolve + 66) { c.fillStyle = '#FFF1C2'; c.fillRect(lockX - 5, lockY, 11, 1); c.fillRect(lockX, lockY - 5, 1, 11); }
      chestAtE(c, K['crack' + st], foot, tr + ox);
      if (st === 3) {   // upward leaks: short hard gold beams from the lid line (light from above begins)
        var lk = seg(t, T.resolve + 220, T.face);
        c.fillStyle = 'rgba(255,226,122,' + (0.35 + 0.4 * lk) + ')';
        [-22, -8, 9, 24].forEach(function (dx, q) { var hh = R(8 + lk * (18 + q * 5)); c.fillRect(ECX + dx + ox, foot - 64 - hh, 2, hh); });
      }
    }
  }

  /* shot 2: REACTION FIRST, the captain at 4x, the gold light climbing his face from below */
  function shotFace(c, t) {
    c.drawImage(t > T.impact - 230 ? K.faceBgLit : K.faceBg, 0, 0);   // the last breath: the focus lines catch the gold light
    var k = seg(t, T.faceGold, T.faceGold + 450);    // how far up the face the light has climbed
    var jit = t > T.impact - 300 ? (Math.floor(t / 33) % 2) : 0;
    var push = t > T.face ? Math.min(3, Math.floor((t - T.face) / 260)) : 0;   // a slow 1 px-at-a-time rise: he leans in
    var bx = 160 - 48 + jit, by = 58 - push;
    // the up-light behind him rises first
    if (t >= T.faceGold - 120) { var lh = R(90 * eo(seg(t, T.faceGold - 120, T.faceGold + 500))); c.drawImage(K.upLight, 0, 90 - lh, BW, lh, 0, BH - lh, BW, lh); }
    var sh = IM.busts_captain;
    c.drawImage(K.capDim, bx, by);                                   // captain_wow, dim in the dusk
    if (k > 0) { var cut = R(112 * (1 - eo(k))); if (cut < 112) c.drawImage(K.capLit, 0, cut, 96, 112 - cut, bx, by + cut, 96, 112 - cut); }  // captain_wow_goldlow, climbing bottom-up
    if (k > 0 && k < 0.85) { var ly = by + R(112 * (1 - eo(k))); c.fillStyle = '#FFF1C2'; c.fillRect(bx + 10, ly, 76, 1); }   // the light's leading edge
    // sparks rising from below, lit gold
    for (var i = 0; i < 16; i++) {
      var t0 = T.faceGold + hsh(i, 41) * 600; if (t < t0) continue; var s = (t - t0) / 1000;
      var x = 20 + hsh(i, 42) * 280, y = BH + 4 - s * (70 + hsh(i, 43) * 80); if (y < -4) continue;
      c.fillStyle = (Math.floor(t / 66) + i) % 3 ? '#FFD23C' : '#FFF1C2'; c.fillRect(R(x), R(y), 1 + (i % 3 === 0 ? 1 : 0), 1 + (i % 3 === 0 ? 1 : 0));
    }
    // letterbox on the close-up (cinema)
    c.fillStyle = '#05030A'; c.fillRect(0, 0, BW, 12); c.fillRect(0, BH - 12, BW, 12);
  }

  /* shot 3: THE SUNBURST and THE COMIC PAGE */
  var BEATS = [T.crown, T.p1 + 170, T.p2 + 170, T.p3 + 170, T.wordHit];
  function sunFrame(t, real) {
    var f = Math.floor(Math.max(0, t - T.sun) / 90) % 36, beat = false;
    for (var i = 0; i < BEATS.length; i++) if (real >= BEATS[i] && real < BEATS[i] + 100) beat = true;
    return (beat ? K.sunP : K.sun)[f];
  }
  function shotSun(c, t, opts) {
    var stopped = (t >= T.crown && t < T.crown + 100);   // hit-stop on the crown
    var ts = stopped ? T.crown : (t >= T.crown + 100 ? t - 100 : t);
    var sh = shake(t, T.sun, 6, 650, 1), shC = shake(t, T.crown + 100, 3, 260, 2), shW = shake(t, T.wordHit, 4, 380, 3);
    var shP = [T.p1, T.p2, T.p3].map(function (pt, i) { return shake(t, pt + 170, 2, 150, 4 + i); });
    var ox = sh[0] + shC[0] + shW[0] + shP[0][0] + shP[1][0] + shP[2][0], oy = sh[1] + shC[1] + shW[1] + shP[0][1] + shP[1][1] + shP[2][1];
    // the sunburst (with the iris collapse at the end)
    var irisK = seg(t, T.iris, T.irisEnd);
    if (irisK > 0) {
      deckView(c, K.gold, 0, 0);
      var gr = 0.25 + 0.15 * Math.sin(t / 700); c.globalAlpha = 1; c.drawImage(K.rays, -R((t / 120) % 12), 0); c.globalAlpha = 1;
      if (irisK < 1) { var r = 190 * (1 - ei(irisK)); tmp.clearRect(0, 0, AW, AH); tmp.globalCompositeOperation = 'source-over'; tmp.drawImage(sunFrame(ts, t), -8, -8); tmp.globalCompositeOperation = 'destination-in'; tmp.drawImage(getDisc(r), 0, 0); tmp.globalCompositeOperation = 'source-over'; c.drawImage(TMP, 0, 0); }
    } else c.drawImage(sunFrame(ts, t), -8 + Math.max(-8, Math.min(8, ox)), -8 + Math.max(-8, Math.min(8, oy)));
    // the chest as the sun: halo rings pulsing in hard steps, floating with a slow bob
    var crowned = t >= T.crown, foot = FLOAT + R(Math.sin((ts - T.sun) / 900 * Math.PI * 2) * 2) + oy;
    var halos = crowned ? K.legHalo : K.legHaloB, pulse = Math.floor(ts / 180) % 3;
    if (irisK < 1) {
      chestAt(c, halos[2], foot + 10, ox); if (pulse) chestAt(c, halos[1], foot + 6, ox); chestAt(c, halos[0], foot + 3, ox);
    } else {
      chestAt(c, halos[0], foot + 3, ox);
    }
    // the crown: a shaft of light from straight above, the crown descending in it (heaven gives the chest its crown)
    if (t >= T.crown0 && t < T.crown + 260) {
      var sk = seg(t, T.crown0, T.crown0 + 160), sw = t < T.crown ? R(6 + 10 * sk) : R(16 * (1 - seg(t, T.crown, T.crown + 260)));
      c.fillStyle = 'rgba(255,248,214,0.55)'; c.fillRect(CX - sw + ox, 0, sw * 2, foot - 64);
      c.fillStyle = 'rgba(255,248,214,0.9)'; c.fillRect(CX - R(sw / 3) + ox, 0, R(sw / 3) * 2, foot - 64);
    }
    chestAt(c, crowned ? K.leg_crowned : K.leg_body, foot, ox);
    if (t >= T.crown0 && t < T.crown) {
      // it floats down in the shaft (ease-out) to hover 14 px above the lid, then DROPS the last bit (ease-in) onto the beat
      var k1 = eo(seg(t, T.crown0 + 60, T.crown - 130)), k2 = ei(seg(t, T.crown - 130, T.crown));
      var cyy = R(10 + (foot - 14 - 10) * k1 + 14 * k2);
      c.drawImage(K.crownGlow, R(CX - K.crownGlow.width / 2 + ox), cyy - K.crownGlow.height + 1);
      chestAt(c, K.crown, cyy, ox);
    }
    // the clank: a white-gold star burst from the crown, 8 stars flying out
    if (t >= T.crown && t < T.crown + 520) {
      var bk = seg(t, T.crown, T.crown + 520);
      for (var i = 0; i < 8; i++) { var an = i / 8 * Math.PI * 2 + 0.2, rr = 6 + 46 * eo(bk); star(c, CX + ox + Math.cos(an) * rr, foot - 70 + Math.sin(an) * rr * 0.8, bk < 0.35 ? 2 : bk < 0.7 ? 1 : 0); }
    }
    // the crowned chest glints now and then
    if (crowned && irisK === 0) { var gp = (ts - T.crown - 100) % 1300; if (gp >= 0 && gp < 14 * 40) chestAt(c, K.glint[Math.floor(gp / 40)], foot, ox); }
    // coins: burst + rain (stop spawning before the page leaves)
    if (irisK < 1) coinsDraw(c, ts, T.out);
    // the letterbox (thin bars, 8%): cinema
    letterbox(c, seg(t, T.sun, T.sun + 200) * (1 - seg(t, T.iris, T.irisEnd)));
    // THE COMIC PAGE
    PANELS.forEach(function (P, i) {
      var tin = [T.p1, T.p2, T.p3][i], tout = T.out + i * 80;
      if (t < tin || t > tout + 200) return;
      var kin = seg(t, tin, tin + 170), kout = seg(t, tout, tout + 180);
      var off = R((1 - eback(kin)) * 150 * P.from + ei(kout) * 200 * P.from);
      // the face inside pops: 3 art px up on arrival, settles; jolts again when the word slams
      var pop = t < tin + 170 ? 0 : t < tin + 240 ? -3 : t < tin + 300 ? -1 : 0;
      if (t >= T.wordHit && t < T.wordHit + 70) pop = -2;
      else if (t >= tin + 300) pop = (Math.floor((t - tin) / 200) % 2) ? -1 : 0;   // cheering: a 1 px bounce on a 2-step beat
      var pc = P.cnv.getContext('2d'); pc.clearRect(0, 0, P.w, P.h); pc.globalCompositeOperation = 'source-over';
      pc.drawImage(P.fills[Math.floor(t / 100 + i) % 3], 0, 0);
      var sheet = IM['busts_' + P.who];
      pc.drawImage(sheet, P.col * 96, P.row * 112, 96, 112, R(P.w / 2 - 48 + P.bx), R(P.top + pop), 96, 112);
      pc.globalCompositeOperation = 'destination-in'; pc.drawImage(P.mask, 0, 0); pc.globalCompositeOperation = 'source-over';
      pc.drawImage(P.border, 0, 0);
      c.drawImage(P.cnv, P.x + off + R(ox / 2), P.y + R(oy / 2));
    });
    // THE WORD: falls from above the frame, slams (squash 1 frame), a dust ring, then the shine sweeps across
    if (t >= T.word) {
      var wk = seg(t, T.word, T.wordHit), wy;
      var restY = 22;
      if (t < T.wordHit) wy = R(-40 + (restY + 40) * ei(wk));
      else { var bt = t - T.wordHit; wy = restY + (bt < 40 ? 3 : bt < 90 ? -3 : bt < 140 ? 1 : 0); }
      if (t > T.iris) wy += R(Math.sin((t - T.iris) / 500) * 1);
      var W0 = (t >= T.wordHit && t < T.wordHit + 45) ? K.wordSq : K.word;
      var wx = R(CX - W0.width / 2 + ox * 0.5), wyy = R(wy - W0.height / 2 + oy * 0.5);
      if (t >= T.wordHit) { var gk = Math.floor((t - T.wordHit) / 160) % 2; c.globalAlpha = gk ? 0.35 : 0.55; c.drawImage(K.wordGlow, wx - 2, wyy - 2); c.globalAlpha = 1; }
      c.drawImage(W0, wx, wyy);
      if (t >= T.wordHit + 80 && t < T.wordHit + 80 + 12 * 30) c.drawImage(K.wordShine[Math.floor((t - T.wordHit - 80) / 30)], wx, wyy);
      if (t >= T.wordHit + 2200) { var sp = (t - T.wordHit - 2200) % 2400; if (sp < 12 * 30) c.drawImage(K.wordShine[Math.floor(sp / 30)], wx, wyy); }
      // the slam's dust: two rows of gold pixels blown sideways from under the word
      if (t >= T.wordHit && t < T.wordHit + 360) {
        var dk = seg(t, T.wordHit, T.wordHit + 360);
        for (var q = 0; q < 14; q++) { var side = q % 2 ? 1 : -1, dist = 58 + eo(dk) * (24 + q * 3); c.fillStyle = dk < 0.5 ? '#FFE58A' : '#E8921E'; c.fillRect(R(CX + side * dist), R(restY + 12 + (q % 3) - dk * 6), dk < 0.6 ? 2 : 1, 1); }
      }
    }
  }

  /* shot 4: GOLDEN HOUR. the crowned chest lands on the deck, coins stay, god rays drift. (drawn after the iris) */
  function shotGolden(c, t) {
    var sh = shake(t, T.thud, 4, 300, 12), ox = sh[0], oy = sh[1];
    deckView(c, K.gold, ox, oy);
    c.drawImage(K.rays, -R(((t - T.irisEnd) / 160) % 40) + ox, 0);
    var fk = seg(t, T.land, T.thud), foot = t < T.land ? FLOAT + R(Math.sin((t - T.sun - 100) / 900 * Math.PI * 2) * 2) : R(FLOAT + (FOOT - FLOAT) * ei(fk));
    if (t >= T.thud) foot = FOOT + (t < T.thud + 50 ? 1 : 0);
    foot += oy;
    // shadow grows as it falls
    var sw = R(40 + 24 * (t < T.land ? 0 : fk)); shadow(c, foot, sw, 'rgba(70,24,8,0.5)');
    // the coin pile that stays (the afterglow): coins land a beat after the thud, then rest
    PILE.forEach(function (P) {
      var t0 = T.thud + P.d; if (t < t0 - 260) return;
      var k = seg(t, t0 - 260, t0), y = t < t0 ? R(P.y - 80 * (1 - k * k)) : P.y - (t < t0 + 70 ? 2 : 0);
      c.drawImage(IM.coins, (t < t0 ? Math.floor(t / 70) % 4 : P.f) * 9, 0, 9, 9, R(P.x - 4) + ox, y - 8 + oy, 9, 9);
    });
    chestAt(c, K.legHalo[0], foot + 3, ox);
    chestAt(c, K.leg_crowned, foot, ox);
    var gp = (t - T.thud - 500) % 1500; if (gp >= 0 && gp < 14 * 40) chestAt(c, K.glint[Math.floor(gp / 40)], foot, ox);
    // dust at the thud: hard pixel puffs sliding out along the deck
    if (t >= T.thud && t < T.thud + 420) {
      var dk = seg(t, T.thud, T.thud + 420);
      for (var i = 0; i < 10; i++) { var side = i % 2 ? 1 : -1, x = CX + side * (36 + eo(dk) * (14 + i * 3)), y = FOOT - 1 - (i % 3) - R(dk * 4); c.fillStyle = dk < 0.5 ? '#FFE8B0' : '#C8904A'; var s = dk < 0.6 ? 3 : 2; c.fillRect(R(x) + ox, y + oy, s, s - 1); }
    }
    // golden motes drifting UP (light from above: they rise toward it)
    for (var m = 0; m < 22; m++) {
      var per = 2600 + hsh(m, 51) * 1800, ph = ((t + hsh(m, 52) * per) % per) / per, x2 = 10 + hsh(m, 53) * 408 + Math.sin(ph * 6 + m) * 3, y2 = 214 - ph * 190;
      c.fillStyle = (m % 4 === 0) ? '#FFF1C2' : '#FFD23C'; c.fillRect(R(x2), R(y2), 1, 1);
    }
  }

  function draw(ctx, t) {
    var useB = t >= T.face && t < T.impact;
    if (useB) { shotFace(b, t); ctx.drawImage(B, 0, 0, BW * 4, BH * 4); return; }
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, AW, AH);
    if (t < T.face) {
      e.setTransform(1, 0, 0, 1, 0, 0); e.globalAlpha = 1; e.clearRect(0, 0, EW, EH); shotDeckEpic(e, t);
      ctx.drawImage(E, 0, 0, EW * 4, EH * 4); return;
    }
    if (t < T.sun) {   // the impact frames: 2 frames A (gold field, dark chest), 1 frame B (dark field, cream chest)
      a.drawImage(t < T.impact + 66 ? K.impA : K.impB, 0, 0);
    } else if (t < T.irisEnd) shotSun(a, t);
    else { shotGolden(a, t); shotSunWordOnly(a, t); }
    // the end: a slow fade to the loop start
    if (t > T.fade) { a.fillStyle = 'rgba(5,3,10,' + (Math.ceil(seg(t, T.fade, DUR) * 4) / 4).toFixed(2) + ')'; a.fillRect(0, 0, AW, AH); }
    ctx.drawImage(A, 0, 0, AW * 4, AH * 4);
  }
  // the word (and only the word) stays over the golden-hour shot
  function shotSunWordOnly(c, t) {
    var W0 = K.word, wy = 22 + R(Math.sin((t - T.iris) / 500) * 1), wx = R(CX - W0.width / 2), wyy = R(wy - W0.height / 2);
    var gk = Math.floor((t - T.wordHit) / 160) % 2; c.globalAlpha = gk ? 0.3 : 0.45; c.drawImage(K.wordGlow, wx - 2, wyy - 2); c.globalAlpha = 1;
    c.drawImage(W0, wx, wyy);
    var sp = (t - T.wordHit - 2200) % 2400; if (sp >= 0 && sp < 12 * 30) c.drawImage(K.wordShine[Math.floor(sp / 30)], wx, wyy);
  }

  /* ------------------------------------------------------------ boot: load, bake, then expose PIECE */
  var BUSTS = '../../revealkit-art/busts/';
  Promise.all([
    load('epic', 'epic.png'), load('leg_body', 'leg_body.png'), load('leg_crowned', 'leg_crowned.png'), load('crown', 'crown.png'),
    load('crack1', 'crack1.png'), load('crack2', 'crack2.png'), load('crack3', 'crack3.png'), load('coins', 'coins.png'), load('stars', 'stars.png'),
    load('busts_captain', BUSTS + 'busts_captain.png'), load('busts_brakka', BUSTS + 'busts_brakka.png'), load('busts_wren', BUSTS + 'busts_wren.png')
  ]).then(function () {
    window.STAGE.ready(function () {
      S = window.STAGE;
      A = cv(AW, AH); a = A.getContext('2d'); E = cv(EW, EH); e = E.getContext('2d'); B = cv(BW, BH); b = B.getContext('2d'); TMP = cv(AW, AH); tmp = TMP.getContext('2d');
      bakeDeck(); bakeSun(); bakeChest(); bakeWord(); bakeFace(); bakePanels();
      window.PIECE = { dur: DUR, draw: function (ctx, t) { ctx.imageSmoothingEnabled = false; draw(ctx, t); } };
    });
  });
})();
