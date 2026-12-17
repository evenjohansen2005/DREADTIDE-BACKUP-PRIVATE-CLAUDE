/* THE UPGRADE WITH A CAUSE (brief 121, experiment E11). Opus 5.5 helper, 2026-12-16.
   Five continuous MOTION prototypes of a chest going RARE -> EPIC -> LEGENDARY, each upgrade CAUSED by an event in the world, shown before the new colour:
   ?v=1 THUNDERSTRUCK, 2 THE BANDS BURST, 3 THE LOCK TUMBLERS, 4 THE SEA GIVES, 5 THE CREW PRIES IT.  ?speed=1.5 slows everything.  ?clean=1 hides the bar.
   ONE pixel size for the whole film: a 320 x 180 art canvas shown at 4x (1 art px = 4 screen px). No zoom, no cuts: the camera only shakes / drifts in whole art px.
   window.UPG = { ready, v, t(), seek(ms), beats(), len, render(ms) }   (ms = real ms = film ms x speed). Every frame is a pure function of the time.
   Reuses (read only): the deck layers ../chest/deck-*.png, the big chest generator ../chest/evo/chestbig.js (CHESTBIG.bake), the crew ../../../shared/people.js. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var V = Math.max(1, Math.min(5, parseInt(Q.get('v') || '1', 10) || 1));
  var SPEED = Math.max(0.25, parseFloat(Q.get('speed') || '1') || 1);
  if (Q.get('clean') === '1') document.getElementById('wrap').classList.add('clean');
  var AW = 320, AH = 180, M = 8, FW = AW + 2 * M, FH = AH + 2 * M;
  var R = Math.round, PI = Math.PI;
  var UPG = window.UPG = { ready: false, v: V, speed: SPEED, errors: [] };
  window.addEventListener('error', function (e) { UPG.errors.push(String(e.message)); });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function span(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hx(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, u) { var x = hx(a), y = hx(b); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { return ('0' + R(lerp(x[i], y[i], u)).toString(16)).slice(-2); }).join(''); }
  function rgba(c, a) { var x = hx(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }

  /* the rarity ladder (ART-DIRECTION rule 3, the live LAD hexes): never changed here */
  var RC = ['#4AA0FF', '#B060FF', '#FFD23C'], RN = ['RARE', 'EPIC', 'LEGENDARY'];

  var view = document.getElementById('view'), S = view.getContext('2d'); S.imageSmoothingEnabled = false;
  var ART = mk(FW, FH), X = ART.getContext('2d'), TXT = mk(AW, AH), XT = TXT.getContext('2d'), TMP = mk(FW, FH), XM = TMP.getContext('2d'), DSC = mk(FW, FH), XD = DSC.getContext('2d');

  /* ---------------- primitives: solid pixels on the art grid ---------------- */
  function rect(x, y, w, h, c, g) { g = g || X; g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  function fillPoly(P, c, g) { g = g || X; var y0 = 1e9, y1 = -1e9; P.forEach(function (p) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }); g.fillStyle = c;
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = [];
      for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[j], b = P[i]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; });
      for (var k = 0; k + 1 < xs.length; k += 2) { var xa = Math.ceil(xs[k] - 0.5), xb = Math.floor(xs[k + 1] - 0.5); if (xb >= xa) g.fillRect(xa, y, xb - xa + 1, 1); } } }
  function disc(x, y, r, c, g, sy) { g = g || X; sy = sy || 1; g.fillStyle = c; if (r < 0.75) { g.fillRect(R(x - 0.5), R(y - 0.5), 1, 1); return; } var ry = r * sy;
    for (var yy = Math.floor(y - ry); yy <= Math.ceil(y + ry); yy++) { var dy = (yy + 0.5 - y) / sy, hw = Math.sqrt(Math.max(0, r * r - dy * dy)); if (hw <= 0) continue;
      var xa = Math.ceil(x - hw - 0.5), xb = Math.floor(x + hw - 0.5); if (xb >= xa) g.fillRect(xa, yy, xb - xa + 1, 1); } }
  function seg(x0, y0, x1, y1, w, c, g) { var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    fillPoly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c, g); disc(x0, y0, w / 2, c, g); disc(x1, y1, w / 2, c, g); }
  function path(pts, w, c, g) { for (var i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c, g); }
  function add(fn) { var p = X.globalCompositeOperation; X.globalCompositeOperation = 'lighter'; fn(); X.globalCompositeOperation = p; }
  /* a soft light pool cut to 4 flat rings (R0: light pools may be soft, as flat rings) */
  function pool(x, y, r, col, a, sy) { if (a <= 0.004 || r < 1) return; add(function () { [[1, 0.16], [0.74, 0.2], [0.5, 0.26], [0.28, 0.36]].forEach(function (k) { disc(x, y, r * k[0], rgba(col, a * k[1]), X, sy); }); }); }
  function beam(x, y, ang, len, w0, w1, col, a) { if (a <= 0.004 || len < 1) return; var c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
    add(function () { fillPoly([[x + nx * w0 / 2, y + ny * w0 / 2], [x + c * len + nx * w1 / 2, y + s * len + ny * w1 / 2], [x + c * len - nx * w1 / 2, y + s * len - ny * w1 / 2], [x - nx * w0 / 2, y - ny * w0 / 2]], rgba(col, a)); }); }
  function star(x, y, r, n, col, rot) { var P = []; for (var i = 0; i < n * 2; i++) { var a = (rot || 0) + i * PI / n, rr = i % 2 ? r * 0.38 : r; P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } fillPoly(P, col); }
  /* particles: a pure function of the age (s); p = { x, y, vx, vy, g } */
  function at(p, age) { return [p.x + p.vx * age, p.y + p.vy * age + 0.5 * (p.g === undefined ? 300 : p.g) * age * age]; }
  function sparks(ta, t0, n, x, y, col, spd, life, seed, up, g) { var age = (ta - t0) / 1000; if (age < 0 || age * 1000 > life) return;
    for (var i = 0; i < n; i++) { var a = (up ? -PI / 2 + (hash(i, seed) - 0.5) * up : hash(i, seed) * PI * 2), v = spd * (0.45 + 0.75 * hash(i, seed + 1)), lf = life * (0.55 + 0.45 * hash(i, seed + 2));
      if (age * 1000 > lf) continue; var q = at({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: g === undefined ? 260 : g }, age), k = 1 - age * 1000 / lf, sz = k > 0.5 ? 2 : 1;
      rect(q[0], q[1], sz, sz, k > 0.7 ? mix(col, '#ffffff', 0.6) : col); } }
  function dust(ta, t0, x, y, n, seed, big) { var age = ta - t0; if (age < 0 || age > 520) return; var k = age / 520;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, d = (8 + 22 * eo(k) * (0.6 + 0.6 * hash(i, seed))) * (big || 1), r = (2 + 4 * eo(k) * hash(i, seed + 1)) * (big || 1);
      disc(x + side * d, y - 2 - 6 * k * hash(i, seed + 2), r, rgba(i % 3 ? '#8a7a68' : '#b8a68c', 0.75 * (1 - k))); } }

  /* ---------------- words: pixel letters on the art grid (Jersey 25 thresholded, 1 art px ink, a drop shadow) ---------------- */
  var GLY = {}, WORDC = {}, WPX = 26;
  function glyph(str, px) { var k = str + '@' + px; if (GLY[k]) return GLY[k];
    var c = mk(px * str.length + 24, px * 2 + 8), g = c.getContext('2d'); g.font = px + "px 'Jersey 25'"; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(str, 6, R(px * 1.4));
    var d = g.getImageData(0, 0, c.width, c.height).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, x, y;
    for (y = 0; y < c.height; y++) for (x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 120) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return (GLY[k] = { w: 1, h: 1, m: new Uint8Array(1) });
    var w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) m[y * w + x] = d[((y + y0) * c.width + x + x0) * 4 + 3] > 120 ? 1 : 0;
    return (GLY[k] = { w: w, h: h, m: m }); }
  function wordCv(str, px, col, ink) { var k = str + px + col + (ink || ''); if (WORDC[k]) return WORDC[k]; var G = glyph(str, px), W = G.w + 5, H = G.h + 6, c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    function on(x, y) { return x >= 0 && y >= 0 && x < G.w && y < G.h && G.m[y * G.w + x] === 1; }
    var INK = hx(ink || '#0A0612'), SH = hx('#05030A'), C0 = hx(col), CH = hx(mix(col, '#ffffff', 0.55)), CD = hx(mix(col, '#200818', 0.3));
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var gx = x - 2, gy = y - 2, i = (y * W + x) * 4, c3 = null;
      if (on(gx, gy)) c3 = gy < G.h * 0.28 ? CH : gy > G.h * 0.74 ? CD : C0;
      else if (on(gx - 1, gy) || on(gx + 1, gy) || on(gx, gy - 1) || on(gx, gy + 1) || on(gx - 1, gy - 1) || on(gx + 1, gy - 1) || on(gx - 1, gy + 1) || on(gx + 1, gy + 1)) c3 = INK;
      else if (on(gx - 1, gy - 2) || on(gx, gy - 2) || on(gx - 2, gy - 2)) c3 = SH;
      if (c3) { d[i] = c3[0]; d[i + 1] = c3[1]; d[i + 2] = c3[2]; d[i + 3] = 255; } }
    g.putImageData(im, 0, 0); return (WORDC[k] = c); }
  /* a rarity word: pops in (half size, 125%, 110%, 100%) at t0, holds, shrinks out at t1. Drawn on the unshaken word layer. */
  function word(str, col, ta, t0, t1, cy) { if (ta < t0 || ta >= t1 + 100) return; var a = ta - t0, b = ta - t1, k;
    k = a < 33 ? 0.5 : a < 66 ? 1.25 : a < 100 ? 1.1 : 1; if (b >= 0) k = b < 33 ? 1.08 : b < 66 ? 0.7 : 0.4;
    var c = wordCv(str, R(WPX * k), col); XT.drawImage(c, R(AW / 2 - c.width / 2), R(cy - c.height / 2)); }
  function maskBlit(G, x, y, col, y0, y1, g) { g = g || X; g.fillStyle = col; for (var j = 0; j < G.h; j++) { var yy = y + j; if (yy < y0 || yy > y1) continue; var i = 0;
      while (i < G.w) { if (G.m[j * G.w + i]) { var s = i; while (i < G.w && G.m[j * G.w + i]) i++; g.fillRect(x + s, yy, i - s, 1); } else i++; } } }

  /* ---------------- the deck backdrop (the fight page's own layers, a 320 x 180 window of the 640 x 360 deck at 1:1: one art px each) ---------------- */
  var IMG = {}, BACK = null, FRONT = null, CX = 40, CY = 100;
  function buildBack() { BACK = mk(FW, FH); FRONT = mk(FW, FH); var gb = BACK.getContext('2d'), gf = FRONT.getContext('2d');
    ['sky', 'ship', 'us'].forEach(function (k) { gb.drawImage(IMG[k], -(CX - M), -(CY - M)); }); gf.drawImage(IMG.deck, -(CX - M), -(CY - M)); }

  /* ---------------- the chest: CHESTBIG bakes (the tier chests' genome, re-baked big), split into LID and BODY so the lid can lift, open and slam ---------------- */
  var N, BASEG;
  function ix(l, v) { return N[l].indexOf(v); }
  function whiten(c, col) { var o = mk(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col || '#FFF8EC'; g.fillRect(0, 0, c.width, c.height); return o; }
  function bakeStage(o) {
    var g = Object.assign({}, BASEG, { bandN: 0, o1: 0, o2: 0, o3: 0, lidR: 5, handle: 1, lock: ix('lock', 'gem eye'), aura: 0, corner: 0 }, o), r = CHESTBIG.bake(g), b = r.bbox, top = r.body.top;
    var lw = b.x1 - b.x0 + 1, lid = mk(lw, top - b.y0), body = mk(lw, b.y1 - top + 1);
    lid.getContext('2d').drawImage(r.cv, -b.x0, -b.y0); body.getContext('2d').drawImage(r.cv, -b.x0, -top);
    var eye = r.anchors.filter(function (a) { return a.name === 'eye' || a.name === 'lock'; })[0] || { x: r.FX, y: top + 4 };
    return { r: r, x0: b.x0 - r.FX, y0: b.y0 - r.FY, x1: b.x1 - r.FX, y1: b.y1 - r.FY, top: top - r.FY, lt: r.body.lt - r.FY, w: r.body.w, lid: lid, body: body, lw: lw,
      eye: { x: eye.x - r.FX, y: eye.y - r.FY }, ink: r.ink, white: { lid: whiten(lid), body: whiten(body) } };
  }
  var FX0 = 160, FY0 = 126;   // the chest's feet on screen (art px): centred, 70% down
  function geom(St, o) { o = o || {}; var sx = o.sx || 0, sy = o.sy || 0, fx = FX0 + (o.dx || 0), fy = FY0 + (o.dy || 0), bh = St.body.height, dw = St.lw + sx, dh = bh + sy;
    var bx = R(fx + St.x0 - sx / 2), by = fy + St.y1 + 1 - dh, lh = St.lid.height, dlh = Math.max(1, lh + R(sy * lh / bh));
    return { bx: bx, by: by, dw: dw, dh: dh, lh: dlh, fx: fx, fy: fy, cx: bx + R(dw / 2), lift: R(o.lift || 0), top: by - dlh,
      eye: { x: fx + St.eye.x, y: fy + St.eye.y + (by - (fy + St.top)) } }; }
  /* o: { dx, dy, sx, sy (whole art px), lift (the lid's front edge raised, art px), open (0 closed .. 1 = ~106 deg), white (1-frame impact silhouette), body (a dressed body canvas) } */
  function drawChest(St, o, g) { g = g || X; o = o || {}; var G = geom(St, o), ang = (o.open || 0) * 1.85, lift = G.lift, wh = !!o.white;
    var body = o.body ? (wh ? whiten(o.body) : o.body) : (wh ? St.white.body : St.body), lid = wh ? St.white.lid : St.lid;
    var D = Math.max(6, R((St.top - St.lt) * 1.05)), front = G.by - lift - R(D * Math.sin(Math.min(ang, PI / 2)));
    if (ang > 0.02) { var ih = ang > PI / 2 ? R(D * Math.sin(ang)) : G.by - lift - front, ix0 = G.bx + 3, iw = G.dw - 6, iy = G.by - lift - ih;
      var ic = o.inCol || '#000000', il = o.inCol ? 0.28 : 0; g.fillStyle = St.ink; g.fillRect(ix0 - 1, iy - 1, iw + 2, ih + 1); g.fillStyle = wh ? '#FFF8EC' : mix('#3a2214', ic, il); g.fillRect(ix0, iy, iw, ih);
      if (!wh) { g.fillStyle = mix('#54321c', ic, il * 1.2); for (var yy = iy + 3; yy < iy + ih - 1; yy += 5) g.fillRect(ix0 + 1, yy, iw - 2, 1); g.fillStyle = mix('#6a4226', ic, il); g.fillRect(ix0, iy, iw, 1); g.fillStyle = mix('#3a2214', ic, il * 1.6); g.fillRect(ix0, iy + ih - 3, iw, 3); } }
    g.drawImage(body, G.bx, G.by, G.dw, G.dh);
    var oh = R(G.lh * Math.max(0, Math.cos(ang)));
    if (oh > 0) g.drawImage(lid, 0, 0, lid.width, lid.height, G.bx, front - oh, G.dw, oh);
    if (o.smear && o.smear > 0 && !wh) { var sy0 = Math.min(front - oh, G.by - lift - G.lh), sh0 = Math.max(4, R(G.lh * o.smear)); g.fillStyle = rgba('#FFF2C8', 0.55); g.fillRect(G.bx + 2, sy0 - sh0, G.dw - 4, sh0); g.fillStyle = rgba('#FFF8E0', 0.8); g.fillRect(G.bx + 6, sy0 - R(sh0 * 0.6), G.dw - 12, R(sh0 * 0.5)); }
    G.front = front; G.inner = ang > 0.02; return G; }
  /* colour laid ONTO the chest only (a disc clipped to the chest's silhouette), additive */
  function tint(St, o, col, a, cx, cy, r, th) { if (a <= 0.004 || r < 1) return;
    XM.setTransform(1, 0, 0, 1, M, M); XM.clearRect(-M, -M, FW, FH); drawChest(St, o, XM); XM.setTransform(1, 0, 0, 1, 0, 0);
    XD.setTransform(1, 0, 0, 1, M, M); XD.clearRect(-M, -M, FW, FH); disc(cx, cy, r, rgba(col, a), XD); if (th && r > th) { XD.globalCompositeOperation = 'destination-out'; disc(cx, cy, r - th, '#000', XD); XD.globalCompositeOperation = 'source-over'; } XD.setTransform(1, 0, 0, 1, 0, 0);
    XM.globalCompositeOperation = 'source-in'; XM.drawImage(DSC, 0, 0); XM.globalCompositeOperation = 'source-over';
    add(function () { X.drawImage(TMP, -M, -M); }); }
  /* growth "pop" after a swap to the bigger chest: squash on the impact, stretch, overshoot, settle (whole art px) */
  function pop(since, k) { k = k || 1; if (since < 0 || since >= 166) return { sx: 0, sy: 0 }; var f = [[5, -4], [-3, 4], [2, -2], [-1, 1], [0, 0]][Math.floor(since / 33.4)]; return { sx: R(f[0] * k), sy: R(f[1] * k) }; }
  function shadow(St, G, k) { var hw = R(St.w / 2 + 6); rect(G.fx - hw, FY0 - 1, 2 * hw, 3, 'rgba(10,6,14,' + (0.32 * (k || 1)).toFixed(3) + ')'); rect(G.fx - hw + 4, FY0 + 2, 2 * hw - 8, 1, 'rgba(10,6,14,' + (0.22 * (k || 1)).toFixed(3) + ')'); }

  /* ---------------- the rarity light: pool behind, seam leak, eye glow, the FLOOD (the new colour spreading from the cause), motes ---------------- */
  function backGlow(G, col, k, ta) { var br = 1 + 0.06 * Math.sin(ta / 260); pool(G.cx, G.by - 10, (56 + 34 * k) * br, col, 0.45 * k); }
  function seamLight(G, col, k, ta) { if (k <= 0) return; var y = G.by - 1 - G.lift, x0 = G.bx + 3, w = G.dw - 6, hot = mix(col, '#ffffff', 0.55);
    pool(G.cx, y, 22 + 26 * k, col, 0.3 * k, 0.4);
    add(function () { X.fillStyle = rgba(hot, clamp(0.45 + 0.55 * k, 0, 1)); X.fillRect(x0, y, w, 1 + Math.max(0, G.lift)); });
    for (var i = 0; i < 6; i++) { var side = i % 2 ? 1 : -1, j = i >> 1, fl = 0.65 + 0.35 * Math.sin(ta / (70 + i * 13) + i * 2.1), xx = G.cx + side * (10 + j * 15);
      beam(xx, y, -PI / 2 + side * (0.45 + 0.2 * j), (8 + 18 * k) * fl, 2, 4 + 4 * k, col, 0.2 * k); } }
  function eyeGlow(G, col, k, ta) { pool(G.eye.x, G.eye.y, (9 + 7 * k) * (1 + 0.08 * Math.sin(ta / 180)), col, 0.45 + 0.25 * k); }
  function motes(ta, col, k, St, n) { if (k <= 0) return; add(function () { for (var i = 0; i < (n || 14); i++) { var per = 1500 + hash(i, 3) * 900, ph = ((ta + hash(i, 4) * per) % per) / per,
      x = FX0 + (hash(i, 5) - 0.5) * (St.lw + 36) + R(Math.sin(ta / 400 + i) * 2), y = FY0 - 4 - ph * 92 - hash(i, 6) * 10, s = ph < 0.6 ? 2 : 1;
      X.fillStyle = rgba(mix(col, '#ffffff', 0.45), k * (1 - ph)); X.fillRect(R(x), R(y), s, s); } }); }
  function column(G, St, oc, ta) { if (oc <= 0) return; var fl = 0.85 + 0.15 * Math.sin(ta / 70), y = G.by + 1;
    beam(G.cx, y, -PI / 2, 150, St.w - 10, St.w + 46 * oc, RC[2], 0.2 * oc * fl); beam(G.cx, y, -PI / 2, 150, St.w * 0.45, St.w * 0.75, '#FFF2B0', 0.22 * oc * fl);
    add(function () { X.fillStyle = rgba('#FFF2B0', 0.8 * oc); X.fillRect(G.bx + 4, y - 1, G.dw - 8, 2); }); }
  /* T = tier state at ta: { k (chest/colour index now), prev, u (flood 0..1), since (ms since the swap) } from swaps [{ a, to, fl, ox, oy }] */
  function tierAt(swaps, ta) { var T = { k: 0, prev: 0, u: 1, since: 1e9, sw: null }; swaps.forEach(function (s) { if (ta >= s.a) { T.k = s.to; T.prev = s.to - 1; T.sw = s; T.since = ta - s.a; T.u = span(ta, s.a + 33, s.a + 33 + s.fl); } }); return T; }
  /* the standard light layer: before the chest (behind) and after it (on it) */
  function lightBehind(T, G, ta, k) { var col = RC[T.k]; if (T.u < 1) { var u = T.u, ox = T.sw.ox !== undefined ? T.sw.ox : G.cx, oy = T.sw.oy !== undefined ? T.sw.oy : G.by + 8;
      backGlow(G, RC[T.prev], k * (1 - u), ta); backGlow(G, col, k * eio(u), ta);   // old light gives way, the new settles: continuous at both ends
      pool(ox, oy, lerp(10, 130, eio(u)), col, 0.5 * eo(u / 0.25) * (1 - eio(u))); } else backGlow(G, col, k, ta); }
  function lightOn(T, St, o, G, ta, k, noSeam) { var col = RC[T.k];
    if (T.u < 1) { var ox = T.sw.ox !== undefined ? T.sw.ox : G.cx, oy = T.sw.oy !== undefined ? T.sw.oy : G.by + 8, u = T.u;
      var rr = lerp(6, 120, eo(u)); tint(St, o, col, 0.2 * (1 - eio(u)), ox, oy, rr); tint(St, o, mix(col, '#ffffff', 0.3), 0.16 * (1 - eio(u)), ox, oy, rr * 0.55);
      if (!noSeam) { seamLight(G, RC[T.prev], k * (1 - eio(u)), ta); seamLight(G, col, k * eio(u), ta); } }
    else if (!noSeam) seamLight(G, col, k, ta);
    eyeGlow(G, col, T.u < 1 ? lerp(1.2, k, eio(T.u)) : k, ta); }
  /* the three rarity words, below the chest on the deck: RARE at the start, then EPIC and LEGENDARY after each flood */
  var WORD_Y = 152;
  function words(ta, w1, w2, out0) { word(RN[0], RC[0], ta, 120, out0 || 1250, WORD_Y); word(RN[1], RC[1], ta, w1, w1 + 1450, WORD_Y); word(RN[2], RC[2], ta, w2, 1e9, WORD_Y); }

  /* ---------------- the film clock: hit-stops (freezes) map wall time to animation time; shakes run on wall time ---------------- */
  var F = null;   // { len (anim ms), freezes [[a, d]], shakes [{ a, amp, dur, dx, dy }], beats [[name, a]], draw(ta, w), cam(ta) }
  function w2a(w) { var acc = 0; for (var i = 0; i < F.freezes.length; i++) { var f = F.freezes[i], fw = f[0] + acc; if (w < fw) break; if (w < fw + f[1]) return f[0]; acc += f[1]; } return w - acc; }
  function a2w(a) { var acc = 0; for (var i = 0; i < F.freezes.length; i++) { if (F.freezes[i][0] < a) acc += F.freezes[i][1]; else break; } return a + acc; }
  function shakeAt(w) { var x = 0, y = 0; F.shakes.forEach(function (s, i) { var t0 = a2w(s.a), age = w - t0; if (age < 0 || age > s.dur) return; var k = Math.pow(1 - age / s.dur, 2) * s.amp;
      x += (s.dx === undefined ? 1 : Math.max(0.8, s.dx)) * k * Math.sin(age / 33.3 * PI * 0.5 + i); y += (s.dy === undefined ? 0.25 : Math.min(0.35, s.dy)) * k * Math.cos(age / 41 * PI * 0.5 + i * 1.7); }); return [R(x), R(y)]; }
  function wallLen() { return F.len + F.freezes.reduce(function (s, f) { return s + f[1]; }, 0); }

  var CUR = 0;
  function render(real) { CUR = real; var w = real / SPEED, ta = w2a(w);
    X.setTransform(1, 0, 0, 1, M, M); X.clearRect(-M, -M, FW, FH); XT.clearRect(0, 0, AW, AH);
    F.draw(ta, w);
    X.setTransform(1, 0, 0, 1, 0, 0);
    var sh = shakeAt(w), cm = F.cam ? F.cam(ta) : [0, 0], ox = clamp(sh[0] + cm[0], -M, M), oy = clamp(sh[1] + cm[1], -M, M);
    S.fillStyle = '#000'; S.fillRect(0, 0, 1280, 720); S.drawImage(ART, M + ox, M + oy, AW, AH, 0, 0, 1280, 720); S.drawImage(TXT, 0, 0, AW, AH, 0, 0, 1280, 720); }

  function backdrop(dark, tintCol) { X.drawImage(BACK, -M, -M); X.drawImage(FRONT, -M, -M); if (dark > 0) rect(-M, -M, FW, FH, rgba(tintCol || '#0A0820', dark)); }

  /* =====================================================================================================
     1. THUNDERSTRUCK (his 157): storm gathers; strikes slow then faster (900, 700, 500, 350 ms); each strike = anticipation (the cloud charges,
        leaders rise, the chest trembles) -> a 1-frame fat bolt -> hit-stop 80 ms -> squash, a crack opens with the NEW colour inside -> shudder.
        Second upgrade: faster strikes, the chest hops higher each time, a long wind-up (it levitates), the MEGA bolt, planks burst off: a LIGHTNING chest.
     ===================================================================================================== */
  function V1() {
    var ST = [bakeStage({ w: 20, h: 15, auraCol: ix('col', 'RARE') }), bakeStage({ w: 24, h: 17, corner: ix('corner', 'caps'), auraCol: ix('col', 'EPIC') }),
      bakeStage({ w: 28, h: 19, mat: ix('mat', 'iron'), lidMat: ix('mat', 'iron'), bandN: 3, band: ix('band', 'gold trim'), bandMat: ix('mat', 'gold'), corner: ix('corner', 'caps'), auraCol: ix('col', 'LEGENDARY') })];
    var S1 = [1100, 2000, 2700], S2 = [4800, 5300, 5650, 5950], MEGA = 6450, W1 = 3300, W2 = 7150;
    var STR = S1.concat(S2);
    var swaps = [{ a: S1[2] + 33, to: 1, fl: 480 }, { a: MEGA + 66, to: 2, fl: 560 }];
    var fr = [], sh = [];
    STR.forEach(function (s, i) { fr.push([s + 66, i < 3 ? 80 : 90]); sh.push({ a: s + 33, amp: i < 3 ? 2 + i * 0.6 : 3 + (i - 3) * 0.7, dur: 300, dx: 0.6, dy: 1 }); });
    fr.push([MEGA + 100, 120]); sh.push({ a: MEGA + 66, amp: 6, dur: 650, dx: 0.8, dy: 1 });
    /* the cracks (feet-relative, on the body front) for each strike of each upgrade */
    function crackPts(St, seed, n) { var pts = [], x = (hash(seed, 1) - 0.5) * St.w * 0.6, y = St.top + 1; pts.push([x, y]);
      for (var i = 0; i < n; i++) { x += (hash(seed, i + 2) - 0.5) * 12; y += 5 + hash(seed, i + 9) * 5; if (y > -3) y = -3; pts.push([x, y]); } return pts; }
    var puffs = []; for (var i = 0; i < 18; i++) puffs.push([-30 + i * 22 + hash(i, 1) * 10, 4 + hash(i, 2) * 16, 16 + hash(i, 3) * 12]);
    function cloudY(ta) { return lerp(-64, 0, eo(span(ta, 150, 750))) + lerp(0, 9, eo(span(ta, 4300, 4700))) - lerp(0, 80, ei(span(ta, MEGA + 500, MEGA + 2200))); }
    function clouds(ta, charge, cx) { var y0 = cloudY(ta), cols = ['#0c0e18', '#161b2a', '#232b40', '#34405c'];
      [[0, 0, 1.05, 0], [0, 3, 1, 1], [-3, -3, 0.62, 2], [-5, -5, 0.32, 3]].forEach(function (L) { puffs.forEach(function (p) { disc(p[0] + L[0], y0 + p[1] + L[1], p[2] * L[2], cols[L[3]], X, 0.62); }); });
      if (charge > 0) { pool(cx, y0 + 20, 20 + 46 * charge, '#B8C6FF', 0.5 * charge, 0.55); add(function () { puffs.forEach(function (p) { if (Math.abs(p[0] - cx) < 40) disc(p[0], y0 + p[1] + 3, p[2] * 0.7, rgba('#9aa8e8', 0.4 * charge), X, 0.6); }); }); } }
    function boltPts(x0, y0, x1, y1, seed, n, amp) { var P = [[x0, y0]]; for (var i = 1; i < n; i++) { var u = i / n; P.push([lerp(x0, x1, u) + (hash(seed, i) - 0.5) * amp * (1 - Math.abs(u - 0.5)), lerp(y0, y1, u)]); } P.push([x1, y1]); return P; }
    function bolt(P, w, a) { add(function () { path(P, w + 6, rgba('#7f8cff', 0.35 * a)); }); path(P, w, '#c8d6ff'); path(P, Math.max(2, w - 2), '#ffffff'); }
    /* the planks that burst off the EPIC chest at the MEGA strike: pieces cut from its own bake */
    var PL = null;
    function planks() { if (PL) return PL; PL = []; var St = ST[1], G = geom(St, {}), rows = 7;
      function cut(src, sx, sy, w, h) { var c = mk(w, h); c.getContext('2d').drawImage(src, -sx, -sy); return c; }
      var bh = St.body.height, ph = Math.ceil(bh / rows);
      for (var r = 0; r < rows; r++) { var x = 0, j = 0; while (x < St.lw) { var w = Math.min(St.lw - x, 14 + R(hash(r, j) * 16)); PL.push({ c: cut(St.body, x, r * ph, w, Math.min(ph, bh - r * ph)), x: G.bx + x, y: G.by + r * ph, w: w, s: r * 7 + j }); x += w; j++; } }
      var lh = St.lid.height, lx = 0, k = 0; while (lx < St.lw) { var w2 = Math.min(St.lw - lx, 18 + R(hash(k, 77) * 14)); PL.push({ c: cut(St.lid, lx, 0, w2, lh), x: G.bx + lx, y: G.by - lh, w: w2, s: 200 + k, lid: 1 }); lx += w2; k++; }
      PL.forEach(function (p) { var cx = p.x + p.w / 2 - FX0; p.vx = cx * (2.2 + 2.4 * hash(p.s, 5)) + (hash(p.s, 6) - 0.5) * 50; p.vy = -(p.lid ? 190 : 70) - 150 * hash(p.s, 7); p.spin = 6 + 10 * hash(p.s, 8); p.floor = FY0 + 4 + R(hash(p.s, 9) * 46); });
      return PL; }
    function drawPlanks(ta) { var age = (ta - MEGA - 66) / 1000; if (age < 0) return; planks().forEach(function (p) {
      var q = at({ x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: 520 }, age), landed = false; if (q[1] > p.floor && age > 0.15) { landed = true; var tl = (-p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * 520 * (p.floor - p.y)))) / 520; q = at({ x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: 520 }, tl); q[1] = p.floor; }
      var ang = landed ? PI / 2 : age * p.spin, wf = Math.max(0.25, Math.abs(Math.cos(ang))), hf = landed ? 0.5 : Math.max(0.3, Math.abs(Math.cos(ang * 0.7)));
      var dw = Math.max(2, R(p.c.width * wf)), dh = Math.max(2, R(p.c.height * hf));
      X.drawImage(p.c, R(q[0] + (p.c.width - dw) / 2), R(q[1] + (p.c.height - dh) / 2), dw, dh); }); }
    function arcs(ta, G, St, k) { var f = Math.floor(ta / 66); for (var i = 0; i < 4; i++) { if (hash(f, i + 40) > 0.75 * k + 0.2) continue; var side = hash(f, i) < 0.5 ? -1 : 1,
        x = G.cx + side * (St.w / 2 - 2), y = G.by + 6 + hash(f, i + 3) * (G.dh - 12), P = [[x, y]];
        for (var j = 1; j < 5; j++) P.push([x + side * (2 + j * 3) + (hash(f, i * 9 + j) - 0.5) * 4, y + (hash(f, i * 7 + j) - 0.5) * 10]); path(P, 2, '#FFD23C'); path(P, 1, '#FFF6C8'); }
      if (hash(f, 99) < 0.6 * k) { var P2 = [[G.cx - 14, G.top + 3]]; for (var m = 1; m < 6; m++) P2.push([G.cx - 14 + m * 5.6, G.top + 3 - 3 - (hash(f, m + 60) * 6)]); P2.push([G.cx + 14, G.top + 3]); path(P2, 2, '#FFD23C'); path(P2, 1, '#FFF6C8'); } }
    function draw(ta) {
      var T = tierAt(swaps, ta), St = ST[T.k];
      var next = STR.concat([MEGA]).filter(function (s) { return s >= ta - 33; })[0], toNext = next !== undefined ? next - ta : 1e9;
      var wind = span(ta, MEGA - 500, MEGA), dark = 0.36 * eo(span(ta, 150, 750)) + 0.14 * eo(span(ta, 4300, 4700)) + 0.14 * wind - 0.3 * eo(span(ta, MEGA + 900, MEGA + 2200));
      backdrop(Math.max(0, dark), '#0A0820');
      var bi = STR.indexOf(next), cx = next === MEGA ? FX0 : FX0 + (hash(bi, 31) - 0.5) * 50;
      var charge = toNext < 260 ? 1 - toNext / 260 : 0; if (next === MEGA) charge = Math.max(charge, eo(wind));
      if (ta < MEGA + 2200) clouds(ta, charge * 0.9, cx);
      /* chest motion */
      var o = { dx: 0, dy: 0, sx: 0, sy: 0 };
      STR.forEach(function (s, i) { var d = ta - s; if (d >= -100 && d < 0) o.dx += (Math.floor(-d / 33) % 2 ? 1 : -1);    // tremble before the strike
        if (d >= 33 && d < 66) { o.sx += 4; o.sy -= 3; } else if (d >= 66 && d < 100) { o.sx -= 2; o.sy += 2; } else if (d >= 100 && d < 133) { o.sx += 1; o.sy -= 1; }
        if (i >= 3 && d >= 66 && d < 380) o.dy -= R((2 + (i - 3) * 1.4) * Math.sin(PI * (d - 66) / 314));   // U2: it hops, higher each strike
      });
      if (ta >= MEGA - 500 && ta < MEGA + 66) { o.dy -= R(7 * eo(wind)); o.dx += (Math.floor(ta / 50) % 2 ? 1 : -1); }   // the wind-up: it levitates and trembles
      var pp = pop(T.since, T.k === 2 ? 1.4 : 1); o.sx += pp.sx; o.sy += pp.sy;
      var G = geom(St, o);
      lightBehind(T, G, ta, T.k === 0 ? 0.35 : 0.6 + 0.3 * T.k);
      shadow(St, G, 1 - Math.min(0.6, -o.dy / 12));
      var white = STR.some(function (s) { return ta - s >= 33 && ta - s < 66; }) || (ta - MEGA >= 66 && ta - MEGA < 100);
      if (T.k === 2 && T.since < 200) { var u0 = T.since / 200; pool(G.cx, G.by, 40 + 80 * eo(u0), '#FFF2B0', 0.5 * (1 - u0)); }
      o.white = white; drawChest(St, o);
      /* cracks with the NEW colour leaking (U1: purple through the RARE chest; U2: gold through the EPIC chest) */
      var up = T.k === 0 ? 1 : 2, list = T.k === 0 ? S1 : T.k === 1 ? S2.concat([MEGA]) : [];
      var hits = list.filter(function (s) { return ta >= s + 33; }).length;
      if (hits > 0 && T.k < 2) { var ncol = RC[up], hot = mix(ncol, '#ffffff', 0.45), off = G.bx - (FX0 + St.x0);
        for (var c = 0; c < hits; c++) { var len = Math.min(5, 2 + hits - c), P = crackPts(St, c + T.k * 10, len).map(function (p) { return [G.fx + p[0] + off * 0, G.fy + p[1] + (G.by - (G.fy + St.top))]; });
          path(P, 4, St.ink); path(P, 2, hot); pool(P[1][0], P[1][1], 10 + hits * 4, ncol, 0.25 + 0.08 * hits); }
        var ag = ta - list[hits - 1] - 33; if (ag < 400) { var P0 = crackPts(St, hits - 1 + T.k * 10, 3), hp = [G.fx + P0[1][0], G.fy + P0[1][1]]; sparks(ta, list[hits - 1] + 33, 10, hp[0], hp[1], ncol, 90, 380, 7 + hits, 2.4); } }
      lightOn(T, St, o, G, ta, T.k === 0 ? 0.35 : 0.55 + 0.35 * T.k, false);
      if (T.k === 2) { arcs(ta, G, St, 1); motes(ta, RC[2], 0.9, St, 16); } else motes(ta, RC[T.k], T.k ? 0.5 : 0.4, St, 8);
      drawPlanks(ta);
      /* leaders rising before each strike, the bolt (1 frame; the MEGA 2), the impact star */
      STR.concat([MEGA]).forEach(function (s, i) { var d = ta - s, mega = s === MEGA, bx = mega ? FX0 : FX0 + (hash(i, 31) - 0.5) * 50, hitY = G.top + 2, hitX = G.cx + (mega ? 0 : R((hash(i, 32) - 0.5) * 30));
        if (d >= -150 && d < 0) { for (var l = 0; l < (mega ? 6 : 3); l++) { var u = (d + 150) / 150, lx = hitX + (hash(i, l + 50) - 0.5) * 30, ly = hitY - u * (8 + 10 * hash(i, l + 60)); rect(lx, ly, 2, 3, '#c8d6ff'); } }
        if (d >= 0 && d < (mega ? 66 : 33)) { var P = boltPts(bx, cloudY(ta) + 14, hitX, hitY, i * 13 + (d >= 33 ? 5 : 0), mega ? 9 : 7, mega ? 26 : 20); bolt(P, mega ? 7 : (i < 3 ? 4 : 5), 1);
          if (!mega || d < 33) { var bi2 = R(P.length / 2), Bp = [P[bi2], [P[bi2][0] + (hash(i, 70) < 0.5 ? -1 : 1) * 16, P[bi2][1] + 14], [P[bi2][0] + (hash(i, 71) < 0.5 ? -1 : 1) * 22, P[bi2][1] + 30]]; bolt(Bp, 2, 0.8); } }
        if (d >= 33 && d < 133) { var u2 = (d - 33) / 100; star(hitX, hitY, (mega ? 22 : 12) * (1 - 0.4 * u2), 6, d < 66 ? '#ffffff' : rgba('#dfe8ff', 1 - u2), d / 300); }
        if (d >= 33 && d < 700) { var u3 = (d - 33) / 667; for (var sm = 0; sm < 4; sm++) disc(hitX + (sm - 1.5) * 6, hitY - 4 - u3 * 26 - sm * 2, 3 + u3 * 5, rgba('#2a2a3a', 0.5 * (1 - u3))); }
        if (d >= 33) sparks(ta, s + 33, mega ? 26 : 12, hitX, hitY, '#dfe8ff', mega ? 170 : 110, mega ? 700 : 420, i * 5 + 1); });
      if (ta >= MEGA - 500 && ta < MEGA) { var u4 = span(ta, MEGA - 500, MEGA); for (var q = 0; q < 10; q++) { var ph = ((ta / 220) + hash(q, 81)) % 1; rect(G.cx + (hash(q, 82) - 0.5) * St.w, G.top - ph * 60 * u4, 2, 2, mix('#c8d6ff', '#FFD23C', u4)); } }
      if (ta >= MEGA + 66) dust(ta, MEGA + 66, G.cx, FY0, 10, 9, 1.6);
      words(ta, W1, W2);
    }
    return { len: W2 + 2150, freezes: fr, shakes: sh, draw: draw, beats: [['RARE word', 120], ['storm gathers', 150], ['strike 1', S1[0]], ['strike 2', S1[1]], ['strike 3 + crack bursts', S1[2]], ['EPIC flood', S1[2] + 66], ['EPIC word', W1],
      ['strike 4', S2[0]], ['strike 5', S2[1]], ['strike 6', S2[2]], ['strike 7', S2[3]], ['wind-up (levitates)', MEGA - 500], ['MEGA bolt', MEGA], ['planks burst, LEGENDARY flood', MEGA + 66], ['LEGENDARY word', W2]] };
  }

  /* =====================================================================================================
     2. THE BANDS BURST: the chest strains from inside: it bulges, rivets pop one by one, the lid lifts and slams back twice (a glimpse of the NEW colour),
        then an iron band SNAPS (smear) and the halves spin away; the new colour pours out of the line. Second: harder, five rivets, two bands at once, the lid BLOWS open.
     ===================================================================================================== */
  function V2() {
    var ST = [bakeStage({ w: 20, h: 15, auraCol: ix('col', 'RARE') }), bakeStage({ w: 24, h: 17, corner: ix('corner', 'caps'), auraCol: ix('col', 'EPIC') }),
      bakeStage({ w: 28, h: 19, bandN: 2, band: ix('band', 'gold trim'), bandMat: ix('mat', 'gold'), corner: ix('corner', 'caps'), auraCol: ix('col', 'LEGENDARY') })];
    var IRON = { k: '#16171d', d: '#2c2f38', m: '#474c57', l: '#6e7480', h: '#b4bac2' };
    var HF = [0.2, 0.5, 0.8], RIV = [0.08, 0.3, 0.5, 0.7, 0.92];
    var P1 = [1000, 1300, 1550], L1 = [[1750, 1850, 2000, 2066, 2133, 4], [2300, 2400, 2550, 2600, 2633, 7]], SN1 = 2900, W1 = 3450;
    var P2 = [5000, 5200, 5380, 5540, 5680], L2 = [[5750, 5850, 6000, 6100, 6150, 8], [6250, 6350, 6550, 6620, 6650, 12]], SN2 = 7050, W2 = 7650;
    var swaps = [{ a: SN1, to: 1, fl: 450 }, { a: SN2, to: 2, fl: 520 }];
    var fr = [[L1[0][4], 60], [L1[1][4], 70], [SN1 + 33, 90], [L2[0][4], 80], [L2[1][4], 80], [SN2 + 33, 120]];
    var sh = [{ a: L1[0][4], amp: 2, dur: 260 }, { a: L1[1][4], amp: 3, dur: 300 }, { a: SN1 + 33, amp: 3, dur: 380, dx: 1, dy: 0.4 }, { a: L2[0][4], amp: 3, dur: 300 }, { a: L2[1][4], amp: 4, dur: 340 }, { a: SN2 + 33, amp: 4, dur: 600 }];
    P1.concat(P2).forEach(function (p) { sh.push({ a: p, amp: 1, dur: 120, dx: 1, dy: 0.2 }); });
    /* which hoop each rivet pop belongs to: U1 = the middle hoop (1); U2 = top (0) and bottom (2) */
    var POPS = P1.map(function (p, i) { return { a: p, h: 1, r: [0, 4, 2][i] }; }).concat(P2.map(function (p, i) { return { a: p, h: i % 2 ? 2 : 0, r: [0, 4, 1, 3, 2][i] }; }));
    function hoops(St) { var bh = St.body.height, hx0 = R((St.lw - St.w) / 2) - 1; return HF.map(function (f) { return { y: R(bh * f) - 2, x0: hx0, w: St.w + 2 }; }); }
    var DB = {};
    function hoopCv(Hp, popped, hi) { var c = mk(Hp.w, 6), g = c.getContext('2d'); [IRON.k, IRON.h, IRON.l, IRON.m, IRON.d, IRON.k].forEach(function (col, j) { g.fillStyle = col; g.fillRect(0, j, Hp.w, 1); });
      g.fillStyle = IRON.k; g.fillRect(0, 0, 1, 6); g.fillRect(Hp.w - 1, 0, 1, 6);
      RIV.forEach(function (f, r) { if (popped && popped[r]) { g.fillStyle = IRON.k; g.fillRect(R(f * (Hp.w - 3)), 2, 2, 2); return; } var x = R(f * (Hp.w - 3)); g.fillStyle = IRON.h; g.fillRect(x, 1, 2, 2); g.fillStyle = '#e8ecf0'; g.fillRect(x, 1, 1, 1); g.fillStyle = IRON.k; g.fillRect(x + 1, 3, 2, 1); });
      return c; }
    function dressed(St, k, on, popped) { var key = k + '|' + on.join('') + '|' + popped.map(function (p) { return p.join(''); }).join('/'); if (DB[key]) return DB[key];
      var c = mk(St.lw, St.body.height), g = c.getContext('2d'); g.drawImage(St.body, 0, 0); hoops(St).forEach(function (Hp, i) { if (on[i]) g.drawImage(hoopCv(Hp, popped[i]), Hp.x0, Hp.y); });
      return (DB[key] = c); }
    function state(ta, k) { var on = [1, 1, 1], popped = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
      if (k >= 1) on[1] = 0; if (k >= 2) { on[0] = 0; on[2] = 0; }
      POPS.forEach(function (p) { if (ta >= p.a) popped[p.h][p.r] = 1; }); return { on: on, popped: popped }; }
    function liftAt(L, ta) { var a = L[0], b = L[1], c = L[2], d = L[3], e = L[4], top = L[5];
      if (ta < b || ta >= e + 120) return { lift: 0, ant: ta >= a && ta < b ? 1 : 0 };
      if (ta < c) return { lift: R(top * eo(span(ta, b, c))) }; if (ta < d) return { lift: top }; if (ta < e) return { lift: R(top * (1 - ei(span(ta, d, e)))) };
      return { lift: ta < e + 66 ? 0 : (ta < e + 100 ? 1 : 0), land: 1 }; }
    function blowOpen(ta) { var d = ta - SN2 - 33; if (d < 0) return 0; if (d < 166) return 1.12 * eo(d / 166); if (d < 330) return lerp(1.12, 0.9, eio((d - 166) / 164)); if (d < 500) return lerp(0.9, 1, eio((d - 330) / 170)); return 1; }
    function halves(ta, sn, St, G, hIdx, col) { var d = ta - sn; if (d < 0 || d > 1400) return; var Hp = hoops(St)[hIdx], cv = hoopCv(Hp, [1, 1, 1, 1, 1]), half = R(Hp.w / 2), y0 = G.by + R(Hp.y * G.dh / St.body.height);
      [-1, 1].forEach(function (side) { var age = Math.max(0, d - 33) / 1000, x0 = G.bx + Hp.x0 + (side > 0 ? half : 0), q = at({ x: x0, y: y0, vx: side * (150 + hIdx * 20), vy: -120 - hIdx * 25, g: 620 }, age), floor = FY0 + 18 + hIdx * 10 + (side > 0 ? 6 : 0);
        var landed = q[1] > floor; if (landed) q[1] = floor; var ang = landed ? 0.2 : age * 13 * side, wf = Math.max(0.2, Math.abs(Math.cos(ang))), dw = Math.max(2, R(half * wf)), hh = landed ? 4 : Math.max(2, R(6 * (0.5 + 0.5 * Math.abs(Math.sin(ang)) + 0.3)));
        if (d < 66) { var sx0 = side < 0 ? q[0] : x0, sw = Math.abs(q[0] - x0) + half; rect(side < 0 ? q[0] : x0, y0 - 1, sw, 8, rgba(mix(IRON.h, col, 0.4), 0.8)); rect(side < 0 ? q[0] : x0, y0 + 1, sw, 3, mix('#ffffff', col, 0.3)); }   // the smear
        X.drawImage(cv, side < 0 ? 0 : half, 0, half, 6, R(q[0] + (half - dw) / 2), R(q[1]), dw, hh); }); }
    function draw(ta) {
      var T = tierAt(swaps, ta), St = ST[T.k], st = state(ta, T.k);
      backdrop(0.18 + 0.12 * eo(span(ta, 4500, 5300)) - 0.15 * eo(span(ta, SN2, SN2 + 1500)), '#0A0820');
      /* strain: the chest bulges (squash/stretch on the grid), faster and bigger in the second upgrade */
      var o = { dx: 0, dy: 0, sx: 0, sy: 0 }, strain = 0;
      if (ta >= 400 && ta < SN1) { var per = lerp(520, 300, span(ta, 400, SN1)), ph = Math.floor((ta - 400) / (per / 2)) % 2; strain = span(ta, 400, SN1); o.sx += ph ? 1 : -1; o.sy += ph ? -1 : 1; }
      if (ta >= 4500 && ta < SN2) { var per2 = lerp(320, 180, span(ta, 4500, SN2)), ph2 = Math.floor((ta - 4500) / (per2 / 2)) % 2, amp = ta > SN2 - 400 ? 2 : 1; strain = span(ta, 4500, SN2); o.sx += ph2 ? amp : -amp; o.sy += ph2 ? -amp : amp;
        if (ta > SN2 - 400) { o.sx += R(2 * span(ta, SN2 - 400, SN2)); o.sy += R(2 * span(ta, SN2 - 400, SN2)); } }
      POPS.forEach(function (p) { var d = ta - p.a; if (d >= 0 && d < 66) o.dy += 1; });
      var lifts = (T.k === 0 ? L1 : L2).map(function (L) { return liftAt(L, ta); }), lift = 0, ant = 0, land = 0; lifts.forEach(function (l) { lift = Math.max(lift, l.lift || 0); ant |= l.ant; land |= l.land; });
      if (ant) { o.sy -= 1; o.sx += 1; } if (land) { o.sx += 2; o.sy -= 2; }
      [SN1, SN2].forEach(function (sn) { var d = ta - sn; if (d >= -150 && d < 0) { o.sy += 1; o.sx -= 1; } });
      var pp = pop(T.since, T.k === 2 ? 1.4 : 1); o.sx += pp.sx; o.sy += pp.sy; o.lift = lift;
      if (T.k === 2) { o.open = blowOpen(ta); var dO = ta - SN2 - 33; if (dO >= 1 && dO < 34) o.smear = 0.7; }
      o.body = dressed(St, T.k, st.on, st.popped);
      var G = geom(St, o), nk = Math.min(2, T.k + (T.u >= 1 && T.k < 2 && ((T.k === 0 && ta > 1700) || (T.k === 1 && ta > 5700)) ? 1 : 0));
      lightBehind(T, G, ta, 0.35 + 0.25 * T.k + 0.25 * strain);
      shadow(St, G, 1); if (T.k === 2) o.inCol = RC[2];
      o.white = (ta - SN1 >= 0 && ta - SN1 < 33) || (ta - SN2 >= 0 && ta - SN2 < 33);
      drawChest(St, o);
      /* the glimpse: the lid's gap shows the NEXT colour, before the band breaks */
      if (lift > 0) { var gc = RC[Math.min(2, T.k + 1)], hot = mix(gc, '#ffffff', 0.5); rect(G.bx + 3, G.by - lift, G.dw - 6, lift, hot); pool(G.cx, G.by - lift / 2, 30 + lift * 5, gc, 0.5);
        for (var b = 0; b < 4; b++) { var side = b % 2 ? 1 : -1; beam(G.cx + side * (12 + (b >> 1) * 18), G.by - lift / 2, side > 0 ? -0.15 - 0.2 * (b >> 1) : PI + 0.15 + 0.2 * (b >> 1), 30 + lift * 5, lift, lift * 3, gc, 0.3); } }
      /* the band about to snap: it bows and glows hot in the middle */
      [[SN1, [1]], [SN2, [0, 2]]].forEach(function (S) { var d = ta - S[0]; if (d < -150 || d >= 0) return; var Hs = hoops(ST[S[0] === SN1 ? 0 : 1]);
        S[1].forEach(function (hI) { var Hp = Hs[hI], y = G.by + R(Hp.y * G.dh / St.body.height), u = (d + 150) / 150; rect(G.cx - 6 - 6 * u, y + 1, 12 + 12 * u, 4, mix('#ff9a3a', '#ffffff', u)); rect(G.cx - 3, y + 6, 6, 1 + R(u), IRON.k); }); });
      /* rivets: a hot glow just before, then the rivet flies in an arc with a spark burst */
      POPS.forEach(function (p, i) { var d = ta - p.a, Sx = ST[p.a < 4000 ? 0 : 1], Hp = hoops(Sx)[p.h], rx = G.bx + Hp.x0 + R(RIV[p.r] * (Hp.w - 3)), ry = G.by + R(Hp.y * G.dh / Sx.body.height) + 1;
        if (d >= -100 && d < 0) { rect(rx - 1, ry - 1, 4, 4, mix('#ff9a3a', '#ffffff', (d + 100) / 100)); }
        if (d >= 0 && d < 900) { var q = at({ x: rx, y: ry, vx: (RIV[p.r] - 0.5) * 220 + (hash(i, 3) - 0.5) * 60, vy: -150 - 60 * hash(i, 4), g: 600 }, d / 1000); if (q[1] < FY0 + 20) { rect(q[0], q[1], 2, 2, IRON.h); rect(q[0] + 1, q[1] + 1, 1, 1, IRON.k); }
          if (d < 140) { var ar = 4 + d / 20; fillPoly([[rx - ar, ry - 1], [rx, ry - ar], [rx + ar, ry - 1], [rx + 1, ry - 3]], rgba('#ffe0a0', 1 - d / 140)); }
          sparks(ta, p.a, 7, rx + 1, ry, '#ffd080', 100, 320, 20 + i); } });
      lightOn(T, St, o, G, ta, 0.35 + 0.3 * T.k + 0.35 * strain, !!o.open);
      if (T.k === 2) column(G, St, Math.min(1, o.open || 0), ta);
      /* the snapped band's line pours the new colour; halves spin away */
      if (T.k >= 1) { var Hs1 = hoops(ST[1]), lc = RC[T.k]; [[1, SN1, 1], [0, SN2, 2], [2, SN2, 2]].forEach(function (Lb) { if (T.k < Lb[2]) return; var Hp = Hs1[Lb[0]], y = G.by + R(Hp.y * G.dh / St.body.height) + 2, a = ta - Lb[1];
          if (T.k === Lb[2]) { var u = clamp(a / 400, 0, 1); rect(G.cx - R(St.w / 2 * eo(u)), y, R(St.w * eo(u)), 2, mix(lc, '#ffffff', 0.5)); for (var b2 = 0; b2 < 4; b2++) { var s2 = b2 % 2 ? 1 : -1; beam(G.cx + s2 * (St.w / 2 - 4), y + 1, s2 > 0 ? (b2 > 1 ? 0.35 : -0.2) : PI - (b2 > 1 ? 0.35 : -0.2), 18 + 26 * eo(u), 3, 9, lc, 0.4 * (1 - 0.6 * span(a, 500, 1500))); } } }); }
      halves(ta, SN1, ST[0], G, 1, RC[1]); halves(ta, SN2, ST[1], G, 0, RC[2]); halves(ta, SN2, ST[1], G, 2, RC[2]);
      [L1, L2].forEach(function (Ls) { Ls.forEach(function (L, i) { dust(ta, L[4], G.cx, G.by - 1, 6, 30 + i, 0.8); }); });
      if (T.k === 2) { sparks(ta, SN2 + 33, 26, G.cx, G.by - 6, '#FFE27A', 190, 900, 61, 1.4, 240); motes(ta, RC[2], 0.9, St, 16); var d3 = ta - SN2; if (d3 >= 0 && d3 < 160) star(G.cx, G.by - 4, 26 * (1 - d3 / 200), 8, d3 < 33 ? '#ffffff' : rgba('#FFF2B0', 1 - d3 / 160)); }
      if (T.k === 1 && ta - SN1 < 160 && ta >= SN1) star(G.cx, G.by + R(hoops(ST[1])[1].y * G.dh / St.body.height), 16 * (1 - (ta - SN1) / 220), 6, ta - SN1 < 33 ? '#ffffff' : rgba('#E8D0FF', 1 - (ta - SN1) / 160));
      if (T.k === 1 && T.u >= 1) motes(ta, RC[1], 0.5, St, 8);
      words(ta, W1, W2);
    }
    return { len: W2 + 2100, freezes: fr, shakes: sh, draw: draw, beats: [['RARE word', 120], ['strain starts', 400], ['rivet pops', P1[0]], ['lid lift 1 (purple glimpse)', L1[0][1]], ['slam 1', L1[0][4]], ['lid lift 2', L1[1][1]], ['slam 2', L1[1][4]], ['band SNAPS, EPIC flood', SN1], ['EPIC word', W1],
      ['strain 2', 4500], ['5 rivets pop', P2[0]], ['slam 3', L2[0][4]], ['slam 4', L2[1][4]], ['held breath (swells)', SN2 - 400], ['TWO bands snap, lid blows open, LEGENDARY flood', SN2], ['LEGENDARY word', W2]] };
  }

  /* =====================================================================================================
     3. THE LOCK TUMBLERS (his 161): the lock is a big brass dial ON the chest. Tumblers click 1-2-3-4-5 (each a wind-back, a snap with overshoot, a 1 px jolt),
        a wind-up, then the dial SPINS hard (multiples, sparks) and the number rolls to 12 = EPIC; then it keeps going faster 13..20 and jumps to 30 = LEGENDARY.
     ===================================================================================================== */
  function V3() {
    var ST = [bakeStage({ w: 20, h: 15, auraCol: ix('col', 'RARE') }), bakeStage({ w: 24, h: 17, corner: ix('corner', 'caps'), auraCol: ix('col', 'EPIC') }),
      bakeStage({ w: 28, h: 19, bandN: 2, band: ix('band', 'gold trim'), bandMat: ix('mat', 'gold'), corner: ix('corner', 'caps'), auraCol: ix('col', 'LEGENDARY') })];
    var C1 = [500, 780, 1060, 1340, 1620], WU1 = [1700, 2150], SP1 = [2150, 2550], LAND1 = 2550, W1 = 3150;
    var C2 = [4300, 4530, 4740, 4930, 5100, 5250, 5380, 5500], WU2 = [5560, 6100], SP2 = [6100, 6800], LAND2 = 6800, W2 = 7400;
    var swaps = [{ a: LAND1, to: 1, fl: 480 }, { a: LAND2, to: 2, fl: 540 }];
    var fr = [[LAND1 + 33, 100], [LAND2 + 33, 120]], sh = [{ a: LAND1 + 33, amp: 3, dur: 380 }, { a: LAND2 + 33, amp: 5, dur: 600, dx: 0.7, dy: 1 }];
    C1.concat(C2).forEach(function (c) { sh.push({ a: c, amp: 1, dur: 70, dx: 0, dy: 1 }); });
    var DEG = PI / 180;
    function rotAt(ta) { var r = 0; C1.concat(C2).forEach(function (c) { var d = ta - c; if (d < -66) return; if (d < 0) r += -6 * DEG * ((d + 66) / 66); else if (d < 50) r += lerp(-6, 34, eo(d / 50)) * DEG; else if (d < 120) r += lerp(34, 30, eio((d - 50) / 70)) * DEG; else r += 30 * DEG; });
      [[WU1, SP1, -90, 5], [WU2, SP2, -180, 8]].forEach(function (W) { var wu = W[2] * DEG * eio(span(ta, W[0][0], W[0][1])); var sp = (W[3] * 360 - W[2]) * DEG * eo(span(ta, W[1][0], W[1][1]) ); if (ta >= W[0][0]) r += wu + (ta >= W[1][0] ? sp : 0); });
      return r; }
    function velAt(ta) { return Math.abs(rotAt(ta + 16) - rotAt(ta - 16)) / 33; }
    function numAt(ta) { var n = 0, roll = 0, from = 0;
      C1.forEach(function (c, i) { if (ta >= c) n = i + 1; });
      if (ta >= SP1[0]) { var u = span(ta, SP1[0], LAND1), f = 5 + u * 7; n = Math.min(12, Math.floor(f)); roll = ta < LAND1 ? f - Math.floor(f) : 0; if (ta >= LAND1) n = 12; }
      C2.forEach(function (c, i) { if (ta >= c) n = 13 + i; });
      if (ta >= SP2[0]) { var u2 = span(ta, SP2[0], LAND2), f2 = 20 + u2 * 10; n = Math.min(30, Math.floor(f2)); roll = ta < LAND2 ? f2 - Math.floor(f2) : 0; if (ta >= LAND2) n = 30; }
      return { n: n, roll: roll }; }
    var NPX = 18;
    function dial(cx, cy, rot, num, roll, col, glow, ta, vel) { var RR = 17;
      pool(cx, cy, RR + 10 + 10 * glow, col, 0.35 + 0.4 * glow);
      disc(cx, cy, RR + 1, '#0A0503'); disc(cx, cy, RR, '#5a3410'); disc(cx - 0.6, cy - 0.6, RR - 1.2, '#9a6822'); disc(cx - 2, cy - 2, RR - 6, '#c8923a'); disc(cx, cy, RR - 5, '#9a6822');
      /* the numbered ring's notches (and their motion multiples when it spins) */
      var mult = vel > 0.012 ? 3 : 0;
      for (var m = mult; m >= 0; m--) { var rr = rot - m * Math.min(0.5, vel * 14); for (var i = 0; i < 12; i++) { var a = rr + i * 30 * DEG - PI / 2, x = cx + Math.cos(a) * (RR - 2.5), y = cy + Math.sin(a) * (RR - 2.5);
          rect(x - 1, y - 1, 2, 2, m ? rgba('#e8c070', 0.45 / m) : (i === 0 ? '#fff2c0' : '#3a2208')); if (!m && i === 0) rect(x - 1, y - 1, 3, 3, '#fff2c0'); } }
      disc(cx, cy, RR - 6, '#0A0503'); disc(cx, cy, RR - 7, '#1a1222'); add(function () { disc(cx, cy, RR - 7, rgba(col, 0.25 + 0.5 * glow)); }); disc(cx, cy, RR - 9, '#120c18');
      /* the number: big, ON the lock; it rolls like an odometer while the dial spins */
      var G0 = glyph(String(num), NPX), G1 = glyph(String(num + 1), NPX), y0 = cy - R(G0.h / 2), dy = R(roll * (G0.h + 3)), ymin = cy - 9, ymax = cy + 9, cream = mix('#F4ECD8', col, 0.25 * glow);
      [[G0, -dy], [G1, G0.h + 3 - dy]].forEach(function (q, j) { if (j === 1 && roll <= 0) return; var Gq = q[0], xq = cx - R(Gq.w / 2), yq = cy - R(Gq.h / 2) + q[1];
        maskBlit(Gq, xq + 1, yq + 1, '#05030A', ymin, ymax); maskBlit(Gq, xq, yq, cream, ymin, ymax); });
      /* the fixed pointer at the top */
      fillPoly([[cx - 4, cy - RR - 4], [cx + 4, cy - RR - 4], [cx, cy - RR + 3]], '#0A0503'); fillPoly([[cx - 3, cy - RR - 3], [cx + 3, cy - RR - 3], [cx, cy - RR + 1]], '#e8e0d0'); }
    function draw(ta) {
      var T = tierAt(swaps, ta), St = ST[T.k];
      backdrop(0.2 + 0.1 * eo(span(ta, WU2[0], LAND2)) - 0.1 * eo(span(ta, LAND2, LAND2 + 1500)), '#0A0820');
      var o = { dx: 0, dy: 0, sx: 0, sy: 0 };
      C1.concat(C2).forEach(function (c) { var d = ta - c; if (d >= 0 && d < 66) o.dy += 1; });
      if (ta >= WU1[0] && ta < SP1[1]) o.dx += Math.floor(ta / 50) % 2 ? 1 : 0;
      if (ta >= WU2[0] && ta < LAND2) { o.dy -= R(2 * eo(span(ta, WU2[0], WU2[1]))); o.dx += Math.floor(ta / 40) % 2 ? 1 : -1; }
      var pp = pop(T.since, T.k === 2 ? 1.4 : 1); o.sx += pp.sx; o.sy += pp.sy;
      var G = geom(St, o), rot = rotAt(ta), vel = velAt(ta), nm = numAt(ta);
      lightBehind(T, G, ta, 0.3 + 0.3 * T.k + 0.3 * span(ta, 4300, LAND2) * (T.k === 1 ? 1 : 0));
      shadow(St, G, 1); o.white = (ta - LAND1 >= 0 && ta - LAND1 < 33) || (ta - LAND2 >= 0 && ta - LAND2 < 33); drawChest(St, o);
      lightOn(T, St, o, G, ta, 0.3 + 0.3 * T.k, false);
      var dx0 = G.eye.x, dy0 = G.eye.y + 2, glow = T.u < 1 ? 1 : 0.35 + 0.15 * Math.sin(ta / 200) + 0.4 * (ta > SP2[0] && ta < LAND2 ? span(ta, SP2[0], LAND2) : 0);
      var dcol = T.u < 1 ? RC[T.k] : (ta >= SP1[0] && ta < LAND1) || (ta >= SP2[0] && ta < LAND2) ? '#ffe8c0' : RC[T.k];
      [[LAND1, 1], [LAND2, 2]].forEach(function (L) { var d = ta - L[0]; if (d >= 0 && d < 200) star(dx0, dy0, (L[1] === 2 ? 40 : 28) * (1 - d / 300), 8, d < 33 ? '#ffffff' : rgba(mix(RC[L[1]], '#ffffff', 0.5), 1 - d / 200), 0.2); });   // behind the dial: the number stays readable
      dial(dx0, dy0, rot, nm.n, nm.roll, dcol, glow, ta, vel);
      /* each click: a spark at the pointer */
      C1.concat(C2).forEach(function (c, i) { var d = ta - c; if (d >= 0 && d < 120) { star(dx0, dy0 - 18, 5 * (1 - d / 120) + 1, 4, rgba('#fff2c0', 1 - d / 120)); } sparks(ta, c, 4, dx0, dy0 - 18, '#ffd080', 70, 240, 40 + i, 1.8); });
      /* the spin: sparks thrown tangentially off the rim */
      [[SP1, 1], [SP2, 2]].forEach(function (Sp) { if (ta < Sp[0][0] || ta >= Sp[0][1] + 300) return; var f = Math.floor(ta / 33); for (var i = 0; i < (Sp[1] === 2 ? 14 : 8); i++) { var a0 = hash(f, i) * PI * 2, life = (ta - Sp[0][0]) % 200;
          var age = ((ta / 33 + i * 3) % 8) / 8, a = a0, r0 = 17 + age * 30, x = dx0 + Math.cos(a) * r0 + Math.sin(a) * age * 14, y = dy0 + Math.sin(a) * r0 - Math.cos(a) * age * 14 + age * age * 20; if (ta < Sp[0][1]) rect(x, y, 2, 2, mix('#fff2c0', RC[Sp[1]], age)); } });
      /* the wind-up: the chest strains, the dial trembles, sparks gather into it */
      if (ta >= WU2[0] && ta < SP2[0]) { var u = span(ta, WU2[0], SP2[0]); for (var q = 0; q < 10; q++) { var ph = ((ta / 300) + hash(q, 9)) % 1, a2 = hash(q, 10) * PI * 2, r2 = 50 * (1 - ph); rect(dx0 + Math.cos(a2) * r2, dy0 + Math.sin(a2) * r2, 2, 2, rgba('#FFE7A0', u * ph)); } }
      /* the landing: a burst of the new colour from the lock */
      [[LAND1, 1], [LAND2, 2]].forEach(function (L) { var d = ta - L[0]; if (d < 0) return;
        sparks(ta, L[0] + 33, L[1] === 2 ? 28 : 16, dx0, dy0, mix(RC[L[1]], '#ffffff', 0.3), L[1] === 2 ? 180 : 120, 800, 70 + L[1], 0, 200);
        if (d < 900) for (var b = 0; b < 8; b++) { var a3 = b * PI / 4 + 0.2; beam(dx0 + Math.cos(a3) * 14, dy0 + Math.sin(a3) * 14, a3, 30 + 60 * eo(d / 400), 3, 10, RC[L[1]], 0.4 * (1 - span(d, 300, 900))); } });
      if (T.k >= 1 && T.u >= 1) motes(ta, RC[T.k], T.k === 2 ? 0.9 : 0.5, St, T.k === 2 ? 16 : 8);
      words(ta, W1, W2);
    }
    return { len: W2 + 2100, freezes: fr, shakes: sh, draw: draw, beats: [['RARE word', 120], ['click 1', C1[0]], ['click 5', C1[4]], ['wind-up', WU1[0]], ['spin', SP1[0]], ['lands on 12, EPIC flood', LAND1], ['EPIC word', W1],
      ['click 13', C2[0]], ['click 20', C2[7]], ['wind-up (half turn back)', WU2[0]], ['big spin', SP2[0]], ['lands on 30, LEGENDARY flood', LAND2], ['LEGENDARY word', W2]] };
  }

  /* =====================================================================================================
     4. THE SEA GIVES: the sea swells behind the rail; a wave curls and crashes over the chest (foam of filled shapes, the chest hidden 3 frames), it drains away and
        the chest is CHANGED: barnacles -> coral, the new colour glowing. Second: the sea pulls back, a GIANT wave towers out of the frame, crashes: pearls, LEGENDARY.
     ===================================================================================================== */
  function V4() {
    var ST = [bakeStage({ w: 20, h: 14, auraCol: ix('col', 'RARE'), o1: ix('orn', 'barnacles') }),
      bakeStage({ w: 23, h: 15, corner: ix('corner', 'caps'), auraCol: ix('col', 'EPIC'), o1: ix('orn', 'barnacles'), o2: ix('orn', 'coral crown') }),
      bakeStage({ w: 26, h: 17, bandN: 2, band: ix('band', 'gold trim'), bandMat: ix('mat', 'gold'), corner: ix('corner', 'caps'), auraCol: ix('col', 'LEGENDARY'), o1: ix('orn', 'barnacles'), o2: ix('orn', 'coral crown'), o3: ix('orn', 'pearls') })];
    var CR1 = 2400, CR2 = 6250, W1 = 3050, W2 = 7100;
    var swaps = [{ a: CR1 + 133, to: 1, fl: 460 }, { a: CR2 + 166, to: 2, fl: 540 }];
    var fr = [[CR1 + 33, 70], [CR2 + 66, 110]], sh = [{ a: CR1 + 130, amp: 3, dur: 420 }, { a: CR2 + 170, amp: 6, dur: 700 }, { a: 1550, amp: 1, dur: 200 }];
    var SEA = { k: '#1c1028', d: '#2e1e40', m: '#4a3058', l: '#64466e', h: '#8a6488', f: '#e2d6e4', fh: '#f8f2f6', fs: '#a090b0' };   // the deck backdrop's own dusk sea (#4a3058) + foam lit by the sunset
    var RAIL = 100;   // the rail top in this window
    /* the water line behind the rail and the wave hump: height above the rail line for column x */
    function seaLevel(ta) { return 57 - 16 * eo(span(ta, 250, 1300)) + 10 * eio(span(ta, 1700, 2150)) - 8 * eio(span(ta, 2500, 3200)) + 20 * eio(span(ta, 4300, 5000)) - 18 * eio(span(ta, CR2 + 200, CR2 + 1400)); }
    function waveH(ta) { if (ta < 2150) return 0; if (ta < CR1) return 58 * eo(span(ta, 2150, CR1 - 160)); if (ta < 5100) return 0;
      if (ta < CR2) return 124 * eio(span(ta, 5100, CR2 - 380)); return 0; }
    function curl(ta) { return ta < 4300 ? span(ta, CR1 - 220, CR1) : span(ta, CR2 - 360, CR2); }
    function wall(ta, H, cu, big) { if (H < 2) return; var base = RAIL + 2, top = [], wx0 = -M, wx1 = AW + M;
      for (var x = wx0; x <= wx1; x += 4) { var u = (x - FX0 + (big ? 0 : 14)) / (big ? 220 : 150), bump = big ? Math.max(0, 1 - u * u * 0.35) : Math.max(0, 1 - u * u) * (1 - 0.12 * Math.sin(x / 23)); top.push([x, base - H * bump - Math.sin(x / 9 + ta / 120) * 1.5]); }
      var P = top.concat([[wx1, base], [wx0, base]]); fillPoly(P, SEA.d);
      [0.18, 0.42].forEach(function (f, i) { fillPoly(top.map(function (p) { return [p[0], p[1] + (base - p[1]) * f]; }).concat(top.slice().reverse().map(function (p) { return [p[0], p[1] + (base - p[1]) * (f + 0.16)]; })), i ? SEA.m : SEA.l); });
      /* the face streaks rising (motion on the wall) */
      for (var s = 0; s < (big ? 26 : 10); s++) { var sx = wx0 + hash(s, 1) * (wx1 - wx0), ph = ((ta / 900) + hash(s, 2)) % 1, tp = top[Math.max(0, Math.min(top.length - 1, R((sx - wx0) / 4)))][1]; if (tp > base - 4) continue; var sy = base - (base - tp) * ph; rect(sx, sy, 2, 4 + R(hash(s, 3) * 5), rgba(SEA.h, 0.7 * (1 - ph))); }
      /* the crest: foam along the top; the lip curls forward (down over the face) */
      top.forEach(function (p, i) { if (p[1] > base - 3) return; disc(p[0], p[1] + 1, 3 + hash(i, 5) * 2, SEA.f); disc(p[0] - 1, p[1], 1.5 + hash(i, 6), SEA.fh); });
      if (cu > 0) { var lip = top.map(function (p, i) { var hump = clamp((base - p[1]) / H, 0, 1); return [p[0], p[1] + 2 + (big ? 40 : 12) * cu * hump * (0.85 + 0.15 * Math.sin(i * 1.7 + ta / 110))]; });
        fillPoly(top.map(function (p) { return [p[0], p[1] + 1]; }).concat(lip.slice().reverse()), SEA.h); fillPoly(lip.map(function (p) { return [p[0], p[1] - 3]; }).concat(lip.slice().reverse()), SEA.fs);
        lip.forEach(function (p, i) { if (p[1] > base - 6 || i % 2) return; disc(p[0], p[1], 2.5, SEA.f); if (i % 4 === 0) { var dr = ((ta / 260) + hash(i, 8)) % 1; rect(p[0], p[1] + 3 + dr * 16, 2, 3, rgba(SEA.f, 1 - dr)); } }); } }
    /* the crash: a field of foam blobs (filled shapes) that covers the chest for 3 frames, then falls and drains */
    /* THE CRASH: the wave slams down IN FRONT of the chest (hiding it 3 frames), its surge sinks and drains; foam clumps are thrown up from the impact line and fall */
    function foam(ta, t0, big) { var SL = big ? 170 : 130, d = ta - t0; if (d < 0 || d > 1700) return; var hw = big ? 200 : 150, x0 = FX0 - hw, x1 = FX0 + hw, botY = FY0 + 18, lip0 = big ? -6 : 42, pts = [], x, e;
      if (d < SL) { /* A: the lip pours DOWN in front of the chest like a curtain; its foaming leading edge falls to the deck */
        var edge = lerp(lip0, botY, Math.pow(d / SL, 1.3)), topL = big ? -M : lip0 - 8;
        for (x = x0; x <= x1; x += 4) { e = Math.abs(x - FX0) / hw; pts.push([x, lerp(topL, edge, 1 - Math.pow(e, 4)) + Math.sin(x / 6 + ta / 70) * 2]); }
        fillPoly([[x1, topL], [x0, topL]].concat(pts), SEA.m); fillPoly(pts.map(function (p) { return [p[0], p[1] - 8]; }).concat(pts.slice().reverse().map(function (p) { return [p[0], p[1] - 3]; })), SEA.l);
        for (var st = 0; st < (big ? 16 : 9); st++) { var sx = x0 + hash(st, 51) * 2 * hw, sy = topL + ((d / 4 + hash(st, 52) * 60) % 60); if (sy < edge - 10) rect(sx, sy, 2, 8, SEA.h); }
        pts.forEach(function (p, i) { if (p[1] <= topL + 1) return; disc(p[0], p[1], 3.5 + hash(i, 41) * 2.5, i % 3 ? SEA.f : SEA.fs); if (i % 2 === 0) disc(p[0] - 1, p[1] - 1, 1.8, SEA.fh); }); }
      else { /* B: the water collapses onto the deck as a surge that sinks and drains */
        var dd = d - SL, topY = dd < 120 ? lerp(big ? 10 : lip0, FY0 - 28, eo(dd / 120)) : lerp(FY0 - 28, botY + 4, eio((dd - 120) / (big ? 1000 : 760)));
        if (topY < botY - 1) { for (x = x0; x <= x1; x += 4) { e = (x - FX0) / hw; pts.push([x, topY + Math.sin(x / 7 + ta / 90) * 2 + (botY - topY) * Math.pow(Math.abs(e), 4)]); }
          fillPoly(pts.concat([[x1, botY], [x0, botY]]), SEA.m); fillPoly(pts.map(function (p) { return [p[0], p[1] + 3]; }).concat(pts.slice().reverse().map(function (p) { return [p[0], p[1] + 9]; })), SEA.l);
          pts.forEach(function (p, i) { disc(p[0], p[1], 3 + hash(i, 41) * 2.5, i % 3 ? SEA.f : SEA.fs); if (i % 2 === 0) disc(p[0] - 1, p[1] - 1, 1.6, SEA.fh); }); } }
      var age = (d - SL) / 1000, nc = big ? 18 : 12; if (age < 0) return;
      for (var c = 0; c < nc; c++) { var life = (big ? 0.8 : 0.7) * (0.7 + 0.3 * hash(c, 45)); if (age > life) continue; var q = at({ x: x0 + 10 + hash(c, 42) * (2 * hw - 20), y: FY0 - 24 - hash(c, 46) * (big ? 40 : 24), vx: (hash(c, 43) - 0.5) * 70, vy: -(70 + hash(c, 44) * 100) * (big ? 1.15 : 1), g: 420 }, age);
        var k = age < 0.06 ? 0.6 + age / 0.15 : 1 - Math.max(0, (age - life * 0.35) / (life * 0.65)), rr = (big ? 8 : 6) * k; if (rr < 1) continue; var flat = q[1] > FY0 - 4 ? 0.5 : 1;
        for (var j = 0; j < 5; j++) { var a = hash(c * 5 + j, 47) * PI * 2, ox = Math.cos(a) * rr * 0.8, oy = Math.sin(a) * rr * 0.5; disc(q[0] + ox + 1, q[1] + oy + 2, rr * (0.6 + 0.3 * hash(j, c)), SEA.fs, X, flat); }
        for (var j2 = 0; j2 < 5; j2++) { var a2 = hash(c * 5 + j2, 47) * PI * 2, r2 = rr * (0.6 + 0.3 * hash(j2, c)); disc(q[0] + Math.cos(a2) * rr * 0.8, q[1] + Math.sin(a2) * rr * 0.5, r2, SEA.f, X, flat); if (r2 > 3) disc(q[0] + Math.cos(a2) * rr * 0.8 - r2 * 0.3, q[1] + Math.sin(a2) * rr * 0.5 - r2 * 0.35, r2 * 0.4, SEA.fh, X, flat); } } }
    function drain(ta, t0, G, St, big) { var d = ta - t0; if (d < 100 || d > 1700) return; var u = (d - 100) / 1600;
      for (var i = 0; i < (big ? 14 : 9); i++) { var x = G.bx + 4 + hash(i, 21) * (G.dw - 8), ph = ((d / 700) + hash(i, 22)) % 1, y = G.top + ph * (FY0 - G.top); rect(x, y, 2, 6, rgba(SEA.fh, 0.8 * (1 - u))); rect(x, y + 6, 2, 3, rgba(SEA.f, 0.6 * (1 - u))); }
      var pw = (St.w / 2 + 20 + 40 * eo(u)) * (big ? 1.4 : 1); disc(FX0, FY0 + 6, pw, rgba(SEA.l, 0.5 * (1 - u)), X, 0.12); disc(FX0, FY0 + 6, pw * 0.7, rgba(SEA.h, 0.4 * (1 - u)), X, 0.1);
      for (var j = 0; j < 8; j++) { var a = ((d / 400) + hash(j, 23)) % 1; rect(FX0 + (hash(j, 24) - 0.5) * pw * 2, FY0 + 4 - a * 6, 1, 1, rgba(SEA.fh, 1 - a)); } }
    function spray(ta, t0, n, big) { var d = ta - t0; if (d < 0 || d > 800) return; for (var i = 0; i < n; i++) { var q = at({ x: FX0 + (hash(i, 31) - 0.5) * (big ? 300 : 200), y: RAIL - 2, vx: (hash(i, 32) - 0.5) * 80, vy: -140 - hash(i, 33) * 90, g: 420 }, d / 1000); disc(q[0], q[1], 1.5 + hash(i, 34) * 1.5, SEA.f); } }
    function draw(ta) {
      var T = tierAt(swaps, ta), St = ST[T.k];
      var H = waveH(ta), big = ta > 4300, shadeW = big ? 0.42 * eio(span(ta, 5300, CR2)) * (1 - span(ta, CR2 + 300, CR2 + 1200)) : 0.12 * span(ta, 2150, CR1) * (ta < CR1 + 300 ? 1 : 0);
      X.drawImage(BACK, -M, -M);
      /* the sea rising behind the rail (behind the deck layer) */
      var lv = seaLevel(ta), surf = []; for (var x = -M; x <= AW + M; x += 4) surf.push([x, lv - 6 + Math.sin(x / 11 + ta / 260) * 1.6 + Math.sin(x / 5 - ta / 180)]);
      fillPoly(surf.concat([[AW + M, RAIL + 12], [-M, RAIL + 12]]), SEA.m); surf.forEach(function (p, i) { if (i % 2) rect(p[0], p[1], 3, 1, SEA.h); if (hash(i, Math.floor(ta / 200)) > 0.8) rect(p[0] + 1, p[1] - 1, 2, 2, SEA.f); });
      var cu = curl(ta); if (H > 0) wall(ta, H, cu, big);
      X.drawImage(FRONT, -M, -M);
      if (ta >= 1300 && ta < 1900) { var d0 = ta - 1300; spray(ta, 1300, 18, false); if (d0 > 200) { var u0 = span(d0, 200, 600); rect(FX0 - 120, FY0 - 22 + R(14 * u0), 240, 2, rgba(SEA.f, 0.8 * (1 - u0))); rect(FX0 - 90, FY0 - 20 + R(16 * u0), 180, 2, rgba(SEA.fh, 0.7 * (1 - u0))); } }
      if (shadeW > 0) rect(-M, -M, FW, FH, rgba('#06041a', shadeW));
      var o = { dx: 0, dy: 0, sx: 0, sy: 0 };
      if (ta >= 250 && ta < 2150) o.dx += R(Math.sin(ta / 170) * (ta < 1500 ? 1 : 1.4));   // the chest rocks with the swell
      if (ta >= 1500 && ta < 1700) o.dx += Math.floor(ta / 50) % 2 ? 1 : -1;
      if (ta >= CR2 - 600 && ta < CR2) o.dx += Math.floor(ta / 45) % 2 ? 1 : -1;
      [[CR1, 33], [CR2, 66]].forEach(function (c, i) { var d = ta - c[0] - c[1]; if (d >= 0 && d < 66) { o.sx += 4 + 2 * i; o.sy -= 3 + 2 * i; } });
      var pp = pop(T.since, T.k === 2 ? 1.4 : 1); o.sx += pp.sx; o.sy += pp.sy;
      var G = geom(St, o);
      lightBehind(T, G, ta, 0.3 + 0.32 * T.k - 0.2 * shadeW);
      shadow(St, G, 1); drawChest(St, o);
      if (ta >= 1500 && ta < 2400) { var wu = span(ta, 1500, 1800) * (1 - span(ta, 2000, 2400)); add(function () { rect(G.bx + 2, G.by - G.lh + 4, G.dw - 4, 2, rgba(SEA.h, 0.4 * wu)); }); }
      lightOn(T, St, o, G, ta, 0.3 + 0.32 * T.k, false);
      /* the crash: the lip falls in front of everything, the foam covers the chest, drains */
      foam(ta, CR1, false); foam(ta, CR2, true); drain(ta, CR1, G, St, false); drain(ta, CR2, G, St, true);
      if (T.k >= 1 && T.u >= 1) motes(ta, RC[T.k], T.k === 2 ? 0.9 : 0.5, St, T.k === 2 ? 16 : 8);
      if (T.k === 2) { var f = Math.floor(ta / 90); for (var i = 0; i < 3; i++) { if (hash(f, i) < 0.5) continue; var pa = St.r.anchors.filter(function (a) { return a.name === 'pearl'; })[0]; if (!pa) break; star(G.fx + pa.x - St.r.FX + (hash(f, i + 5) - 0.5) * 8, G.by - G.lh + (pa.y - (St.top + St.r.FY - St.lid.height)) + (hash(f, i + 6) - 0.5) * 8, 3, 4, '#ffffff'); } }
      words(ta, W1, W2);
    }
    function cam(ta) { return [R(1.5 * Math.sin(ta / 700) * span(ta, 400, 1300)) + (ta > 4300 && ta < CR2 + 400 ? R(2 * Math.sin(ta / 500) * span(ta, 4300, 5000)) : 0), 0]; }
    return { len: W2 + 2100, freezes: fr, shakes: sh, draw: draw, cam: cam, beats: [['RARE word', 120], ['the sea swells', 400], ['a wave laps the rail', 1300], ['the sea inhales', 2000], ['wave rises + curls', 2150], ['CRASH (chest hidden)', CR1], ['drains: coral, EPIC flood', CR1 + 100], ['EPIC word', W1],
      ['the sea pulls back', 4300], ['GIANT wave rises', 5200], ['the crest hangs (held breath)', CR2 - 360], ['GIANT CRASH', CR2], ['drains: pearls, LEGENDARY flood', CR2 + 133], ['LEGENDARY word', W2]] };
  }

  /* =====================================================================================================
     5. THE CREW PRIES IT: two crew mates jam crowbars under the lid and heave (lean back, heave down, strain shake); the lid cracks a finger-width and the NEW colour
        blasts out. Second: the captain runs in, crouches, leaps and KICKS (smear frame); the lid flies open.
     ===================================================================================================== */
  function V5() {
    var ST = [bakeStage({ w: 20, h: 15, auraCol: ix('col', 'RARE') }), bakeStage({ w: 24, h: 17, corner: ix('corner', 'caps'), auraCol: ix('col', 'EPIC') }),
      bakeStage({ w: 28, h: 19, bandN: 2, band: ix('band', 'gold trim'), bandMat: ix('mat', 'gold'), corner: ix('corner', 'caps'), auraCol: ix('col', 'LEGENDARY') })];
    var P = window.PEOPLE, capt = P.avatar(), mateL = P.crewmate('brakka'), mateR = P.crewmate('wren');
    var JAM = [400, 900], H1 = [1000, 1150, 1250, 1700], H2 = [1850, 2050, 2150, 2600], CRACK = 2600, W1 = 3200;
    var RUN = [4200, 5050], CROUCH = [5050, 5600], JUMP = [5600, 5750], KICK = 5750, W2 = 6500;
    var swaps = [{ a: CRACK, to: 1, fl: 480 }, { a: KICK + 33, to: 2, fl: 540 }];
    var fr = [[CRACK + 33, 80], [KICK + 66, 120]], sh = [{ a: CRACK + 33, amp: 3, dur: 380 }, { a: KICK + 66, amp: 4, dur: 600, dx: 1, dy: 0.7 }, { a: 1250, amp: 1, dur: 120 }, { a: 2150, amp: 1, dur: 150 }];
    function heave(H, ta) { /* 0 rest, -1 hands raised (anticipation), +1 heave down; s = strain */ if (ta < H[0] || ta >= H[3] + 200) return { h: 0, s: 0 };
      if (ta < H[1]) return { h: -eo(span(ta, H[0], H[1])), s: 0 }; if (ta < H[2]) return { h: lerp(-1, 1, eio(span(ta, H[1], H[2]))), s: 0 }; if (ta < H[3]) return { h: 1, s: span(ta, H[2], H[3]) }; return { h: 1 - eo(span(ta, H[3], H[3] + 200)), s: 0 }; }
    function lidState(ta) { var lift = 0, open = 0;
      var a = heave(H1, ta); if (a.s > 0) lift = R(1 + a.s); if (ta >= H1[3] && ta < H1[3] + 60) lift = 1;
      var b = heave(H2, ta); if (b.s > 0) lift = R(1 + 2 * b.s);
      if (ta >= CRACK) lift = ta < CRACK + 66 ? 6 : 4;
      if (ta >= KICK + 33) { var d = Math.max(0, ta - KICK - 66); lift = 0; open = d < 166 ? 1.12 * eo(d / 166) : d < 330 ? lerp(1.12, 0.88, eio((d - 166) / 164)) : d < 500 ? lerp(0.88, 1, eio((d - 330) / 170)) : 1; }
      return { lift: lift, open: open }; }
    function mates(ta, G, front) { var hv = ta < 1850 ? heave(H1, ta) : heave(H2, ta), jam = span(ta, JAM[0], JAM[1]), knock = ta >= CRACK ? eo(span(ta, CRACK + 33, CRACK + 300)) * (1 - span(ta, CRACK + 900, CRACK + 1400)) : 0,
        knock2 = ta >= KICK + 33 ? eo(span(ta, KICK + 33, KICK + 300)) : 0, aside = eio(span(ta, RUN[0] + 300, RUN[0] + 800));
      [[mateL, -1], [mateR, 1]].forEach(function (Mm) { var side = Mm[1], h = Mm[0], jit = hv.s > 0 ? (Math.floor(ta / 40) % 2 ? 1 : 0) : 0;
        var fx = FX0 + side * (G.dw / 2 + 22) + side * R(3 * Math.max(0, -hv.h)) + side * R(8 * knock) + side * R(10 * knock2) + (side < 0 ? -R(30 * aside) : 0) + jit, fy = FY0;
        var anim = knock2 > 0.05 || knock > 0.05 ? 'hit' : hv.h > 0.3 ? 'crouch' : hv.h < -0.3 ? 'windup' : 'idle', tick = anim === 'idle' ? Math.floor(ta / 100) : anim === 'hit' ? 1 : 2;
        if (ta > W2 + 600) { anim = 'victory'; tick = Math.floor((ta - W2) / 100); }
        /* the crowbar: from the hands to the seam (a lever: hands DOWN = lid UP) */
        var hand = [fx + side * -10, fy - 30 + R(10 * hv.h) - (anim === 'windup' ? 6 : 0)], tip = [G.cx + side * (G.dw / 2 - 6), G.by - 1 - G.lift], tipIn = [lerp(hand[0] + side * -6, tip[0], eo(jam)), lerp(hand[1] - 8, tip[1], eo(jam))];
        var hasBar = ta >= JAM[0] && !(knock2 > 0.3);
        if (!front) { P.draw(X, h, fx, fy, { size: 'stage', anim: anim, tick: tick, flip: side > 0, noWeapon: true }); return; }
        if (hasBar && knock < 0.5) { seg(hand[0], hand[1], tipIn[0], tipIn[1], 4, '#0a0a12'); seg(hand[0], hand[1], tipIn[0], tipIn[1], 2, '#5a606c'); seg(hand[0], hand[1] - 1, tipIn[0], tipIn[1] - 1, 1, '#9aa0aa'); }
        else if (ta >= JAM[0]) { var dropX = fx + side * -14, by2 = FY0 + 6; seg(dropX - 8, by2, dropX + 8, by2 - 2, 4, '#0a0a12'); seg(dropX - 8, by2, dropX + 8, by2 - 2, 2, '#5a606c'); } }); }
    function captain(ta, G) { if (ta < RUN[0]) return; var x, y = FY0, anim, tick, flip = false;
      if (ta < RUN[1]) { x = R(lerp(-36, FX0 - G.dw / 2 - 30, eio(span(ta, RUN[0], RUN[1])))); anim = 'walkin'; tick = Math.floor((ta - RUN[0]) / 70); }
      else if (ta < JUMP[0]) { x = R(FX0 - G.dw / 2 - 30); anim = ta < CROUCH[0] + 150 ? 'land' : 'windup'; tick = ta < CROUCH[0] + 150 ? 1 : Math.min(3, Math.floor((ta - CROUCH[0] - 150) / 80)); y += ta < CROUCH[0] + 150 ? 0 : (Math.floor(ta / 50) % 2); }
      else if (ta < KICK + 33) { var u = span(ta, JUMP[0], KICK); x = R(lerp(FX0 - G.dw / 2 - 30, FX0 - G.dw / 2 - 12, u)); y -= R(16 * Math.sin(PI * 0.5 * u)); anim = 'jump'; tick = 1; }
      else if (ta < KICK + 400) { var u2 = span(ta, KICK + 33, KICK + 400); x = R(FX0 - G.dw / 2 - 12 - 10 * eo(u2)); y -= R(16 * (1 - eo(u2))); anim = 'attack'; tick = ta < KICK + 120 ? 5 : 7; }
      else if (ta < KICK + 700) { x = R(FX0 - G.dw / 2 - 22); anim = 'land'; tick = Math.floor((ta - KICK - 400) / 80); }
      else { x = R(FX0 - G.dw / 2 - 22); anim = ta > W2 + 300 ? 'victory' : 'idle'; tick = Math.floor(ta / 100); }
      /* the kick's smear: a filled streak from where the leap began to the contact */
      if (ta >= KICK && ta < KICK + 66) { fillPoly([[x - 40, y - 40], [x + 10, y - 34], [G.bx + 4, G.by - 4], [x + 6, y - 20], [x - 36, y - 26]], rgba('#fff4d8', ta < KICK + 33 ? 0.95 : 0.5)); }
      P.draw(X, capt, x, y, { size: 'stage', anim: anim, tick: tick, flip: flip, noWeapon: true }); }
    function draw(ta) {
      var T = tierAt(swaps, ta), St = ST[T.k];
      backdrop(0.16 + 0.1 * eo(span(ta, CROUCH[0], KICK)) - 0.12 * eo(span(ta, KICK, KICK + 1500)), '#0A0820');
      var ls = lidState(ta), o = { dx: 0, dy: 0, sx: 0, sy: 0, lift: ls.lift, open: ls.open }, dO = ta - KICK - 66; if (dO >= 1 && dO < 34) o.smear = 0.7;
      var hv = ta < 1850 ? heave(H1, ta) : heave(H2, ta); if (hv.s > 0) o.dx += Math.floor(ta / 50) % 2 ? 1 : 0;
      if (ta >= JAM[1] - 66 && ta < JAM[1]) o.dx += 1;
      if (ta >= KICK + 33 && ta < KICK + 100) { o.sx += 4; o.sy -= 3; o.dx += 2; }
      var pp = pop(T.since, T.k === 2 ? 1.4 : 1); o.sx += pp.sx; o.sy += pp.sy;
      var G = geom(St, o);
      lightBehind(T, G, ta, 0.3 + 0.3 * T.k + 0.25 * hv.s);
      shadow(St, G, 1); if (T.k === 2) o.inCol = RC[2];
      mates(ta, G, false); o.white = (ta - KICK - 33 >= 0 && ta - KICK - 33 < 33); drawChest(St, o);
      /* the gap: the lid cracked a finger-width, the colour blasting out */
      if (o.lift > 0) { var gc = ta >= CRACK ? RC[1] : RC[Math.min(2, T.k + 1)], k = ta >= CRACK ? 1 : 0.5, hot = mix(gc, '#ffffff', 0.5); rect(G.bx + 3, G.by - o.lift, G.dw - 6, o.lift, hot); pool(G.cx, G.by - o.lift / 2, 30 + 40 * k, gc, 0.4 + 0.3 * k);
        for (var b = 0; b < 6; b++) { var side = b % 2 ? 1 : -1, j = b >> 1, sw = Math.sin(ta / 160 + b) * 0.06; beam(G.cx + side * (10 + j * 14), G.by - o.lift / 2, (side > 0 ? -0.1 - 0.16 * j : PI + 0.1 + 0.16 * j) + sw, (22 + 26 * k) * (ta >= CRACK ? 1 + 0.5 * eo(span(ta, CRACK, CRACK + 300)) : 0.6), o.lift, o.lift * 3, gc, 0.32 * k * (ta >= CRACK ? 1 - 0.5 * span(ta, CRACK + 400, CRACK + 1600) : 1)); } }
      lightOn(T, St, o, G, ta, 0.3 + 0.3 * T.k, !!o.open || o.lift > 0);
      if (T.k === 2) column(G, St, Math.min(1, o.open || 0), ta);
      if (ta >= CRACK && ta < CRACK + 160) star(G.cx, G.by - 3, 18 * (1 - (ta - CRACK) / 220), 6, ta < CRACK + 33 ? '#ffffff' : rgba('#E8D0FF', 1 - (ta - CRACK) / 160));
      if (ta >= KICK + 33) { var d = ta - KICK - 33; if (d < 180) star(G.bx + 6, G.by - 6, 22 * (1 - d / 240), 8, d < 33 ? '#ffffff' : rgba('#FFF2B0', 1 - d / 180)); sparks(ta, KICK + 33, 28, G.cx, G.by - 8, '#FFE27A', 190, 900, 91, 1.4, 240); dust(ta, KICK + 33, G.cx, FY0, 10, 8, 1.4); }
      if (T.k >= 1 && T.u >= 1) motes(ta, RC[T.k], T.k === 2 ? 0.9 : 0.5, St, T.k === 2 ? 16 : 8);
      mates(ta, G, true); captain(ta, G);
      words(ta, W1, W2);
    }
    return { len: W2 + 2100, freezes: fr, shakes: sh, draw: draw, beats: [['RARE word', 120], ['crowbars jammed', JAM[0]], ['heave 1', H1[0]], ['heave 2', H2[0]], ['lid CRACKS, EPIC flood', CRACK], ['EPIC word', W1],
      ['captain runs in', RUN[0]], ['crouch (held breath)', CROUCH[0]], ['leap', JUMP[0]], ['KICK, lid flies open, LEGENDARY flood', KICK], ['LEGENDARY word', W2]] };
  }

  /* ---------------- boot ---------------- */
  var NAMES = ['THUNDERSTRUCK', 'BANDS BURST', 'LOCK TUMBLERS', 'THE SEA GIVES', 'CREW PRIES IT'];
  var bar = document.getElementById('bar'); NAMES.forEach(function (n, i) { var a = document.createElement('a'); a.textContent = (i + 1) + ' ' + n; var q = new URLSearchParams(location.search); q.set('v', i + 1); a.href = '?' + q.toString(); if (i + 1 === V) a.className = 'on'; bar.appendChild(a); });
  var loaded = 0, need = 4; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.onload = function () { loaded++; go(); }; im.onerror = function () { UPG.errors.push('could not load deck-' + k); }; im.src = '../chest/deck-' + k + '.png'; IMG[k] = im; });
  var fontsOk = false, peopleOk = false;
  document.fonts.load("26px 'Jersey 25'").then(function () { fontsOk = true; go(); }, function () { fontsOk = true; go(); });
  if (window.PEOPLE) PEOPLE.ready(function () { peopleOk = true; go(); }); else peopleOk = true;
  var started = false, t0 = 0, frozen = null;
  function go() { if (started || loaded < need || !fontsOk || !peopleOk) return; started = true;
    N = GENOME.names; BASEG = GENOME.parse(GENOME.seeds[0]); buildBack();
    /* calibrate the word size so a capital is ~18 art px tall (72 screen px; brief: 64-80) */
    for (var px = 16; px < 48; px++) { if (glyph('EPIC', px).h >= 18) { WPX = px; break; } }
    F = [V1, V2, V3, V4, V5][V - 1]();
    F.freezes.sort(function (a, b) { return a[0] - b[0]; });
    UPG.len = wallLen() * SPEED;
    UPG.t = function () { return frozen !== null ? frozen : (performance.now() - t0) % (UPG.len + 1200); };
    UPG.seek = function (ms) { frozen = ms; render(ms); return ms; };
    UPG.render = function (ms) { render(ms); };
    UPG.play = function () { frozen = null; t0 = performance.now(); };
    UPG.beats = function () { return F.beats.map(function (b) { return { name: b[0], ms: R(a2w(b[1]) * SPEED) }; }); };
    UPG.freezes = function () { return F.freezes.map(function (f) { return { at: R(a2w(f[0]) * SPEED), ms: R(f[1] * SPEED) }; }); };
    UPG.wordPx = WPX;
    var qt = Q.get('t'); if (qt !== null) { UPG.seek(+qt); } else { t0 = performance.now(); }
    view.addEventListener('click', function () { UPG.play(); });
    (function loop() { if (frozen === null) render(UPG.t()); requestAnimationFrame(loop); })();
    UPG.ready = true; }
})();
