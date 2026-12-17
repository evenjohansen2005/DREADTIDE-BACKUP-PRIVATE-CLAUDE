/* THE CLIMB in motion (brief 130, experiment E17). Opus 5.5 helper, 2026-12-16. The headline of the reveal (owner 172), built from atlas/CLIMB.md.
   ONE chest climbs COMMON -> ... -> MYTHICAL in steps (CHARGE -> PULSE -> BURST -> NAME -> SETTLE); each rung ADDS to the SAME chest; the climb ends by the light
   sinking back into the lid opening (or CALAMITY breaking the template). ?v=1 LUCK FIRST, 2 STORM DURING, 3 TAP TO CLIMB; ?case=zero|two|dream|calamity;
   ?speed=1.5; ?clean=1; ?t=<ms>; V3: ?tap=<ms> scripts the taps (else click; auto after 1.5 s).
   window.CLIMB = { ready, v, kase, len, t(), seek(ms), render(ms), play(), beats(), freezes(), errors }. Every frame is a pure function of the time (and the taps).
   Engine copied from ../upgrade/upgrade.js (brief 121; not edited there). Reuses READ ONLY: ../chest/deck-*.png, ../chest/evo/chestbig.js (CHESTBIG.bake), ../../../shared/people.js. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var V = Math.max(1, Math.min(3, parseInt(Q.get('v') || '1', 10) || 1));
  var SPEED = Math.max(0.25, parseFloat(Q.get('speed') || '1') || 1);
  if (Q.get('clean') === '1') document.getElementById('wrap').classList.add('clean');
  var AW = 320, AH = 180, M = 8, FW = AW + 2 * M, FH = AH + 2 * M;
  var R = Math.round, PI = Math.PI;
  var UPG = window.CLIMB = { ready: false, v: V, speed: SPEED, errors: [] };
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
  function wordCv(str, px, col, ink, thick) { var k = str + px + col + (ink || '') + (thick ? 'T' : ''); if (WORDC[k]) return WORDC[k]; var G = glyph(str, px), O = thick ? 1 : 0, W = G.w + 5 + 2 * O, H = G.h + 6 + 2 * O, c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    function on(x, y) { return x >= 0 && y >= 0 && x < G.w && y < G.h && G.m[y * G.w + x] === 1; }
    var INK = hx(ink || '#0A0612'), SH = hx('#05030A'), C0 = hx(col), CH = hx(mix(col, '#ffffff', 0.55)), CD = hx(mix(col, '#200818', 0.3));
    function near(x, y, r) { for (var a = -r; a <= r; a++) for (var b = -r; b <= r; b++) if ((a || b) && on(x + a, y + b)) return true; return false; }
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var gx = x - 2 - O, gy = y - 2 - O, i = (y * W + x) * 4, c3 = null;
      if (on(gx, gy)) c3 = gy < G.h * 0.28 ? CH : gy > G.h * 0.74 ? CD : C0;
      else if (near(gx, gy, 1 + O)) c3 = INK;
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
      var ic = o.inCol || '#000000', il = o.inCol ? 0.14 : 0; g.fillStyle = St.ink; g.fillRect(ix0 - 1, iy - 1, iw + 2, ih + 1); g.fillStyle = wh ? '#FFF8EC' : mix('#3a2214', ic, il); g.fillRect(ix0, iy, iw, ih);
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
     THE CLIMB (atlas/CLIMB.md). ONE chest, baked once; every rung ADDS layers to it (cumulative), never swaps it.
     Step = CHARGE (light drawn INTO the seams, strain, the odds line pulses) -> PULSE (outline flash + light burst, hit-stop) -> BURST (the new colour floods
     out of the seams, aura grows) -> NAME (the word, after the colour) -> SETTLE (breathing; LUCK and the next odds update).
     No step: CHARGE, the light sinks back gently, and that release becomes the lid opening (the weapon's light rises; stop there).
     ===================================================================================================== */
  var CASE = Q.get('case') || 'dream'; if (['zero', 'two', 'dream', 'kraken', 'calamity'].indexOf(CASE) < 0) CASE = 'dream';
  var TAPQ = Q.get('tap'), TAPDELAY = TAPQ !== null ? Math.max(0, +TAPQ) : null;   // V3: a scripted tap this many ms after the prompt (dumps); none = wait for a click, auto after 1500
  var LN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'], LC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63'];
  var CALC = { navy: '#0B1026', teal: '#19D3C5', foam: '#E8FFF9' };
  var CHG = [0, 600, 750, 950, 1200, 1500, 1500], NAMEH = [800, 900, 1000, 1150, 1300, 1500], BST = [0, 420, 480, 560, 650, 760], FRZ = [60, 60, 70, 90, 110, 120], SHK = [0, 1, 2, 2, 3, 3];
  /* the real chance of one more step, P(up from k) at LUCK L (tools/climb-sim.py, chain-sim tables as of 2026-12-16) */
  var HZ = { 1: [0.4501, 0.3335, 0.1339, 0.055, 0.095, 0.0476], 2: [0.6342, 0.4365, 0.2131, 0.1072, 0.094, 0.0185], 3: [0.7361, 0.5074, 0.2776, 0.1552, 0.0942, 0.0106], 4: [0.8, 0.5624, 0.3331, 0.199, 0.0946, 0.0071],
    6: [0.8428, 0.6476, 0.3791, 0.2138, 0.1084, 0.0066], 8: [0.8784, 0.7044, 0.4135, 0.2251, 0.1193, 0.0062], 12: [0.9325, 0.7762, 0.4638, 0.242, 0.1362, 0.0058], 16: [0.9713, 0.8201, 0.5003, 0.2548, 0.1494, 0.0055],
    24: [1, 0.8651, 0.5555, 0.2788, 0.1641, 0.0055], 32: [1, 0.8907, 0.5972, 0.3011, 0.1702, 0.006], 48: [1, 0.9291, 0.6545, 0.3342, 0.179, 0.0068], 64: [1, 0.9572, 0.6934, 0.3589, 0.1855, 0.0075], 100: [1, 1, 0.7496, 0.3988, 0.196, 0.0085],
    1000: [1, 1, 1, 0.598, 0.2437, 0.0345], 2000: [1, 1, 1, 0.7063, 0.3103, 0.0479], 4000: [1, 1, 1, 0.8305, 0.3871, 0.0661], 6000: [1, 1, 1, 0.9067, 0.4358, 0.0795], 10000: [1, 1, 1, 1, 0.5, 0.1], 20000: [1, 1, 1, 1, 0.5263, 0.19], 40000: [1, 1, 1, 1, 0.5789, 0.3455] };
  function hz(L, k) { var best = 1; Object.keys(HZ).map(Number).forEach(function (q) { if (q <= L) best = q; }); return HZ[best][k]; }
  function oddsTxt(p) { if (p >= 0.999) return 'CERTAIN'; if (p >= 0.5) { var c = [[0.5, '1 in 2'], [0.6, '3 in 5'], [0.8, '4 in 5'], [0.9, '9 in 10']], best = c[0]; c.forEach(function (q) { if (Math.abs(q[0] - p) < Math.abs(best[0] - p)) best = q; }); return best[1]; } return '1 in ' + Math.max(2, R(1 / p)); }
  /* CLIMB.md 3b (his 175): EVERY chest starts at COMMON; the chest's LUCK makes the steps below its floor CERTAIN (they fly by with momentum, each still named), then it slows for the real gambles */
  var CHESTS = [{ seed: 0, name: 'REGULAR CHEST', luck: 1, metal: 'iron' }, { seed: 1, name: 'GOLD CHEST', luck: 4, metal: 'gold' }, { seed: 4, name: 'DEEP-SEA CHEST', luck: 1000, metal: 'iron' }, { seed: 5, name: "KRAKEN'S CHEST", luck: 10000, metal: 'gold' }];
  var CS = { zero: { c: 0, start: 0, to: 0 }, two: { c: 1, start: 0, to: 2 }, dream: { c: 2, start: 0, to: 5 }, kraken: { c: 3, start: 0, to: 6 }, calamity: { c: 3, start: 5, to: 6 } }[CASE];
  CS.chest = CHESTS[CS.c]; CS.luck = CS.chest.luck; CS.cal = CS.to === 6; CS.steps = Math.min(CS.to, 5) - CS.start;
  var CHEST_NAME = CS.chest.name;
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------------- the plan (anim ms): a pure function of the tap delays ---------------- */
  var PLAN = null, DELAYS = [];
  function build() { var P = { steps: [], luck: [], strikes: [], freezes: [], shakes: [], beats: [], reach: {} }, t, L = CS.luck, r = CS.start, i;
    for (i = 0; i <= CS.start; i++) P.reach[i] = -1e9;   // rungs the chest arrives with are on from the start
    P.land = 420; P.freezes.push([P.land + 33, 60]); P.shakes.push({ a: P.land + 33, amp: 2, dur: 260, dx: 1, dy: 0.4 }); P.beats.push(['the chest lands', P.land]);
    t = P.land + 260;
    if (CS.luck > 1) { var la = V === 1 ? P.land + 40 : P.land + 220; P.luck.push({ a: la, from: 1, to: CS.luck, tag: CHEST_NAME }); P.beats.push([CHEST_NAME + ' x' + fmt(CS.luck) + ' flies into LUCK', la]); t = Math.max(t, la + 640); }
    P.startWord = t; P.beats.push([LN[r] + ' (start) word', t]); t += NAMEH[r] - 250;
    var nCert = 0, nGamble = 0;
    for (i = 0; i < CS.steps; i++) { var to = r + 1, cert = hz(L, r) >= 0.999;
      if (V === 2 && !cert) { var ns = Math.min(3, nGamble + 1), gaps = [0, 700, 450]; t += 250;
        for (var s = 0; s < ns; s++) { if (s) t += gaps[s]; var nl = L * 2; P.strikes.push({ a: t, k: to, n: P.strikes.length });
          P.luck.push({ a: t + 120, from: L, to: nl, tag: 'THUNDERSTRUCK' }); P.freezes.push([t + 33, 70]); P.shakes.push({ a: t + 33, amp: 2 + s, dur: 260, dx: 1, dy: 0.4 }); P.beats.push(['thunder strike (LUCK x' + fmt(nl) + ')', t]); L = nl; }
        t += 450; }
      var st = { r: to, from: r, L: L, p: hz(L, r), S: t, cert: cert }, chg = cert ? Math.max(220, 420 - 70 * nCert) : CHG[to]; st.chg = chg; P.beats.push(['charge -> ' + LN[to] + ' (' + oddsTxt(st.p) + ')', t]); t += chg;
      if (V === 3 && !cert) { st.prompt = t; var d = DELAYS[i] !== undefined ? DELAYS[i] : (TAPDELAY !== null ? TAPDELAY : 1500); st.tap = t + d; P.beats.push(['TAP (' + LN[to] + ')', st.tap]); t = st.tap + 220; }
      else if (V === 3) { st.tap = t - 180; }   // a certain step: the crew heave on their own
      if (to >= 4 && !cert) { P.freezes.push([t - 33, 200]); st.held = t - 33; }   // a real gamble at LEGENDARY+: the hit-stop BEFORE the burst (a held breath)
      st.P = t; P.reach[to] = t; P.freezes.push([t + 33, cert ? 40 : FRZ[to]]); if (!cert) P.shakes.push({ a: t + 33, amp: SHK[to], dur: cert ? 220 : 300 + 70 * to, dx: 1, dy: 0.35 });
      st.B = cert ? 320 : BST[to]; st.W = t + 66 + R(st.B * 0.8); st.Wend = st.W + (cert ? Math.max(720, 860 - 40 * nCert) : NAMEH[to]); P.beats.push(['PULSE ' + LN[to] + (cert ? ' (certain)' : ''), t]); P.beats.push([LN[to] + ' word', st.W]);
      t = cert ? st.Wend - 260 : st.Wend + 150; if (cert) nCert++; else nGamble++; P.steps.push(st); r = to; }
    var e = { r: r, L: L, S: t, p: hz(L, Math.min(r, 5)) };
    if (CS.cal) { e.cal = 1; e.chg = 1500; e.brk = t + 1500; P.beats.push(['charge -> CALAMITY (' + oddsTxt(e.p) + ')', t]); P.beats.push(['the BREAK: the light goes out', e.brk]); P.beats.push(['dark, silence held (planned)', e.brk + 750]); P.beats.push(['the sea opens', e.brk + 1500]); P.len = e.brk + 3300; }
    else { e.chg = R(Math.max(700, CHG[r + 1] * 0.85)); P.beats.push(['last charge -> ' + LN[r + 1] + ' (' + oddsTxt(e.p) + ')', t]); var tt = t + e.chg;
      if (V === 3) { e.prompt = tt; var d2 = DELAYS[CS.steps] !== undefined ? DELAYS[CS.steps] : (TAPDELAY !== null ? TAPDELAY : 1500); e.tap = tt + d2; tt = e.tap + 220; P.beats.push(['TAP (opens it)', e.tap]); }
      e.sink = tt; e.open = e.sink + 420; e.openEnd = e.open + 760; P.beats.push(['no step: the light sinks back', e.sink]); P.beats.push(['the lid opens, ' + LN[r] + ' light rises', e.open]); P.len = e.openEnd + 1500; }
    P.end = e; P.freezes.sort(function (a, b) { return a[0] - b[0]; }); return P; }

  /* ---------------- the chest: ONE bake for the whole climb ---------------- */
  var CH = null;
  function bakeClimbChest() { var seed = GENOME.parse(GENOME.seeds[CS.chest.seed]), big = V === 3 ? { w: 12, h: 8 } : { w: 20, h: 15 };
    var St = bakeStage(Object.assign(seed, big, { lidR: 5, lock: ix('lock', 'gem eye'), auraCol: ix('col', 'COMMON'), aura: 0, handle: 1 }));
    var gold = CS.chest.metal === 'gold', bx0 = R((St.lw - St.w) / 2) - 2; St.mLid = maskOf(St.lid, gold, 0, St.lw); St.mBody = maskOf(St.body, gold, bx0, bx0 + St.w + 4); return St; }
  function maskOf(cv, gold, xa, xb) { var m = mk(cv.width, cv.height), g = m.getContext('2d'), src = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height), im = g.createImageData(cv.width, cv.height), d = src.data, o = im.data, n = 0;
    for (var i = 0; i < d.length; i += 4) { var px = (i / 4) % cv.width; if (px < xa || px >= xb) continue; var r0 = d[i], g0 = d[i + 1], b0 = d[i + 2], on = d[i + 3] > 0 && (gold ? (r0 > 165 && g0 > 100 && r0 - b0 > 90) : (Math.abs(r0 - g0) < 16 && Math.abs(g0 - b0) < 22 && r0 > 66 && r0 < 200));
      if (on) { o[i] = o[i + 1] = o[i + 2] = 255; o[i + 3] = 255; n++; } } g.putImageData(im, 0, 0); return m; }
  var RECOL = {};
  function recol(cv, mask, col, key) { if (RECOL[key]) return RECOL[key]; var o = mk(cv.width, cv.height), g = o.getContext('2d'), src = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, mk2 = mask.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, im = g.createImageData(cv.width, cv.height), d = im.data;
    var ramp = [mix(col, '#0a0612', 0.6), mix(col, '#0a0612', 0.25), col, mix(col, '#ffffff', 0.5)].map(hx);
    for (var i = 0; i < src.length; i += 4) { if (!mk2[i + 3]) continue; var l = (0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]) / 255, c = ramp[l < 0.45 ? 0 : l < 0.62 ? 1 : l < 0.82 ? 2 : 3]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); return (RECOL[key] = o); }
  /* the chest's own straps (gold trim / iron) take the rung's colour: re-lit metal laid over the same bake, plus a soft glow */
  function bandGlow(o, col, a, r) { if (a <= 0.004 || o.open) return; var St2 = Object.assign({}, CH, { lid: recol(CH.lid, CH.mLid, col, 'l' + r), body: recol(CH.body, CH.mBody, col, 'b' + r) });
    X.save(); X.globalAlpha = clamp(a, 0, 1); drawChest(St2, Object.assign({}, o, { white: 0, body: null })); X.restore();
    XM.setTransform(1, 0, 0, 1, M, M); XM.clearRect(-M, -M, FW, FH); drawChest(St2, Object.assign({}, o, { white: 0, body: null }), XM); XM.setTransform(1, 0, 0, 1, 0, 0);
    XM.globalCompositeOperation = 'source-in'; XM.fillStyle = rgba(col, 0.25 * a); XM.fillRect(0, 0, FW, FH); XM.globalCompositeOperation = 'source-over'; add(function () { X.drawImage(TMP, -M, -M); }); }
  /* the silhouette ring (a 1-2 art px outline around the chest as drawn now): rim light per rung, and the white OUTLINE flash at a pulse (never a fill) */
  var RING = mk(FW, FH), XR = RING.getContext('2d'), WALL = mk(FW, FH), XW = WALL.getContext('2d');
  function ring(o, col, a, w) { if (a <= 0.004) return; XM.setTransform(1, 0, 0, 1, M, M); XM.clearRect(-M, -M, FW, FH); drawChest(CH, Object.assign({}, o, { white: 1 }), XM); XM.setTransform(1, 0, 0, 1, 0, 0);
    XR.globalCompositeOperation = 'source-over'; XR.clearRect(0, 0, FW, FH); for (var dx = -w; dx <= w; dx++) for (var dy = -w; dy <= w; dy++) if ((dx || dy) && Math.abs(dx) + Math.abs(dy) <= w) XR.drawImage(TMP, dx, dy);
    XR.globalCompositeOperation = 'destination-out'; XR.drawImage(TMP, 0, 0); XR.globalCompositeOperation = 'source-in'; XR.fillStyle = rgba(col, a); XR.fillRect(0, 0, FW, FH); XR.globalCompositeOperation = 'source-over';
    add(function () { X.drawImage(RING, -M, -M); }); }
  /* the lock gem, re-lit in the rung's colour (painted over the baked eye: a 5-tone pixel gem) */
  function gem(G, col, k, ta) { var x = G.eye.x, y = G.eye.y, d = mix(col, '#0a0612', 0.55), m = col, l = mix(col, '#ffffff', 0.4);
    disc(x, y, 5.6, '#0A0503', X, 0.72); disc(x, y, 4.6, d, X, 0.72); disc(x - 0.5, y - 0.4, 3.6, m, X, 0.72); disc(x - 1.4, y - 1, 1.8, l, X, 0.72); rect(x - 2, y - 2, 1, 1, '#ffffff'); rect(x, y - 1, 1, 3, '#0A0503');
    pool(x, y, (10 + 8 * k) * (1 + 0.08 * Math.sin(ta / 170)), col, 0.4 + 0.3 * k); }

  /* ---------------- the state at anim time ta ---------------- */
  function since(r, ta) { var a = PLAN.reach[r]; return a === undefined ? -1 : ta - a; }
  function rungAt(ta) { var r = CS.start, prev = CS.start, st = null; PLAN.steps.forEach(function (s) { if (ta >= s.P) { prev = r; r = s.r; st = s; } }); return { r: r, prev: prev, st: st, u: st ? span(ta, st.P + 33, st.P + 33 + st.B) : 1 }; }
  function luckAt(ta) { var v = CS.luck > 1 && PLAN.luck.length ? 1 : CS.luck, tick = 0; PLAN.luck.forEach(function (e) { if (ta >= e.a + 500) { v = e.to; if (ta < e.a + 760) tick = 1 - (ta - e.a - 500) / 260; } }); return { v: v, tick: tick }; }
  function chargeAt(ta) { var c = null; PLAN.steps.forEach(function (s) { if (ta >= s.S && ta < s.P) c = { s: s, u: span(ta, s.S, s.S + CHG[s.r]), to: s.r }; });
    var e = PLAN.end; if (ta >= e.S && ta < (e.cal ? e.brk : e.sink)) c = { s: e, u: span(ta, e.S, e.S + e.chg), to: e.r + 1, end: 1 }; return c; }

  /* ---------------- world layers ---------------- */
  var SEA = { d: '#2e1e40', m: '#4a3058', l: '#64466e', h: '#8a6488', f: '#e2d6e4', fh: '#f8f2f6', fs: '#a090b0' };
  function seaRise(ta, k) { if (k <= 0) return; var lv = lerp(60, 30, eo(k)), surf = []; for (var x = -M; x <= AW + M; x += 4) surf.push([x, lv + Math.sin(x / 11 + ta / 240) * 2 + Math.sin(x / 5 - ta / 170) * (1 + 3 * k)]);
    fillPoly(surf.concat([[AW + M, 112], [-M, 112]]), SEA.m); fillPoly(surf.map(function (p) { return [p[0], p[1] + 4]; }).concat([[AW + M, 112], [-M, 112]]), rgba(SEA.d, clamp(k * 1.5, 0, 1)));
    surf.forEach(function (p, i) { disc(p[0], p[1], (2 + (i % 3 === 0 ? 1.5 : 0)) * clamp(k * 2, 0, 1), i % 2 ? SEA.f : SEA.fs); });
    for (var w = 0; w < 4; w++) { var ph = ((ta / 1400) + w * 0.27) % 1, wx = 20 + w * 85 + Math.sin(w * 3) * 20, h = 26 * Math.sin(PI * ph) * k; if (h < 2) continue;
      fillPoly([[wx - 30, lv + 4], [wx - 6, lv - h], [wx + 10, lv - h + 3], [wx + 34, lv + 4]], SEA.l); disc(wx - 4, lv - h + 1, 4, SEA.f); disc(wx + 4, lv - h + 2, 3, SEA.fh); } }
  function bgLightning(ta, k) { if (k <= 0) return; var f = Math.floor(ta / 33), per = 26, ph = f % per; if (ph > 1) return; var n = Math.floor(f / per), x = 40 + hash(n, 3) * 240, P = [[x, -M]];
    for (var i = 1; i < 6; i++) P.push([x + (hash(n, i + 4) - 0.5) * 30, i * 11]); add(function () { path(P, 5, rgba('#FF7AA0', 0.35)); }); path(P, 3, '#FFD6E2'); pool(x, 10, 50, '#FF2E63', 0.25); }
  function backRays(G, col, k, n, ta) { if (k <= 0) return; for (var i = 0; i < n; i++) { var a = i * 2 * PI / n + ta / 4000; beam(G.cx, G.by, a, 170, 3, 10 + 10 * k, col, 0.11 * k); } }
  function coins(ta, t0, G, k) { if (t0 < 0) return; var age0 = ta - t0; for (var i = 0; i < 56; i++) { var born = i * 55; if (age0 < born) break; var a = (age0 - born) / 1000, side = hash(i, 1) < 0.5 ? -1 : 1;
      var q = at({ x: G.cx + (hash(i, 2) - 0.5) * 24, y: G.by - G.lift - 2, vx: side * (20 + 70 * hash(i, 3)), vy: -(150 + 90 * hash(i, 4)), g: 420 }, a), fl = FY0 + 2 + R(hash(i, 5) * 26);
      if (q[1] > fl && a > 0.3) q[1] = fl; var spin = Math.floor(ta / 70 + i) % 3; rect(q[0], q[1], spin === 1 ? 1 : 3, 2, '#eca422'); if (spin !== 1) { rect(q[0], q[1], 1, 1, '#fff4b0'); rect(q[0] + 2, q[1] + 1, 1, 1, '#a05a08'); } } }
  function letterbox(k) { if (k <= 0) return; var h = R(14 * eo(k)); XT.fillStyle = '#05030A'; XT.fillRect(0, 0, AW, h); XT.fillRect(0, AH - h, AW, h); }

  /* ---------------- the UI on the unshaken layer: LUCK counter (plain, replaceable: brief 127 makes the real one), the odds line, the rarity word, TAP ---------------- */
  function luckCol(v) { return v >= 10000 ? CALC.teal : v >= 100 ? LC[5] : v >= 30 ? LC[4] : v >= 10 ? LC[3] : v >= 4 ? LC[2] : v >= 2 ? LC[1] : LC[0]; }
  function clover(x, y, col) { var d = mix(col, '#0a0612', 0.5); [[0, -3], [-3, 0], [3, 0], [0, 3]].forEach(function (o) { disc(x + o[0], y + o[1], 2.6, '#0A0612', XT); }); [[0, -3], [-3, 0], [3, 0], [0, 3]].forEach(function (o) { disc(x + o[0], y + o[1], 1.9, col, XT); });
    XT.fillStyle = d; XT.fillRect(x, y + 2, 1, 5); XT.fillStyle = mix(col, '#ffffff', 0.5); XT.fillRect(x - 1, y - 4, 1, 1); }
  function blitWord(str, px, col, cx, cy, thick, g) { var c = wordCv(str, px, col, null, thick); (g || XT).drawImage(c, R(cx - c.width / 2), R(cy - c.height / 2)); return c; }
  function ui(ta, w) { var lk = luckAt(ta), r = rungAt(ta), my = since(5, ta), shake = my >= 0 && !PLAN.end.cal ? (Math.floor(ta / 50) % 2 ? 1 : -1) : (PLAN.end.cal && ta < PLAN.end.brk ? (Math.floor(ta / 50) % 2 ? 1 : -1) : 0), dark = PLAN.end.cal && ta >= PLAN.end.brk;
    if (!dark) { var col = luckCol(lk.v), px = 13 + R(5 * lk.tick), c = blitWord('LUCK x' + fmt(lk.v), px, col, AW / 2 + 6 + shake, 12); clover(R(AW / 2 + 6 - c.width / 2 - 8) + shake, 12, col); }
    /* the cause pops near the chest and flies into the counter */
    PLAN.luck.forEach(function (e) { var d = ta - e.a; if (d < 0 || d >= 520) return; var u = eio(span(d, 180, 500)), y = lerp(52, 12, u), k = d < 60 ? 0.6 : d < 100 ? 1.15 : 1 - 0.4 * u;
      var lbl = e.tag + ' x' + fmt(e.tag === 'THUNDERSTRUCK' ? (e.to / e.from) : e.to); blitWord(lbl, R(12 * k), e.tag === 'THUNDERSTRUCK' ? '#CFE0FF' : '#FFD23C', AW / 2, y); });
    /* the odds line: before every pulse, the truth; it pulses while the chest charges */
    var ch = chargeAt(ta), showOdds = null; if (ch) showOdds = ch; else { var nx = null; PLAN.steps.forEach(function (s) { if (!nx && ta < s.S && ta >= s.S - 700) nx = { s: s, u: 0, to: s.r }; }); var e = PLAN.end; if (!nx && ta < e.S && ta >= e.S - 700) nx = { s: e, u: 0, to: e.r + 1, end: 1 }; showOdds = nx; }
    if (showOdds && showOdds.to <= 6) { var sx = showOdds.s, pr = ch ? (Math.floor(ta / lerp(260, 90, ch.u)) % 2) : 0, tc = showOdds.to === 6 ? CALC.teal : LC[showOdds.to], base = pr ? '#FFFFFF' : '#F4ECD8';
      var a = wordCv('NEXT', 11, base), b = wordCv(LN[showOdds.to], 11, tc), cc = wordCv(oddsTxt(sx.p), 11, base), tw = a.width + b.width + cc.width + 8, x0 = R(AW / 2 - tw / 2), yy = 171;
      XT.drawImage(a, x0, yy - R(a.height / 2)); XT.drawImage(b, x0 + a.width + 4, yy - R(b.height / 2)); XT.drawImage(cc, x0 + a.width + b.width + 8, yy - R(cc.height / 2)); }
    /* the rarity word, AFTER the colour; bigger per rung, a thick outline from LEGENDARY */
    var WS = [14, 15, 16, 17, 20, 22];
    function wordAt(k, t0, t1) { if (ta < t0 || ta >= t1 + 100) return; var a = ta - t0, b = ta - t1, s = a < 33 ? 0.5 : a < 66 ? 1.25 : a < 100 ? 1.1 : 1; if (b >= 0) s = b < 33 ? 1.08 : b < 66 ? 0.7 : 0.4;
      blitWord(LN[k], R(WPXOF(WS[k]) * s), LC[k], AW / 2, 150, k >= 4); }
    wordAt(CS.start, PLAN.startWord, PLAN.startWord + NAMEH[CS.start]); PLAN.steps.forEach(function (s) { wordAt(s.r, s.W, s.Wend); });
    /* V3: TAP! on the chest */
    if (V === 3) { [].concat(PLAN.steps, [PLAN.end]).forEach(function (s) { if (s.prompt === undefined || ta < s.prompt || ta >= s.tap) return; var big = Math.floor((ta - s.prompt) / 220) % 2; blitWord('TAP!', big ? 17 : 15, '#F4ECD8', AW / 2, 60); }); } }

  /* ---------------- V2's storm: the clouds and the strike (the 121 craft, fat bolts, no white fill) ---------------- */
  var PUFFS = []; for (var pi = 0; pi < 18; pi++) PUFFS.push([-30 + pi * 22 + hash(pi, 1) * 10, 4 + hash(pi, 2) * 14, 15 + hash(pi, 3) * 11]);
  function storm(ta, G) { if (V !== 2 || !PLAN.strikes.length) return; var a0 = PLAN.strikes[0].a - 700, last = PLAN.strikes[PLAN.strikes.length - 1].a, out = span(ta, last + 900, last + 1700), back = 0;
    PLAN.strikes.forEach(function (s) { if (ta >= s.a - 700 && ta < s.a + 900) back = 1; }); var k = 0; PLAN.strikes.forEach(function (s) { k = Math.max(k, span(ta, s.a - 700, s.a - 300) * (1 - span(ta, s.a + 500, s.a + 1100))); }); if (k <= 0) return;
    var y0 = lerp(-60, 0, eo(k)), cols = ['#0c0e18', '#161b2a', '#232b40', '#34405c'];
    [[0, 0, 1.05, 0], [0, 3, 1, 1], [-3, -3, 0.62, 2], [-5, -5, 0.32, 3]].forEach(function (Ly) { PUFFS.forEach(function (p) { disc(p[0] + Ly[0], y0 + p[1] + Ly[1], p[2] * Ly[2], cols[Ly[3]], X, 0.62); }); });
    PLAN.strikes.forEach(function (s, i) { var d = ta - s.a, bx = FX0 + (hash(i, 31) - 0.5) * 60, hx2 = G.cx + R((hash(i, 32) - 0.5) * 26), hy = G.top + 2;
      if (d >= -240 && d < 0) { var c = 1 + d / 240; pool(bx, y0 + 18, 20 + 40 * c, '#B8C6FF', 0.5 * c, 0.55); for (var l = 0; l < 3; l++) rect(hx2 + (hash(i, l + 50) - 0.5) * 26, hy - (d + 240) / 240 * 12, 2, 3, '#c8d6ff'); }
      if (d >= 0 && d < 33) { var P2 = [[bx, y0 + 12]]; for (var j = 1; j < 7; j++) P2.push([lerp(bx, hx2, j / 7) + (hash(i, j) - 0.5) * 22 * (1 - Math.abs(j / 7 - 0.5)), lerp(y0 + 12, hy, j / 7)]); P2.push([hx2, hy]);
        add(function () { path(P2, 11, rgba('#7f8cff', 0.35)); }); path(P2, 5, '#c8d6ff'); path(P2, 3, '#ffffff'); }
      if (d >= 33 && d < 150) star(hx2, hy, 13 * (1 - (d - 33) / 160), 6, rgba('#dfe8ff', 1 - (d - 33) / 117), d / 300);
      if (d >= 33) sparks(ta, s.a + 33, 12, hx2, hy, '#dfe8ff', 110, 420, i * 5 + 1);
      if (d >= 33 && d < 900) { var fa = Math.floor(ta / 66); for (var q = 0; q < 3; q++) { if (hash(fa, q + i * 7) < 0.35) continue; var sd2 = hash(fa, q) < 0.5 ? -1 : 1, ax = G.cx + sd2 * (G.dw / 2 - 3), ay = G.by + 4 + hash(fa, q + 3) * (G.dh - 10), PA = [[ax, ay]];
          for (var jj = 1; jj < 5; jj++) PA.push([ax + sd2 * (2 + jj * 3), ay + (hash(fa, q * 9 + jj) - 0.5) * 10]); path(PA, 2, '#9fc0ff'); path(PA, 1, '#eaf4ff'); } } }); }

  /* ---------------- the crew: bystanders (V1, V2) who turn to look at LEGENDARY; V3's pryers who heave on every tap ---------------- */
  var CREW = null;
  function bystanders(ta) { if (V === 3) return; var lg = since(4, ta), my = since(5, ta); [[CREW.a, 34, 1], [CREW.b, 288, -1]].forEach(function (c) { var face = c[2], anim = 'idle', tick = Math.floor(ta / 110), turned = lg >= 200;
      if (!turned) face = -face; else if (lg < 500) { anim = 'hit'; tick = 1; } if (my >= 300) { anim = 'victory'; tick = Math.floor((my - 300) / 100); }
      PEOPLE.draw(X, c[0], c[1], FY0 + 6, { size: 'stage', anim: anim, tick: tick, flip: face < 0, noWeapon: true }); }); }
  function pryers(ta, G, front) { if (V !== 3) return; var hv = 0, s0 = null; [].concat(PLAN.steps, [PLAN.end]).forEach(function (s) { if (s.tap === undefined) return; var d = ta - s.tap; if (d >= -80 && d < 420) { s0 = s; hv = d < 0 ? -(d + 80) / 80 : d < 120 ? lerp(-1, 1, d / 120) : d < 300 ? 1 : 1 - (d - 300) / 120; } });
    var ready = chargeAt(ta), jit = ready && ready.u > 0.4 ? (Math.floor(ta / 45) % 2) : 0, lg = since(4, ta), my = since(5, ta), opened = PLAN.end.open !== undefined && ta >= PLAN.end.open + 200;
    [[CREW.a, -1], [CREW.b, 1]].forEach(function (Mm) { var side = Mm[1], fx = FX0 + side * (G.dw / 2 + 18) + side * R(3 * Math.max(0, -hv)) + jit, anim = hv > 0.3 ? 'crouch' : hv < -0.3 ? 'windup' : 'idle', tick = anim === 'idle' ? Math.floor(ta / 110) : 2;
      if (opened || my >= 300) { anim = 'victory'; tick = Math.floor(ta / 100); } else if (lg >= 0 && lg < 400) { anim = 'hit'; tick = 1; }
      var hand = [fx - side * 10, FY0 - 30 + R(10 * hv) - (anim === 'windup' ? 6 : 0)], tip = [G.cx + side * (G.dw / 2 - 6), G.by - 1 - G.lift];
      if (!front) { PEOPLE.draw(X, Mm[0], fx, FY0, { size: 'stage', anim: anim, tick: tick, flip: side > 0, noWeapon: true }); return; }
      if (!opened && anim !== 'victory') { seg(hand[0], hand[1], tip[0], tip[1], 4, '#0a0a12'); seg(hand[0], hand[1], tip[0], tip[1], 2, '#5a606c'); seg(hand[0], hand[1] - 1, tip[0], tip[1] - 1, 1, '#9aa0aa'); } });
    return hv; }

  /* ---------------- the frame ---------------- */
  function drawClimb(ta) {
    var RG = rungAt(ta), r = RG.r, col = LC[r], ch = chargeAt(ta), E = PLAN.end, cal = E.cal, brk = cal ? ta - E.brk : -1;
    var ep = since(3, ta), lg = since(4, ta), my = since(5, ta), kEp = ep < 0 ? 0 : eo(span(ep, 0, 600)), kLg = lg < 0 ? 0 : eo(span(lg, 0, 500)), kMy = my < 0 ? 0 : eo(span(my, 0, 900));
    var drain = brk >= 0 ? 1 - eio(span(brk, 0, 750)) : 1, sinkK = E.sink !== undefined ? 1 - 0.55 * eio(span(ta, E.sink, E.sink + 520)) : 1;
    /* world */
    X.drawImage(BACK, -M, -M); seaRise(ta, kMy * drain); if (drain > 0.5) bgLightning(ta, kMy);
    /* the sky answers each burst in the rung's colour (Starr Drops floods the whole screen; here only the sky, and it settles back to a faint wash: R3) */
    PLAN.steps.forEach(function (st) { var d = ta - st.P; if (d < 0 || d > 6000) return; var k3 = d < 160 ? eo(d / 160) : 1 - eio(span(d, 160, 2600)) * 0.75; PLAN.steps.forEach(function (o2) { if (o2.P > st.P && ta >= o2.P) k3 *= 1 - span(ta, o2.P, o2.P + 240); }); if (k3 <= 0) return;
      rect(-M, -M, FW, 100 + M, rgba(LC[st.r], (0.1 + 0.05 * st.r) * k3 * drain)); });
    X.drawImage(FRONT, -M, -M);
    var dark = 0.12 + 0.2 * kEp + 0.1 * kLg + 0.06 * kMy; rect(-M, -M, FW, FH, rgba('#0A0820', dark)); if (kMy > 0) rect(-M, -M, FW, FH, rgba(LC[5], 0.08 * kMy * drain));
    /* the chest's motion */
    var o = { dx: 0, dy: 0, sx: 0, sy: 0, lift: 0 }, land = ta - PLAN.land;
    if (land < 0) { o.dy = -R(150 * (1 - ei(span(ta, 0, PLAN.land)))); }
    else if (land < 33) { o.sx = 6; o.sy = -5; } else if (land < 66) { o.sx = -3; o.sy = 3; } else if (land < 100) { o.sx = 2; o.sy = -1; }
    if (ch) { var u = ch.u, per = lerp(420, 140, u), ph = Math.floor(ta / (per / 2)) % 2; if (u > 0.15) { o.sx += ph ? 1 : -1; o.sy += ph ? -1 : 1; } if (u > 0.6) o.dx += Math.floor(ta / 40) % 2 ? 1 : -1; }
    PLAN.steps.forEach(function (s) { var d = ta - s.P; if (d >= 0 && d < 33) { o.sx += 4 + s.r; o.sy -= 3 + R(s.r / 2); } else if (d >= 33 && d < 66) { o.sx -= 2; o.sy += 2; } else if (d >= 66 && d < 100) { o.sx += 1; o.sy -= 1; } });
    var hover = 0; if (ep >= 0) hover = 6 * eo(span(ep, 0, 600)) + 4 * eo(span(lg, 0, 600)) * (lg >= 0 ? 1 : 0) + 4 * eo(span(my, 0, 600)) * (my >= 0 ? 1 : 0);
    if (hover > 0) o.dy -= R(hover + Math.sin(ta / 380) * 1.2);
    if (since(2, ta) < 0 && land > 400 && !ch && (ta % 900) < 240 && E.open === undefined || (since(2, ta) < 0 && E.sink !== undefined && ta < E.sink && land > 400 && !ch && (ta % 900) < 240)) o.lift = 1;
    if (since(2, ta) >= 0) o.lift = 2 + (ch && ch.u > 0.3 && !ch.end ? (Math.floor(ta / 60) % 2) : 0);   // RARE+: the lid stays cracked (it rattles while charging)
    if (E.open !== undefined && ta >= E.sink) { o.lift = R(o.lift * (1 - span(ta, E.sink, E.sink + 300))); if (ta < E.open) { o.sy += -R(span(ta, E.sink, E.open) * 1.5); o.sx += R(span(ta, E.sink, E.open) * 1.5); } }
    if (E.open !== undefined && ta >= E.open) { var d0 = ta - E.open; if (d0 < 33) { o.sx += 3; o.sy -= 2; } else if (d0 < 66) { o.sx -= 2; o.sy += 2; } o.open = d0 < 500 ? 0.95 * eo(d0 / 500) : d0 < 700 ? lerp(0.95, 0.88, eio((d0 - 500) / 200)) : 0.88; o.inCol = col; }
    var flood = RG.u < 1, G = geom(CH, o), kR = [0.3, 0.45, 0.6, 0.75, 0.9, 1][r] * drain * sinkK;
    /* the aura, the rays, the deck lit in the colour */
    if (r >= 3) { if (flood && RG.prev >= 3) backRays(G, LC[RG.prev], kEp * drain * (1 - eio(RG.u)), [0, 0, 0, 8, 12, 16][RG.prev], ta); backRays(G, col, kEp * drain * (flood ? eio(RG.u) : 1), [0, 0, 0, 8, 12, 16][r], ta); }
    var fu = RG.u < 1 ? eio(RG.u) : 1, lay = RG.u < 1 ? [[RG.prev, 1 - fu], [r, fu]] : [[r, 1]];   // every steady light cross-fades from the old colour to the new
    if (RG.u < 1) pool(G.cx, G.by - 6, lerp(12, 90 + 12 * r, eo(RG.u)), col, 0.45 * (1 - fu));
    lay.forEach(function (Ly) { var rr = Ly[0], kk = [0.3, 0.45, 0.6, 0.75, 0.9, 1][rr] * drain * sinkK * Ly[1]; pool(G.cx, G.by - 6, (46 + 14 * rr) * (1 + 0.05 * Math.sin(ta / 300)), LC[rr], (0.18 + 0.05 * rr) * kk); pool(G.cx, FY0 + 2, 60 + 14 * rr, LC[rr], (0.18 + 0.04 * rr) * kk, 0.16); });
    bystanders(ta); var hv = pryers(ta, G, false);
    /* the chest */
    rect(G.cx - R(CH.w / 2 + 6), FY0 - 1, 2 * R(CH.w / 2 + 6), 3, rgba('#0A060E', 0.32 * (1 - Math.min(0.7, hover / 16)))); if (hover > 0) disc(G.cx, FY0 + 1, CH.w / 2 - hover, rgba('#0A060E', 0.2), X, 0.2);
    drawChest(CH, o);
    /* what the rungs ADD to the same chest */
    if (r >= 1) { var fk = flood ? eio(RG.u) : 1, bk = Math.min(1, (0.75 + 0.05 * r) * drain * sinkK + 0.06 * Math.sin(ta / 230)); if (flood && RG.prev >= 1) bandGlow(o, LC[RG.prev], bk * (1 - fk), RG.prev); bandGlow(o, col, bk * fk, r); ring(o, col, (0.7 + 0.1 * Math.sin(ta / 200)) * kR * fk, r >= 4 ? 2 : 1); }   // the straps take the colour; the rim light
    seamLight(G, flood ? col : col, (0.25 + 0.15 * r) * kR * (ch ? 1 + 0.8 * ch.u : 1), ta);
    if (flood) { var hot = mix(col, '#ffffff', 0.45), sw = R((G.dw - 6) / 2 * eo(RG.u / 0.6)); add(function () { X.fillStyle = rgba(hot, 1 - 0.5 * RG.u); X.fillRect(G.cx - sw, G.by - 1 - G.lift, 2 * sw, 1 + G.lift); }); tint(CH, o, col, 0.13 * (1 - eio(RG.u)), G.cx, G.by, lerp(8, 110, eo(RG.u))); }
    if (r >= 2 && G.lift > 0) for (var b = 0; b < 6; b++) { var sd = b % 2 ? 1 : -1, j = b >> 1; beam(G.cx + sd * (10 + j * 16), G.by - G.lift, sd > 0 ? -0.18 - 0.22 * j : PI + 0.18 + 0.22 * j, (26 + 8 * r) * (0.75 + 0.25 * Math.sin(ta / 130 + b)), 2, 7 + r, col, 0.26 * kR); }
    if (r >= 2) { var f = Math.floor(ta / 120); for (var gI = 0; gI < 3; gI++) { if (hash(f, gI) < 0.45) continue; var gx = G.bx + 6 + hash(f, gI + 7) * (G.dw - 12), gy = G.by + 4 + hash(f, gI + 9) * (G.dh - 10); star(gx, gy, 3, 4, mix(col, '#ffffff', 0.6)); } }   // rivet glints
    gem(G, col, kR, ta);
    if (r >= 4 && !cal) coins(ta, lg >= 0 ? PLAN.reach[4] + 200 : -1, G, 1);
    motes(ta, col, 0.45 + 0.1 * r * drain, CH, 10 + 3 * r);
    /* the CHARGE: light drawn INTO the seams, more and faster as it builds */
    if (ch) { var cu = ch.u, n = 8 + 3 * ch.to; add(function () { for (var q = 0; q < n; q++) { var per2 = lerp(900, 380, cu), ph2 = ((ta + hash(q, 11) * per2) % per2) / per2, a = hash(q, 12) * PI * 2, rr = (70 + 30 * hash(q, 13)) * (1 - ph2);
        X.fillStyle = rgba(mix(col, '#ffffff', 0.5), cu * ph2); X.fillRect(R(G.cx + Math.cos(a) * rr), R(G.by + Math.sin(a) * rr * 0.6), 2, 2); } }); pool(G.cx, G.by, 18 + 26 * cu, mix(col, '#ffffff', 0.4), 0.3 * cu, 0.5); }
    /* the PULSE: a white OUTLINE flash + a light burst in the new colour (never a fill) */
    PLAN.steps.forEach(function (s) { var d = ta - s.P, c2 = LC[s.r]; if (d >= 0 && d < 33) ring(o, '#FFFFFF', 1, 2);
      if (d >= 0 && d < 160) { var u2 = d / 160; add(function () { star(G.cx, G.by - G.lift, (10 + 4 * s.r) * (1 - 0.4 * u2), 8, rgba(mix(c2, '#ffffff', 0.35), 0.75 * (1 - u2)), d / 400); }); pool(G.cx, G.by - G.lift, 30 + 8 * s.r, c2, 0.5 * (1 - u2)); }
      if (s.r >= 1) sparks(ta, s.P + 33, 8 + 5 * s.r, G.cx, G.by - G.lift, mix(c2, '#ffffff', 0.3), 90 + 22 * s.r, 520 + 60 * s.r, 30 + s.r, s.r >= 3 ? 0 : 2.2, 220); });
    if (E.sink !== undefined && ta >= E.open) { var oc = Math.min(1, (ta - E.open) / 500), ce = mix(col, '#ffffff', 0.5); backRays(G, col, 0.8 * oc, 10, ta * 1.5);
      beam(G.cx, G.by + 1, -PI / 2, 40 + 120 * eo(oc), (G.dw - 16) * 0.6, (G.dw - 16) * 0.95 + 10 * oc, col, 0.2 * oc); beam(G.cx, G.by + 1, -PI / 2, 30 + 110 * eo(oc), (G.dw - 16) * 0.25, (G.dw - 16) * 0.4, ce, 0.24 * oc);
      for (var bd = 0; bd < 4; bd++) { var ph4 = ((ta - E.open) / 900 + bd / 4) % 1, by4 = G.by - ph4 * 130 * eo(oc), hw4 = (G.dw - 16) * (0.3 + 0.35 * ph4); add(function () { X.fillStyle = rgba(ce, 0.35 * oc * (1 - ph4)); X.fillRect(R(G.cx - hw4), R(by4), R(2 * hw4), 2); }); }
      add(function () { X.fillStyle = rgba(ce, 0.9 * oc); X.fillRect(G.bx + 4, G.by, G.dw - 8, 2); }); for (var mo = 0; mo < 24; mo++) { var pm = ((ta - E.open) / 1300 + hash(mo, 91)) % 1; add(function () { X.fillStyle = rgba(ce, oc * (1 - pm)); X.fillRect(R(G.cx + (hash(mo, 92) - 0.5) * (G.dw - 12) + Math.sin(ta / 300 + mo) * 2), R(G.by - pm * 120), pm < 0.5 ? 2 : 1, pm < 0.5 ? 2 : 1); }); }
      sparks(ta, E.open, 18, G.cx, G.by - 2, ce, 110, 900, 77, 1.6, 120); }
    if (E.sink !== undefined && ta >= E.sink && ta < E.open + 60) { var su2 = span(ta, E.sink, E.open); for (var q2 = 0; q2 < 16; q2++) { var a3 = hash(q2, 81) * PI * 2 + su2 * 3, rr3 = (50 + 20 * hash(q2, 82)) * (1 - eio(su2));
        add(function () { X.fillStyle = rgba(mix(col, '#ffffff', 0.5), 0.9 * (1 - su2 * 0.5)); X.fillRect(R(G.eye.x + Math.cos(a3) * rr3), R(G.eye.y + Math.sin(a3) * rr3 * 0.7), 2, 2); }); }
      pool(G.eye.x, G.eye.y, 10 + 24 * eio(su2), mix(col, '#ffffff', 0.4), 0.3 + 0.4 * su2); }
    storm(ta, G); pryers(ta, G, true);
    /* CALAMITY breaks the template: the light goes out, dark, silence held; then the sea itself opens */
    if (cal && brk >= 0) { var dk = eio(span(brk, 0, 750)); rect(-M, -M, FW, FH, rgba('#05060F', 0.86 * dk)); if (brk < 750) pool(G.eye.x, G.eye.y, 60 * (1 - dk) + 6, LC[5], 0.6 * (1 - dk));
      var so = brk - 1500; if (so >= 0) { var X0 = X; XW.setTransform(1, 0, 0, 1, M, M); XW.clearRect(-M, -M, FW, FH); X = XW; var su = span(so, 0, 1750), hz2 = 58; for (var v2 = 0; v2 < 7; v2++) { var vx = FX0 + (v2 - 3) * 44 + Math.sin(v2 * 2.3) * 10, L2 = 60 * eo(span(so, v2 * 70, 600 + v2 * 70));
          path([[vx, hz2], [vx + L2 * 0.4, hz2 + 6], [vx + L2 * 0.6, hz2 + 2], [vx + L2, hz2 + 8]], 2, rgba(CALC.teal, 0.85 * (1 - 0.4 * su))); }
        var wh = 88 * eio(span(so, 350, 1750)); if (wh > 1) { var top = [];
          for (var x2 = -M; x2 <= AW + M; x2 += 4) top.push([x2, 100 - wh * (1 - Math.pow((x2 - FX0) / 230, 2) * 0.5) + Math.sin(x2 / 9 + ta / 140) * 2]);
          fillPoly(top.concat([[AW + M, 100], [-M, 100]]), CALC.navy); for (var st2 = 0; st2 < 22; st2++) { var sx2 = hash(st2, 61) * AW, ph3 = ((ta / 700) + hash(st2, 62)) % 1; rect(sx2, 100 - wh * ph3, 2, 6, rgba(CALC.teal, 0.8 * (1 - ph3))); }
          top.forEach(function (p, i) { if (i % 2) return; disc(p[0], p[1], 2.5, CALC.foam); if (i % 6 === 0) disc(p[0], p[1] + 3, 1.5, CALC.teal); });
          }
        XW.globalCompositeOperation = 'destination-out'; drawChest(CH, Object.assign({}, o, { white: 1 }), XW); XW.fillStyle = '#000'; XW.fillRect(-M, 100, FW, FH); XW.globalCompositeOperation = 'source-over'; XW.setTransform(1, 0, 0, 1, 0, 0);
        X = X0; X.drawImage(WALL, -M, -M);
        ring(o, CALC.teal, 0.8 * su, 1); pool(G.eye.x, G.eye.y, 10 + 30 * su, CALC.teal, 0.5 * su); } }
    letterbox(kLg * (cal && brk > 0 ? 1 : 1)); ui(ta);
  }
  function climbFilm() { PLAN = build(); CREW = { a: PEOPLE.crewmate('brakka'), b: PEOPLE.crewmate('wren') }; CH = CH || bakeClimbChest();
    return { len: PLAN.len, freezes: PLAN.freezes, shakes: PLAN.shakes, beats: PLAN.beats, draw: function (ta) { drawClimb(ta); } }; }

  var WPXC = {};
  function WPXOF(cap) { if (WPXC[cap]) return WPXC[cap]; for (var px = 8; px < 60; px++) { if (glyph('E', px).h >= cap) return (WPXC[cap] = px); } return 40; }

  /* ---------------- boot ---------------- */
  var NAMES = ['LUCK FIRST', 'STORM DURING', 'TAP TO CLIMB'], CASES = ['zero', 'two', 'dream', 'kraken', 'calamity'];
  var bar = document.getElementById('bar');
  NAMES.forEach(function (n, i) { var a = document.createElement('a'); a.textContent = (i + 1) + ' ' + n; var q = new URLSearchParams(location.search); q.set('v', i + 1); a.href = '?' + q.toString(); if (i + 1 === V) a.className = 'on'; bar.appendChild(a); });
  CASES.forEach(function (n) { var a = document.createElement('a'); a.textContent = n; var q = new URLSearchParams(location.search); q.set('case', n); a.href = '?' + q.toString(); if (n === CASE) a.className = 'on'; bar.appendChild(a); });
  var loaded = 0, need = 4; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.onload = function () { loaded++; go(); }; im.onerror = function () { UPG.errors.push('could not load deck-' + k); }; im.src = '../chest/deck-' + k + '.png'; IMG[k] = im; });
  var fontsOk = false, peopleOk = false;
  document.fonts.load("26px 'Jersey 25'").then(function () { fontsOk = true; go(); }, function () { fontsOk = true; go(); });
  if (window.PEOPLE) PEOPLE.ready(function () { peopleOk = true; go(); }); else peopleOk = true;
  var started = false, t0 = 0, frozen = null;
  function go() { if (started || loaded < need || !fontsOk || !peopleOk) return; started = true;
    N = GENOME.names; BASEG = GENOME.parse(GENOME.seeds[0]); buildBack();
    F = climbFilm();
    function relen() { UPG.len = wallLen() * SPEED; }
    relen(); UPG.kase = CASE;
    UPG.t = function () { return frozen !== null ? frozen : Math.min(performance.now() - t0, UPG.len + 2500); };
    UPG.seek = function (ms) { frozen = ms; render(ms); return ms; };
    UPG.render = function (ms) { render(ms); };
    UPG.play = function () { frozen = null; DELAYS = []; F = climbFilm(); relen(); t0 = performance.now(); };
    UPG.beats = function () { return F.beats.map(function (b) { return { name: b[0], ms: R(a2w(b[1]) * SPEED) }; }); };
    UPG.freezes = function () { return F.freezes.map(function (f) { return { at: R(a2w(f[0]) * SPEED), ms: R(f[1] * SPEED) }; }); };
    var qt = Q.get('t'); if (qt !== null) { UPG.seek(+qt); } else { t0 = performance.now(); }
    /* a click: in V3 while TAP! is up, it is the tap (the plan is rebuilt from here; the past is unchanged); otherwise it replays */
    view.addEventListener('click', function () { if (V === 3 && frozen === null) { var ta = w2a((performance.now() - t0) / SPEED), hit = false;
        [].concat(PLAN.steps, [PLAN.end]).forEach(function (s, i) { if (s.prompt !== undefined && ta >= s.prompt && ta < s.tap) { DELAYS[i] = Math.max(0, R(ta - s.prompt)); hit = true; } });
        if (hit) { F = climbFilm(); relen(); return; } } UPG.play(); });
    (function loop() { if (frozen === null) render(UPG.t()); requestAnimationFrame(loop); })();
    UPG.ready = true; }
})();
