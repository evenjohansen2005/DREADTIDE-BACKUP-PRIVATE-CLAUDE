/* REDRAW SAMPLE (brief 072). The captain and the deckhand brawler drawn new in code, three versions each, beside the old sprites.
   Every new figure is built from parts (filled shapes on a small art grid of palette indices). Each part gets its own 1 art px
   outline (#1a1020), so the silhouette is always closed and parts read as separate shapes. One shade colour per material
   (a lower-left crescent, light from the upper right). A cleanup pass removes single stray pixels; eyes are stamped after it.
   Shown at 1 art px = 2 screen px, nearest neighbour. Old sprites: PEOPLE.draw (read-only, as the clarity sheet). */
(function () {
  'use strict';
  var W = 1280, H = 720, AW = 128, AH = 88, GY = 82, OX = 56, K = 2;
  var RD = window.REDRAW = { ready: false, errors: [], stats: {}, freeze: null, sil: false };
  var cv = document.getElementById('sheet'), V = cv.getContext('2d'); V.imageSmoothingEnabled = false;

  /* ------------------------------------------------------------ palettes (index 0 = outline) */
  var CAP_PAL = ['#1a1020', '#fff4e0', '#9aa6b8', '#34c4b0', '#1c6a6a', '#ff9a2e', '#c45a32', '#f6c09a', '#f4c84a'];
  var CO = 0, CW = 1, CG = 2, CT = 3, CD = 4, CH = 5, CR = 6, CS = 7, CY = 8;   // outline, white, grey, teal, deep teal, hair orange, rust (hair+skin shade, boots), skin, gold
  var BR_PAL = ['#1a1020', '#c9cfd4', '#4e5f80', '#323c58', '#74846a', '#9c3c36', '#62262a', '#c49a80', '#8a6a58'];
  var BO = 0, BL = 1, BS = 2, BD = 3, BG = 4, BRD = 5, BRS = 6, BK = 7, BKS = 8;   // outline, light, slate, slate dark, grey-green, dull red, red shade, skin, skin shade (also wood)

  /* ------------------------------------------------------------ masks and the raster */
  function rad(d) { return d * Math.PI / 180; }
  function pt(p, a, l) { return { x: p.x + Math.cos(rad(a)) * l, y: p.y + Math.sin(rad(a)) * l }; }
  function Mask() { this.a = new Uint8Array(AW * AH); }
  Mask.prototype.pred = function (x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(AW - 1, Math.ceil(x1)); y1 = Math.min(AH - 1, Math.ceil(y1));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (f(x + 0.5, y + 0.5)) this.a[y * AW + x] = 1;
    return this;
  };
  Mask.prototype.ell = function (cx, cy, rx, ry, cut) { return this.pred(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, function (x, y) { var u = (x - cx) / rx, v = (y - cy) / ry; return u * u + v * v <= 1 && (!cut || cut(x, y)); }); };
  Mask.prototype.rect = function (x, y, w, h) { return this.pred(x, y, x + w - 1, y + h - 1, function (px, py) { return px >= x && px < x + w && py >= y && py < y + h; }); };
  Mask.prototype.poly = function (P) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    return this.pred(x0 - 1, y0 - 1, x1 + 1, y1 + 1, function (x, y) { var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[i], b = P[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; });
  };
  Mask.prototype.cap = function (a, b, r1, r2) {
    if (r2 === undefined) r2 = r1; var m = Math.max(r1, r2);
    return this.pred(Math.min(a.x, b.x) - m - 1, Math.min(a.y, b.y) - m - 1, Math.max(a.x, b.x) + m + 1, Math.max(a.y, b.y) + m + 1, function (x, y) {
      var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L)) : 0, qx = a.x + dx * t - x, qy = a.y + dy * t - y, r = r1 + (r2 - r1) * t; return qx * qx + qy * qy <= r * r; });
  };
  Mask.prototype.path = function (pts, r1, r2) { for (var i = 0; i < pts.length - 1; i++) this.cap(pts[i], pts[i + 1], r1 + (r2 - r1) * i / (pts.length - 1), r1 + (r2 - r1) * (i + 1) / (pts.length - 1)); return this; };
  // a local frame: u along angle a from origin o, v to the right of it
  function loc(o, a) { var c = Math.cos(rad(a)), s = Math.sin(rad(a)); return function (u, v) { return { x: o.x + c * u - s * v, y: o.y + s * u + c * v }; }; }

  function Raster() { this.g = new Int16Array(AW * AH).fill(-1); this.lock = new Uint8Array(AW * AH); }
  // layers: [[colour, shade (or -1), shade width, function (mask)], ...]; one outline round their union
  Raster.prototype.part = function (layers, noOut) {
    var U = new Uint8Array(AW * AH), Ls = [], g = this.g, i, x, y;
    layers.forEach(function (L) { var m = new Mask(); L[3](m); Ls.push(m.a); for (var j = 0; j < U.length; j++) if (m.a[j]) U[j] = 1; });
    function inU(x, y) { return x >= 0 && y >= 0 && x < AW && y < AH && U[y * AW + x]; }
    if (!noOut) for (y = 0; y < AH; y++) for (x = 0; x < AW; x++) { i = y * AW + x; if (!U[i] && (inU(x - 1, y) || inU(x + 1, y) || inU(x, y - 1) || inU(x, y + 1))) g[i] = 0; }
    Ls.forEach(function (a, k) { var L = layers[k]; for (var j = 0; j < a.length; j++) if (a[j]) { var px = j % AW, py = (j / AW) | 0; g[j] = (L[1] >= 0 && L[2] > 0 && !inU(px - L[2], py + L[2])) ? L[1] : L[0]; } });
  };
  // single stray pixels (no 4-neighbour of the same colour) take the commonest neighbour colour; three passes
  Raster.prototype.clean = function () {
    var g = this.g, n = 0;
    for (var pass = 0; pass < 3; pass++) {
      var b = Int16Array.from(g);
      for (var y = 1; y < AH - 1; y++) for (var x = 1; x < AW - 1; x++) { var i = y * AW + x, c = g[i]; if (c <= 0 || this.lock[i]) continue;
        var nb = [g[i - 1], g[i + 1], g[i - AW], g[i + AW]]; if (nb.indexOf(c) >= 0) continue;
        var f = {}, best = -1, bn = 0; nb.forEach(function (v) { if (v < 0) return; f[v] = (f[v] || 0) + 1 + (v > 0 ? 0.1 : 0); if (f[v] > bn) { bn = f[v]; best = v; } });
        if (best >= 0) { b[i] = best; n++; } }
      g.set(b);
    }
    return n;
  };
  Raster.prototype.px = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= AW || y >= AH) return; this.g[y * AW + x] = c; this.lock[y * AW + x] = 1; };
  Raster.prototype.strays = function () { var g = this.g, n = 0; for (var y = 1; y < AH - 1; y++) for (var x = 1; x < AW - 1; x++) { var i = y * AW + x, c = g[i]; if (c <= 0 || this.lock[i]) continue; if (g[i - 1] !== c && g[i + 1] !== c && g[i - AW] !== c && g[i + AW] !== c) n++; } return n; };
  Raster.prototype.openEdge = function () { var g = this.g, n = 0; for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) { var i = y * AW + x; if (g[i] <= 0) continue; if (x === 0 || y === 0 || x === AW - 1 || y === AH - 1 || g[i - 1] < 0 || g[i + 1] < 0 || g[i - AW] < 0 || g[i + AW] < 0) n++; } return n; };

  /* ------------------------------------------------------------ face stamps (after the cleanup, locked) */
  // eye: w x h dark block with a 1 px highlight at its top-right (the light side); hurt = a squeezed chevron
  function eye(R, x, y, w, h, hi, hurt, front) {
    x = Math.round(x); y = Math.round(y); var i, j;
    if (hurt) { var d = front ? 1 : -1, cx = front ? x : x + w - 1; for (j = 0; j < 3; j++) R.px(cx + d * (j === 1 ? 1 : 0), y + j, 0); R.px(cx + d * (j === 1 ? 2 : 1), y + 1, 0); return; }
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) R.px(x + i, y + j, 0);
    R.px(x + w - 1, y, hi);
  }
  function line(R, a, b, c) { var n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) | 0; for (var k = 0; k <= n; k++) R.px(a.x + (b.x - a.x) * k / (n || 1), a.y + (b.y - a.y) * k / (n || 1), c); }

  /* ------------------------------------------------------------ the slash arc: a crescent of caps along an arc */
  function arc(R, c, r, a0, a1, wmax, col, sh) {
    var pts = [], n = 14; for (var k = 0; k <= n; k++) pts.push(pt(c, a0 + (a1 - a0) * k / n, r));
    R.part([[col, sh, 1, function (m) { for (var k = 0; k < n; k++) { var t0 = k / n, t1 = (k + 1) / n; m.cap(pts[k], pts[k + 1], 0.6 + wmax * Math.sin(Math.PI * Math.min(1, t0 * 1.15)), 0.6 + wmax * Math.sin(Math.PI * Math.min(1, t1 * 1.15))); } }]]);
  }

  /* ------------------------------------------------------------ skeleton */
  function skel(S, P) {
    var k = {};
    k.hip = { x: OX + P.dx, y: GY - S.leg + P.cr };
    k.neck = { x: k.hip.x + S.lean0 + P.lean, y: k.hip.y - S.torso + P.bob };
    k.hc = { x: k.neck.x + S.hx + P.hdx, y: k.neck.y - S.hy + P.hdy + P.bob * 0 };
    k.shF = { x: k.neck.x + S.shW * 0.32, y: k.neck.y + S.shY }; k.shB = { x: k.neck.x - S.shW * 0.32, y: k.neck.y + S.shY };
    k.hipF = { x: k.hip.x + S.hipW * 0.28, y: k.hip.y }; k.hipB = { x: k.hip.x - S.hipW * 0.28, y: k.hip.y };
    k.fF = { x: OX + S.st + P.dx * 1.15 + P.stF, y: GY - 1 - P.liftF }; k.fB = { x: OX - S.st + P.dx * 0.35 - P.stB, y: GY - 1 };
    k.eB = pt(k.shB, P.aB1, S.ua); k.hB = pt(k.eB, P.aB2, S.fa); k.eF = pt(k.shF, P.aF1, S.ua); k.hF = pt(k.eF, P.aF2, S.fa);
    function knee(h, f) { var mx = (h.x + f.x) / 2, my = (h.y + f.y) / 2, ln = Math.hypot(f.x - h.x, f.y - h.y), full = S.leg + 1, b = Math.sqrt(Math.max(0, full * full - ln * ln)) / 2; return { x: mx + S.kb + b, y: my }; }
    k.kF = knee(k.hipF, k.fF); k.kB = knee(k.hipB, k.fB);
    return k;
  }
  function leg(R, S, h, kn, f, pants, pantsSh, boot, bootSh) {
    R.part([
      [pants, pantsSh, 1, function (m) { m.cap(h, kn, S.legR + 0.3, S.legR); m.cap(kn, { x: f.x, y: f.y - 2 }, S.legR, S.legR - 0.2); }],
      [boot, bootSh, 1, function (m) { m.poly([{ x: f.x - S.bootB, y: f.y - S.bootH }, { x: f.x + 1.5, y: f.y - S.bootH }, { x: f.x + S.bootF, y: f.y - 1.6 }, { x: f.x + S.bootF, y: f.y + 1 }, { x: f.x - S.bootB, y: f.y + 1 }]); }]
    ]);
  }
  function arm(R, S, sh, el, hd, sleeve, sleeveSh, sleeveLen, skin, skinSh, fist, cuff, cuffT) {
    var L = [];
    L.push([skin, skinSh, 1, function (m) { m.cap(sh, el, S.armR); m.cap(el, hd, S.armR, S.armR * 0.95); }]);
    if (sleeve >= 0) L.push([sleeve, sleeveSh, 1, function (m) { m.cap(sh, el, S.armR + 0.6); if (sleeveLen > 1) m.cap(el, { x: el.x + (hd.x - el.x) * (sleeveLen - 1), y: el.y + (hd.y - el.y) * (sleeveLen - 1) }, S.armR + 0.5); }]);
    if (cuff >= 0) L.push([cuff, -1, 0, function (m) { var t = cuffT !== undefined ? cuffT : sleeveLen > 1 ? sleeveLen - 1 : 0, c = { x: el.x + (hd.x - el.x) * t, y: el.y + (hd.y - el.y) * t }; m.ell(c.x, c.y, S.armR + 0.7, S.armR + 0.7); }]);
    L.push([skin, skinSh, 1, function (m) { m.ell(hd.x, hd.y, fist, fist); }]);
    R.part(L);
  }

  /* ------------------------------------------------------------ the captain */
  function cutlass(R, hand, a, L) {
    var f = loc(hand, a);
    R.part([
      [CD, -1, 0, function (m) { m.cap(f(-3.5, 0), f(1.5, 0), 1.2); }],
      [CY, -1, 0, function (m) { m.ell(f(-4, 0).x, f(-4, 0).y, 1.4, 1.4); m.cap(f(2.3, -3.2), f(2.3, 3.2), 1.1); }],
      [CW, CG, 1, function (m) { m.poly([f(3.2, -1.6), f(L * 0.55, -2.2), f(L - 1.5, -3.2), f(L + 0.6, -1.4), f(L - 2.5, 2.4), f(L * 0.5, 2.3), f(3.2, 1.6)]); }]
    ]);
    return f(L * 0.8, 0);
  }
  function scarfTail(R, a, S, P, col, sh) {
    var pts = [], n = 8; for (var i = 0; i <= n; i++) { var t = i / n; pts.push({ x: a.x - t * S.tailLen, y: a.y + t * S.tailDrop * S.tailLen + Math.sin(t * 4.2 - P.ph * Math.PI / 2) * S.tailAmp * t }); }
    R.part([[col, sh, 1, function (m) { m.path(pts, S.tailR0, S.tailR1); m.poly([pts[n - 1], { x: pts[n].x - 3, y: pts[n].y - 2.5 }, { x: pts[n].x - 2, y: pts[n].y + 2 }]); }]]);
  }
  function capHair(R, S, hc) {
    var rx = S.hrx, ry = S.hry;
    R.part([[CH, CR, 1, function (m) {
      m.ell(hc.x - 1, hc.y - 1.5, rx + 1.4, ry + 0.8, function (x, y) { return y < hc.y - ry * 0.25 + (hc.x - x) * 0.5; });
      S.spikes.forEach(function (s) { var b1 = pt(hc, s[0] - s[1], 1), b2 = pt(hc, s[0] + s[1], 1); b1 = { x: hc.x + (b1.x - hc.x) * rx * 0.9, y: hc.y + (b1.y - hc.y) * ry * 0.9 }; b2 = { x: hc.x + (b2.x - hc.x) * rx * 0.9, y: hc.y + (b2.y - hc.y) * ry * 0.9 };
        var tip = { x: hc.x + Math.cos(rad(s[0])) * (rx + s[2]) + s[3], y: hc.y + Math.sin(rad(s[0])) * (ry + s[2]) }; m.poly([b1, tip, b2, hc]); });
      var hl = function (x) { return hc.y - ry * 0.25 + (hc.x - x) * 0.5; };   // the fringe: two points hanging over the forehead
      m.poly([{ x: hc.x + rx * 0.05, y: hl(hc.x + rx * 0.05) - 1 }, { x: hc.x + rx * 0.35, y: hc.y - ry * 0.12 }, { x: hc.x + rx * 0.5, y: hl(hc.x + rx * 0.5) - 1 }]);
      m.poly([{ x: hc.x + rx * 0.45, y: hl(hc.x + rx * 0.45) - 1 }, { x: hc.x + rx * 0.95, y: hc.y - ry * 0.3 }, { x: hc.x + rx * 1.05, y: hl(hc.x + rx) - 2 }]);
    }]]);
  }
  function capDraw(R, S, P) {
    var k = skel(S, P), hc = k.hc;
    // 1 the scarf tail (behind all)
    scarfTail(R, { x: k.neck.x - 2, y: k.neck.y - 1 }, S, P, CT, CD);
    // 2 coat tails behind the legs (V3) / the coat's back flap (V2)
    if (S.coat === 'long') R.part([[CD, -1, 0, function (m) { var sw = Math.sin(P.ph * Math.PI / 2) * 1.2 - P.dx * 0.25;
      m.poly([{ x: k.hip.x - 4, y: k.hip.y - 4 }, { x: k.hip.x + 2, y: k.hip.y - 2 }, { x: k.hip.x - 1 + sw * 0.5, y: GY - 6 }, { x: k.hip.x - 6 + sw, y: GY - 4 }, { x: k.hip.x - 11 + sw * 1.6, y: GY - 9 }]); }],
      [CY, -1, 0, function (m) { var sw = Math.sin(P.ph * Math.PI / 2) * 1.2 - P.dx * 0.25; m.cap({ x: k.hip.x - 1 + sw * 0.5, y: GY - 6 }, { x: k.hip.x - 6 + sw, y: GY - 4 }, 0.8); m.cap({ x: k.hip.x - 6 + sw, y: GY - 4 }, { x: k.hip.x - 11 + sw * 1.6, y: GY - 9 }, 0.8); }]]);
    if (S.coat === 'short') R.part([[CD, -1, 0, function (m) { m.poly([{ x: k.shB.x - 1, y: k.shB.y }, { x: k.hip.x, y: k.hip.y - 6 }, { x: k.hip.x - 1, y: k.hip.y + 6 }, { x: k.hip.x - 10 - P.dx * 0.3, y: k.hip.y + 5 + Math.sin(P.ph * Math.PI / 2) }]); }],
      [CY, -1, 0, function (m) { m.cap({ x: k.hip.x - 1, y: k.hip.y + 6 }, { x: k.hip.x - 10 - P.dx * 0.3, y: k.hip.y + 5 + Math.sin(P.ph * Math.PI / 2) }, 0.8); }]]);
    // 3 back arm
    var sleeve = S.coat ? CD : CW, sleeveSh = S.coat ? -1 : CG;
    arm(R, S, k.shB, k.eB, k.hB, sleeve, sleeveSh, S.coat ? 1.6 : 1, CS, CR, S.handR, S.coat ? CY : -1);
    // 4 weapon behind the body (on the shoulder)
    if (P.wBehind) cutlass(R, k.hF, P.wa, S.blade);
    // 5 legs
    leg(R, S, k.hipB, k.kB, k.fB, CD, -1, CR, -1);
    leg(R, S, k.hipF, k.kF, k.fF, CD, -1, CR, -1);
    // 6 torso: shirt, teal sash
    R.part([
      [CW, CG, S.shadeW, function (m) { m.poly([{ x: k.hipB.x - 1, y: k.hip.y + 1 }, { x: k.hipF.x + 1, y: k.hip.y + 1 }, { x: k.shF.x + 1.5, y: k.shF.y - 1 }, { x: k.neck.x, y: k.neck.y - 2 }, { x: k.shB.x - 1.5, y: k.shB.y - 1 }]); m.ell(k.shF.x, k.shF.y + 0.5, S.armR + 1.2, S.armR + 1); m.ell(k.shB.x, k.shB.y + 0.5, S.armR + 1.2, S.armR + 1); }],
      [CT, CD, 1, function (m) { m.poly([{ x: k.hipB.x - 1.5, y: k.hip.y - 2.6 }, { x: k.hipF.x + 1.5, y: k.hip.y - 2.6 }, { x: k.hipF.x + 1.5, y: k.hip.y + 1.5 }, { x: k.hipB.x - 1.5, y: k.hip.y + 1.5 }]); }]
    ]);
    // 7 coat front (open: covers the back half of the torso, gold edge on the opening and the hem)
    if (S.coat) {
      var hem = S.coat === 'long' ? k.hip.y + 7 : k.hip.y + 5, ox = k.hip.x + S.hipW * 0.05;
      R.part([
        [CD, -1, 0, function (m) { m.poly([{ x: k.shB.x - 2, y: k.shB.y - 1.5 }, { x: k.neck.x + 1, y: k.neck.y - 1 }, { x: k.neck.x + S.shW * 0.12, y: k.neck.y + 3 }, { x: ox, y: hem }, { x: k.hipB.x - 3, y: hem + 1 }, { x: k.hipB.x - 2.5, y: k.hip.y - 4 }]); }],
        [CY, -1, 0, function (m) { m.cap({ x: k.neck.x + S.shW * 0.12, y: k.neck.y + 3 }, { x: ox, y: hem }, 0.85); m.cap({ x: ox, y: hem }, { x: k.hipB.x - 3, y: hem + 1 }, 0.85); }]
      ]);
    }
    if (P.wMid) cutlass(R, k.hF, P.wa, S.blade);
    // 8 head (with neck), hair, hat
    R.part([[CS, CR, 1, function (m) { m.cap(k.neck, { x: hc.x, y: hc.y + S.hry * 0.5 }, S.neckR); m.ell(hc.x, hc.y, S.hrx, S.hry); m.ell(hc.x + S.hrx * 0.3, hc.y + S.hry * 0.55, S.hrx * 0.7, S.hry * 0.45); }]]);
    capHair(R, S, hc);
    if (S.hat) {   // a three-point hat, tipped back: crown + a brim with points front and back, rotated nose-up
      var f = loc({ x: hc.x - S.hrx * 0.25, y: hc.y - S.hry * 0.62 }, S.hatTip);
      R.part([
        [CD, -1, 0, function (m) { m.poly([f(-14, -6), f(-9.5, -3.6), f(-5.5, -7.2), f(0, -8.2), f(5, -6.6), f(8, -3.4), f(12.5, -5.2), f(11.5, 0.8), f(0, 1.8), f(-11.5, 1.2)]); }],
        [CY, -1, 0, function (m) { m.path([f(-13.6, -5.4), f(-9.5, -2.8), f(-4, -1.6)], 0.9, 0.8); m.path([f(4.5, -1.6), f(8.2, -2.6), f(12, -4.6)], 0.8, 0.9); }]
      ]);
    }
    // 9 scarf round the neck (V1: one bold shape with a knot and a hanging end)
    R.part([[CT, CD, 1, function (m) { m.ell(k.neck.x + 0.5, k.neck.y - 0.5, S.scW, S.scH); if (S.scKnot) { m.ell(k.neck.x + S.scW * 0.55, k.neck.y + 1.5, 2.6, 2.4); m.poly([{ x: k.neck.x + S.scW * 0.4, y: k.neck.y + 2 }, { x: k.neck.x + S.scW * 0.85, y: k.neck.y + 2 }, { x: k.neck.x + S.scW * 0.6 + Math.sin(P.ph * Math.PI / 2) * 0.8, y: k.neck.y + S.scKnot }]); } }]]);
    // 10 weapon in front, the front arm
    var tip = null;
    if (!P.wBehind && !P.wMid) tip = cutlass(R, k.hF, P.wa, S.blade);
    arm(R, S, k.shF, k.eF, k.hF, sleeve, sleeveSh, S.coat ? 1.6 : 1, CS, CR, S.handR, S.coat ? CY : -1);
    // 11 cleanup, then the face
    var cleaned = R.clean();
    var ey = hc.y + S.eyeY;
    eye(R, hc.x + S.hrx * 0.62 - S.eyeW / 2, ey, S.eyeW, S.eyeH, CW, P.hurt, true);
    eye(R, hc.x + S.hrx * 0.08 - S.eyeW / 2, ey, S.eyeW, S.eyeH, CW, P.hurt, false);
    var my = Math.round(hc.y + S.hry * 0.62);
    if (P.hurt || P.shout) { R.px(hc.x + S.hrx * 0.45, my - 1, 0); R.px(hc.x + S.hrx * 0.45 + 1, my - 1, 0); R.px(hc.x + S.hrx * 0.45, my, 0); R.px(hc.x + S.hrx * 0.45 + 1, my, 0); }
    else line(R, { x: hc.x + S.hrx * 0.38, y: my }, { x: hc.x + S.hrx * 0.38 + S.mouthW - 1, y: my }, 0);
    // 12 the slash arc
    if (P.arc) { arc(R, k.shF, P.arc[2], P.arc[0], P.arc[1], P.arc[3] || 2.4, CW, CT); cleaned += R.clean(); }
    return cleaned;
  }

  /* ------------------------------------------------------------ the brawler */
  function pin(R, hand, a, L) {
    var f = loc(hand, a);
    R.part([[BKS, BRS, 1, function (m) { m.cap(f(-4, 0), f(3, 0), 1.2); m.ell(f(-4.6, 0).x, f(-4.6, 0).y, 1.5, 1.5); m.cap(f(4, 0), f(L, 0), 1.7, 3.0); m.ell(f(3.6, 0).x, f(3.6, 0).y, 2.2, 2.2); }]]);
  }
  function brDraw(R, S, P) {
    var k = skel(S, P), hc = k.hc;
    // 1 bandana tails (behind)
    var knot = { x: hc.x - S.hrx * 0.95, y: hc.y - S.hry * 0.35 };
    R.part([[BRD, BRS, 1, function (m) { var n = 6; for (var tt = 0; tt < S.tails; tt++) { var pts = []; for (var i = 0; i <= n; i++) { var t = i / n; pts.push({ x: knot.x - t * S.tailLen, y: knot.y + t * (S.tailDrop + tt * 3) + Math.sin(t * 3.5 - P.ph * Math.PI / 2 + tt) * S.tailAmp * t }); } m.path(pts, 1.6, 1.0 + tt * 0.1); } }]]);
    // 2 back arm (+ club when it rests behind)
    arm(R, S, k.shB, k.eB, k.hB, BS, BD, S.sleeve || 1, BK, BKS, S.handR, BL, 0.72);
    if (S.club && P.wBehind) pin(R, k.hF, P.wa, S.club);
    // 3 legs
    leg(R, S, k.hipB, k.kB, k.fB, BG, BD, BD, -1);
    leg(R, S, k.hipF, k.kF, k.fF, BG, BD, BD, -1);
    // 4 torso: slate shirt, red-shade belt; the brute's hump
    R.part([
      [BS, BD, S.shadeW, function (m) { m.poly([{ x: k.hipB.x - 1.5, y: k.hip.y + 1 }, { x: k.hipF.x + 1.5, y: k.hip.y + 1 }, { x: k.shF.x + 2, y: k.shF.y }, { x: k.neck.x + 1, y: k.neck.y - 1.5 }, { x: k.shB.x - 2, y: k.shB.y }]);
        m.ell(k.shF.x, k.shF.y + 1, S.armR + 1.5, S.armR + 1.2); m.ell(k.shB.x, k.shB.y + 1, S.armR + 1.5, S.armR + 1.2);
        if (S.hump) m.ell(k.neck.x - S.hump[0], k.neck.y + S.hump[1], S.hump[2], S.hump[3]);
        if (S.belly) m.ell(k.hip.x + 1, k.hip.y - S.torso * 0.35, S.belly[0], S.belly[1]); }],
      [BRS, -1, 0, function (m) { m.poly([{ x: k.hipB.x - 2, y: k.hip.y - 2.2 }, { x: k.hipF.x + 2.2, y: k.hip.y - 2.2 }, { x: k.hipF.x + 2.2, y: k.hip.y + 1.2 }, { x: k.hipB.x - 2, y: k.hip.y + 1.2 }]); }]
    ]);
    // 5 head (jaw forward), bandana with its knot
    R.part([[BK, BKS, 1, function (m) { m.cap(k.neck, hc, S.neckR); m.ell(hc.x, hc.y, S.hrx, S.hry); m.ell(hc.x + S.hrx * 0.25, hc.y + S.hry * 0.45, S.hrx * 0.82, S.hry * 0.55); }]]);
    R.part([[BRD, BRS, 1, function (m) { m.ell(hc.x - 0.4, hc.y - 0.6, S.hrx + 0.9, S.hry + 0.6, function (x, y) { return y < hc.y - S.hry * 0.22 + (hc.x - x) * 0.18; }); m.ell(knot.x, knot.y, 2.4, 2.2); }]]);
    // 6 weapon, front arm
    if (S.club && !P.wBehind) pin(R, k.hF, P.wa, S.club);
    arm(R, S, k.shF, k.eF, k.hF, BS, BD, S.sleeve || 1, BK, BKS, S.handR, BL, 0.72);
    var cleaned = R.clean();
    // 7 face: eyes, angry brows, mouth
    var ey = Math.round(hc.y + S.eyeY), fx = hc.x + S.hrx * 0.6 - S.eyeW / 2, bx = hc.x + S.hrx * 0.08 - S.eyeW / 2;
    eye(R, fx, ey, S.eyeW, S.eyeH, BL, P.hurt, true); eye(R, bx, ey, S.eyeW, S.eyeH, BL, P.hurt, false);
    if (!P.hurt) { line(R, { x: Math.round(fx) - 1, y: ey - 1 }, { x: Math.round(fx) + S.eyeW, y: ey - 2 }, 0); line(R, { x: Math.round(bx) - 1, y: ey - 2 }, { x: Math.round(bx) + S.eyeW - 1, y: ey - 1 }, 0); }
    var my = Math.round(hc.y + S.hry * 0.62), mx = Math.round(hc.x + S.hrx * 0.35);
    if (P.hurt || P.shout) { R.px(mx, my - 1, 0); R.px(mx + 1, my - 1, 0); R.px(mx, my, 0); R.px(mx + 1, my, 0); R.px(mx + 2, my - 1, 0); R.px(mx + 2, my, 0); }
    else line(R, { x: mx, y: my }, { x: mx + S.mouthW - 1, y: my }, 0);
    if (P.arc) { arc(R, P.arcAt === 'hand' ? k.hF : k.shF, P.arc[2], P.arc[0], P.arc[1], P.arc[3] || 2.2, BL, -1); cleaned += R.clean(); }
    return cleaned;
  }

  /* ------------------------------------------------------------ the six versions: proportions and poses */
  var BASE = { wMid: false, dx: 0, cr: 0, lean: 0, bob: 0, hdx: 0, hdy: 0, stF: 0, stB: 0, liftF: 0, ph: 0, arc: null, hurt: false, shout: false, wBehind: false };
  var CAPS = {
    V1: { name: 'V1 BIG HEAD', leg: 16, torso: 17, lean0: 0, hx: 1, hy: 13, hrx: 10.5, hry: 10, shW: 12, shY: 1.5, hipW: 9, st: 4, kb: 0.5, legR: 2.3, armR: 1.9, ua: 6, fa: 5, handR: 2.3,
      bootB: 2.5, bootF: 4.5, bootH: 4, neckR: 2.5, shadeW: 1, coat: null, blade: 17, eyeW: 3, eyeH: 3, eyeY: 0.5, mouthW: 2,
      scW: 6.5, scH: 3.4, scKnot: 8, tailLen: 17, tailDrop: 0.45, tailAmp: 2.2, tailR0: 2.8, tailR1: 2.2,
      spikes: [[-160, 22, 6, -3], [-125, 20, 8, -2], [-90, 18, 8, 0], [-55, 18, 6, 2], [175, 20, 4, -2]] },
    V2: { name: 'V2 HERO', leg: 24, torso: 18, lean0: 0.5, hx: 1, hy: 9.5, hrx: 7.3, hry: 7.8, shW: 20, shY: 2, hipW: 10, st: 5, kb: 1, legR: 2.5, armR: 2.2, ua: 8.5, fa: 7.5, handR: 2.4,
      bootB: 2.5, bootF: 5, bootH: 5, neckR: 2.4, shadeW: 2, coat: 'short', blade: 26, eyeW: 2, eyeH: 3, eyeY: -0.2, mouthW: 2,
      scW: 4.5, scH: 2.4, scKnot: 0, tailLen: 22, tailDrop: 0.08, tailAmp: 2.6, tailR0: 2.1, tailR1: 1.7,
      spikes: [[-155, 22, 5, -3], [-120, 20, 6, -2], [-85, 18, 6, 0], [-50, 16, 4, 2], [175, 20, 3, -2]] },
    V3: { name: 'V3 SILHOUETTE', leg: 22, torso: 17, lean0: 0.5, hx: 1, hy: 9, hrx: 8, hry: 8.3, shW: 17, shY: 2, hipW: 10, st: 5, kb: 1, legR: 2.4, armR: 2.1, ua: 8, fa: 7, handR: 2.3,
      bootB: 2.5, bootF: 5, bootH: 5, neckR: 2.4, shadeW: 2, coat: 'long', blade: 24, eyeW: 2, eyeH: 3, eyeY: -0.2, mouthW: 2, hat: true, hatTip: -18,
      scW: 4.8, scH: 2.5, scKnot: 0, tailLen: 14, tailDrop: 0.3, tailAmp: 1.8, tailR0: 2.0, tailR1: 1.6,
      spikes: [[-35, 18, 4, 1], [170, 20, 4, -2], [145, 20, 3, -2]] }
  };
  var BRS_ = {
    V1: { name: 'V1 BIG HEAD', leg: 14, torso: 18, lean0: 1, hx: 1.5, hy: 12.5, hrx: 11, hry: 10.8, shW: 16, shY: 2, hipW: 11, st: 5, kb: 1, legR: 2.6, armR: 2.2, ua: 6, fa: 5.5, handR: 3.2,
      bootB: 2.5, bootF: 4.5, bootH: 4, neckR: 3, shadeW: 1, eyeW: 3, eyeH: 3, eyeY: 0.4, mouthW: 4, tails: 2, tailLen: 8, tailDrop: 2, tailAmp: 1.2, belly: [7, 6] },
    V2: { name: 'V2 BRUTE', leg: 17, torso: 25, lean0: 7, hx: 9, hy: 3, hrx: 5.6, hry: 6, shW: 20, shY: 6, hipW: 12, st: 6, kb: 2, legR: 3.2, armR: 3.9, ua: 11, fa: 11, handR: 5,
      bootB: 3, bootF: 5, bootH: 5, neckR: 3.5, shadeW: 2, eyeW: 2, eyeH: 2, eyeY: 0, mouthW: 3, tails: 2, tailLen: 6, tailDrop: 2, tailAmp: 1, hump: [4, 4, 11, 9], belly: [9, 8] },
    V3: { name: 'V3 SILHOUETTE', leg: 21, torso: 20, lean0: 6, hx: 4, hy: 8, hrx: 7, hry: 7.2, shW: 15, shY: 2, hipW: 10, st: 7, kb: 2.5, legR: 2.5, armR: 2.1, ua: 8, fa: 7.5, handR: 2.8,
      bootB: 2.5, bootF: 5, bootH: 5, neckR: 2.5, shadeW: 2, eyeW: 2, eyeH: 3, eyeY: -0.5, mouthW: 3, tails: 2, tailLen: 15, tailDrop: 1, tailAmp: 2.4, club: 17, hump: [3, 2, 7, 6] }
  };
  function cap(o) { return Object.assign({}, o); }
  // poses: idle base per version, then attack (6) and hurt (2) frames as changes on the base
  var CP = {
    V1: { idle: { aB1: 110, aB2: 80, aF1: 70, aF2: 0, wa: -55 },
      attack: [{ dx: -1, lean: -2, cr: 1, aF1: -150, aF2: -160, wa: -120, aB1: 40, aB2: -10, wBehind: true }, { dx: -2, lean: -3, cr: 2, aF1: -165, aF2: -172, wa: -140, aB1: 30, aB2: -20, shout: true, wBehind: true },
        { dx: 3, lean: 3, cr: 1, aF1: -35, aF2: -10, wa: -10, aB1: 140, aB2: 120, shout: true, arc: [-95, -15, 30, 2.6] }, { dx: 5, lean: 4, cr: 2, stF: 2, aF1: 25, aF2: 40, wa: 55, aB1: 150, aB2: 130, shout: true, arc: [-50, 60, 27, 2.8] },
        { dx: 3, lean: 2, cr: 1, aF1: 50, aF2: 25, wa: 15 }, { dx: 1, lean: 1, aF1: 65, aF2: 8, wa: -35 }],
      hurt: [{ dx: -3, lean: -3, hdx: -1, hurt: true, aF1: 115, aF2: 135, wa: 85, aB1: -150, aB2: -170 }, { dx: -2, lean: -2, cr: 1, hurt: true, aF1: 100, aF2: 110, wa: 70, aB1: 160, aB2: 150 }] },
    V2: { idle: { aB1: 115, aB2: 95, aF1: 35, aF2: -15, wa: -22 },
      attack: [{ dx: -1, lean: -2, cr: 1, aF1: -150, aF2: -160, wa: -120, aB1: 40, aB2: 0, wBehind: true }, { dx: -2, lean: -3, cr: 2, aF1: -165, aF2: -172, wa: -140, aB1: 30, aB2: -15, shout: true, wBehind: true },
        { dx: 4, lean: 3, cr: 1, stF: 2, aF1: -35, aF2: -12, wa: -8, aB1: 150, aB2: 130, shout: true, arc: [-88, -10, 38, 3] }, { dx: 6, lean: 4, cr: 2, stF: 3, aF1: 20, aF2: 35, wa: 45, aB1: 155, aB2: 140, shout: true, arc: [-45, 55, 40, 3.2] },
        { dx: 4, lean: 2, cr: 1, stF: 2, aF1: 40, aF2: 10, wa: 5 }, { dx: 1, lean: 1, aF1: 38, aF2: -10, wa: -18 }],
      hurt: [{ dx: -3, lean: -3, hdx: -1, hurt: true, aF1: 100, aF2: 120, wa: 70, aB1: -150, aB2: -170 }, { dx: -2, lean: -2, cr: 1, hurt: true, aF1: 85, aF2: 100, wa: 50, aB1: 165, aB2: 150 }] },
    V3: { idle: { aB1: 100, aB2: 75, aF1: 75, aF2: -60, wa: -163 },
      attack: [{ dx: -1, lean: -2, cr: 1, aF1: -150, aF2: -160, wa: -120, aB1: 40, aB2: -5, wBehind: true }, { dx: -2, lean: -3, cr: 2, aF1: -165, aF2: -172, wa: -140, aB1: 30, aB2: -15, shout: true, wBehind: true },
        { dx: 4, lean: 3, cr: 1, stF: 2, aF1: -35, aF2: -10, wa: -10, aB1: 150, aB2: 130, shout: true, arc: [-100, -12, 36, 3] }, { dx: 6, lean: 4, cr: 2, stF: 3, aF1: 22, aF2: 38, wa: 50, aB1: 155, aB2: 140, shout: true, arc: [-45, 58, 34, 3] },
        { dx: 4, lean: 2, cr: 1, stF: 2, aF1: 45, aF2: 10, wa: 0 }, { dx: 1, lean: 1, aF1: 75, aF2: -55, wa: -155 }],
      hurt: [{ dx: -3, lean: -3, hdx: -1, hurt: true, aF1: 105, aF2: 125, wa: 75, aB1: -150, aB2: -170 }, { dx: -2, lean: -2, cr: 1, hurt: true, aF1: 90, aF2: 105, wa: 55, aB1: 165, aB2: 150 }] }
  };
  var BP = {
    V1: { idle: { aB1: 55, aB2: -55, aF1: 35, aF2: -65 },
      attack: [{ dx: -1, lean: -2, cr: 1, aF1: 150, aF2: -120, aB1: 40, aB2: -70 }, { dx: -2, lean: -3, cr: 2, aF1: 165, aF2: -110, aB1: 30, aB2: -80, shout: true },
        { dx: 4, lean: 3, cr: 1, stF: 2, aF1: 0, aF2: -4, aB1: 120, aB2: 80, shout: true, arc: [-65, 65, 6, 2], arcAt: 'hand' }, { dx: 6, lean: 4, cr: 1, stF: 3, aF1: -4, aF2: -8, aB1: 130, aB2: 90, shout: true, arc: [-70, 70, 9, 2.4], arcAt: 'hand' },
        { dx: 3, lean: 2, aF1: 20, aF2: -40, aB1: 70, aB2: -40 }, { dx: 1, lean: 1, aF1: 30, aF2: -60, aB1: 58, aB2: -55 }],
      hurt: [{ dx: -3, lean: -3, hdx: -1, hurt: true, aF1: 120, aF2: 150, aB1: -140, aB2: -170 }, { dx: -2, lean: -2, cr: 1, hurt: true, aF1: 100, aF2: 120, aB1: 150, aB2: 140 }] },
    V2: { idle: { aB1: 95, aB2: 100, aF1: 75, aF2: 88 },
      attack: [{ dx: -1, lean: -2, cr: 1, aF1: 165, aF2: 150, aB1: 70, aB2: 60 }, { dx: -2, lean: -3, cr: 2, aF1: -150, aF2: -115, aB1: 60, aB2: 40, shout: true },
        { dx: 3, lean: 2, cr: 1, stF: 2, aF1: -30, aF2: 0, aB1: 120, aB2: 110, shout: true, arc: [-100, -5, 24, 3] }, { dx: 5, lean: 3, cr: 2, stF: 3, aF1: 25, aF2: 55, aB1: 125, aB2: 115, shout: true, arc: [-40, 75, 22, 3.2] },
        { dx: 3, lean: 1, cr: 1, aF1: 50, aF2: 75, aB1: 105, aB2: 105 }, { dx: 1, lean: 0, aF1: 70, aF2: 85, aB1: 98, aB2: 100 }],
      hurt: [{ dx: -3, lean: -3, hdx: -1, hurt: true, aF1: 125, aF2: 140, aB1: 130, aB2: 150 }, { dx: -2, lean: -2, cr: 1, hurt: true, aF1: 105, aF2: 115, aB1: 110, aB2: 120 }] },
    V3: { idle: { aB1: 45, aB2: -40, aF1: 60, aF2: -30, wa: -60 },
      attack: [{ dx: -1, lean: -2, cr: 1, aF1: -150, aF2: -160, wa: -115, aB1: 40, aB2: -20, wBehind: true }, { dx: -2, lean: -3, cr: 2, aF1: -165, aF2: -172, wa: -135, aB1: 30, aB2: -30, shout: true, wBehind: true },
        { dx: 4, lean: 3, cr: 1, stF: 2, aF1: -35, aF2: -10, wa: -15, aB1: 130, aB2: 100, shout: true, arc: [-100, -15, 30, 2.8] }, { dx: 6, lean: 4, cr: 2, stF: 3, aF1: 22, aF2: 40, wa: 55, aB1: 140, aB2: 110, shout: true, arc: [-45, 60, 28, 3] },
        { dx: 3, lean: 2, cr: 1, aF1: 45, aF2: 0, wa: 0, aB1: 70, aB2: -20 }, { dx: 1, lean: 1, aF1: 58, aF2: -25, wa: -50, aB1: 50, aB2: -35 }],
      hurt: [{ dx: -3, lean: -3, hdx: -1, hurt: true, aF1: 110, aF2: 130, wa: 80, aB1: -140, aB2: -170 }, { dx: -2, lean: -2, cr: 1, hurt: true, aF1: 95, aF2: 110, wa: 60, aB1: 150, aB2: 140 }] }
  };
  var IDLE_BOB = [0, 0, 1, 1];
  function pose(T, anim, i) {
    var p = Object.assign({}, BASE, T.idle);
    if (anim === 'idle') { p.bob = IDLE_BOB[i]; p.ph = i; p.aF1 += p.bob * 2; p.aB1 -= p.bob * 2; }
    else { var q = T[anim][i]; Object.assign(p, q); p.wMid = !!q.wMid; p.wBehind = !!q.wBehind; p.ph = i; }
    return p;
  }

  /* ------------------------------------------------------------ build every frame */
  var ANIMS = { idle: 4, attack: 6, hurt: 2 };
  function toCanvas(R, pal, black) {
    var c = document.createElement('canvas'); c.width = AW; c.height = AH; var g = c.getContext('2d'), im = g.createImageData(AW, AH), d = im.data;
    var rgb = pal.map(function (h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; });
    for (var i = 0; i < R.g.length; i++) { var v = R.g[i]; if (v < 0) continue; var q = black ? [0, 0, 0] : rgb[v]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }
  function bbox(R) { var x0 = AW, x1 = -1, y0 = AH, y1 = -1; for (var i = 0; i < R.g.length; i++) if (R.g[i] >= 0) { var x = i % AW, y = (i / AW) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0: x0, x1: x1, y0: y0, y1: y1, h: y1 - y0 + 1, w: x1 - x0 + 1 }; }
  var FIG = {};   // FIG['cap.V1'] = { pal, frames: { idle: [{c, s}], ... }, box }
  function buildNew() {
    [['cap', CAPS, CP, CAP_PAL, capDraw], ['br', BRS_, BP, BR_PAL, brDraw]].forEach(function (G) {
      Object.keys(G[1]).forEach(function (v) {
        var S = G[1][v], key = G[0] + '.' + v, F = FIG[key] = { pal: G[3], frames: {}, name: S.name }, used = {}, strays = 0, open = 0, cleaned = 0;
        Object.keys(ANIMS).forEach(function (an) {
          F.frames[an] = [];
          for (var i = 0; i < ANIMS[an]; i++) {
            var R = new Raster(); cleaned += G[4](R, S, pose(G[2][v], an, i)) || 0;
            for (var j = 0; j < R.g.length; j++) if (R.g[j] >= 0) used[R.g[j]] = 1;
            strays += R.strays(); open += R.openEdge();
            F.frames[an].push({ c: toCanvas(R, G[3]), s: toCanvas(R, G[3], true), R: R });
            if (an === 'idle' && i === 0) F.box = bbox(R);
          }
        });
        // head share: from the top of the figure to the chin (head centre + jaw), idle frame 0
        var P0 = pose(G[2][v], 'idle', 0), k0 = skel(S, P0), chin = k0.hc.y + S.hry + (G[0] === 'br' ? 0.5 : 0);
        RD.stats[key] = { name: S.name, colours: Object.keys(used).length, paletteSize: G[3].length, artHeight: F.box.h, screenHeight: F.box.h * K, artWidth: F.box.w,
          headPct: Math.round(100 * (chin - F.box.y0) / F.box.h), strayPixels: strays, openOutlinePixels: open, strayFixedByCleanup: cleaned };
      });
    });
  }

  /* ------------------------------------------------------------ old sprites (PEOPLE, read-only) */
  var OLD = {};
  function buildOld() {
    [['cap', PEOPLE.avatar(), false], ['br', PEOPLE.enemy('m1_brawler'), true]].forEach(function (o) {
      var h = o[1], F = OLD[o[0]] = { frames: {} };
      [['idle', 'idle'], ['attack', 'attack'], ['hurt', 'hit']].forEach(function (a) {
        var n = PEOPLE.len(h, a[1]) || 8; F.frames[a[0]] = [];
        for (var t = 0; t < n; t++) { var c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
          PEOPLE.draw(g, h, 100, 130, { size: 'stage', anim: a[1], tick: t, flip: o[2] });
          var s = document.createElement('canvas'); s.width = 200; s.height = 150; var sg = s.getContext('2d'); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#000'; sg.fillRect(0, 0, 200, 150);
          F.frames[a[0]].push({ c: c, s: s }); }
      });
      var d = F.frames.idle[0].c.getContext('2d').getImageData(0, 0, 200, 150).data, y0 = 150, y1 = -1, x0 = 200, x1 = -1, cols = {};
      for (var i = 0; i < 200 * 150; i++) if (d[i * 4 + 3] > 60) { var x = i % 200, y = (i / 200) | 0; y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); cols[d[i * 4] + ',' + d[i * 4 + 1] + ',' + d[i * 4 + 2]] = 1; }
      F.box = { x0: x0 - 100, x1: x1 - 100, y0: y0 - 130, y1: y1 - 130, h: y1 - y0 + 1 };
      RD.stats['old.' + o[0]] = { artHeight: F.box.h, screenHeight: F.box.h * 2, colours: Object.keys(cols).length };
    });
  }

  /* ------------------------------------------------------------ the backdrop (a plain copy of the slice2 colours, sampled from r2-rest.png) */
  var SKY = ['#2a1e44', '#3e2652', '#5e3062', '#8a4468', '#b0606c', '#c87a6a'];
  function band(top, h, feet) {
    var skyEnd = feet - 40, hullTop = feet - 40, deckTop = feet - 16, i, n = SKY.length;
    for (i = 0; i < n; i++) { var y0 = top + Math.round((skyEnd - top) * i / n), y1 = top + Math.round((skyEnd - top) * (i + 1) / n); V.fillStyle = SKY[i]; V.fillRect(0, y0, W, y1 - y0); }
    V.fillStyle = '#4a3058'; V.fillRect(0, hullTop - 6, W, 6);                 // the far sea / shadow line
    V.fillStyle = '#3a2220'; V.fillRect(0, hullTop, W, deckTop - hullTop);      // the dark hull band (bulwark)
    V.fillStyle = '#2a1818'; for (i = hullTop + 7; i < deckTop; i += 8) V.fillRect(0, i, W, 2);
    V.fillStyle = '#533427'; V.fillRect(0, hullTop, W, 2);
    V.fillStyle = '#2a1818'; for (i = 20; i < W; i += 96) V.fillRect(i, hullTop, 6, deckTop - hullTop);
    V.fillStyle = '#8e5e38'; V.fillRect(0, deckTop, W, top + h - deckTop);       // the warm deck
    V.fillStyle = '#3e2616'; V.fillRect(0, deckTop, W, 3);
    V.fillStyle = '#86562f'; for (i = deckTop + 9; i < top + h; i += 9) V.fillRect(0, i, W, 2);
    V.fillStyle = '#6e4428'; for (i = 0; i < 40; i++) V.fillRect((i * 173) % W, deckTop + 3 + ((i * 7) % 3) * 9, 2, 9);
  }

  /* ------------------------------------------------------------ layout */
  var COLS = [160, 480, 800, 1120], LAB = ['OLD', 'V1', 'V2', 'V3'];
  var ROW1 = { top: 0, h: 156, feet: 150 }, ROW2 = { top: 156, h: 132, feet: 280 };
  var STRIPS = [{ top: 288, h: 144 }, { top: 432, h: 144 }, { top: 576, h: 144 }];
  STRIPS.forEach(function (s) { s.feet = s.top + 139; });
  var ACT = [];   // every figure on the page
  function addFig(kind, key, x, feet, flip, strip) { ACT.push({ kind: kind, key: key, x: x, feet: feet, flip: flip, strip: strip, anim: 'idle', t0: 0, off: ACT.length * 137 }); }
  function layout() {
    addFig('old', 'cap', COLS[0], ROW1.feet, false); addFig('old', 'br', COLS[0], ROW2.feet, true);
    ['V1', 'V2', 'V3'].forEach(function (v, i) { addFig('new', 'cap.' + v, COLS[i + 1], ROW1.feet, false); addFig('new', 'br.' + v, COLS[i + 1], ROW2.feet, true); });
    ['V1', 'V2', 'V3'].forEach(function (v, i) { var s = STRIPS[i]; addFig('new', 'cap.' + v, 388, s.feet, false, v); [772, 862, 952].forEach(function (x) { addFig('new', 'br.' + v, x, s.feet, true, v); }); });
  }
  var DUR = { idle: [200, 200, 200, 200], attack: [130, 130, 70, 100, 110, 120], hurt: [150, 190] };
  var OLDT = { idle: 100, attack: 80, hurt: 90 };
  function frameOf(f, now) {
    var src = f.kind === 'old' ? OLD[f.key] : FIG[f.key], el = now - f.t0;
    if (f.anim !== 'idle') {
      var seq = f.kind === 'old' ? src.frames[f.anim].map(function () { return OLDT[f.anim]; }) : DUR[f.anim], tot = 0, i;
      for (i = 0; i < seq.length; i++) { if (el < tot + seq[i]) return src.frames[f.anim][i]; tot += seq[i]; }
      if (f.anim === 'attack') { f.anim = 'hurt'; f.t0 = f.t0 + tot; return frameOf(f, now); }
      f.anim = 'idle';
    }
    var fr = src.frames.idle, per = f.kind === 'old' ? OLDT.idle : 200;
    return fr[Math.floor((now + f.off) / per) % fr.length];
  }
  function blit(f, fr) {
    var img = RD.sil ? fr.s : fr.c;
    V.save();
    if (f.kind === 'old') { if (f.flip) { /* old frames are drawn flipped already */ } V.drawImage(img, f.x - 200, f.feet - 260, 400, 300); }
    else { V.translate(f.x, 0); if (f.flip) V.scale(-1, 1); V.drawImage(img, -OX * K, f.feet - GY * K, AW * K, AH * K); }
    V.restore();
  }
  function figBox(f) {   // screen box of the idle figure, for clicks and bars
    if (f.kind === 'old') { var b = OLD[f.key].box; return { x0: f.x + b.x0 * 2, x1: f.x + b.x1 * 2, y0: f.feet + b.y0 * 2, y1: f.feet + b.y1 * 2 }; }
    var B = FIG[f.key].box, a = (B.x0 - OX) * K, c = (B.x1 + 1 - OX) * K;
    return { x0: f.flip ? f.x - c : f.x + a, x1: f.flip ? f.x - a : f.x + c, y0: f.feet + (B.y0 - GY) * K, y1: f.feet + (B.y1 + 1 - GY) * K };
  }
  function bar(x, y, w, h, col, back, edge) { V.fillStyle = '#140C1C'; V.fillRect(x - 2, y - 2, w + 4, h + 4); V.fillStyle = back; V.fillRect(x, y, w, h); V.fillStyle = col; V.fillRect(x, y, w, h); V.fillStyle = edge; V.fillRect(x, y, w, 2); }
  function text(s, x, y, size, col, align) { V.font = size + "px 'Jersey 25', monospace"; V.textAlign = align || 'left'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round'; V.lineWidth = 4; V.strokeStyle = '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y); }
  function draw(now) {
    var t = RD.freeze !== null ? RD.freeze : now;
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    band(ROW1.top, ROW1.h, ROW1.feet); band(ROW2.top, ROW2.h, ROW2.feet); STRIPS.forEach(function (s) { band(s.top, s.h, s.feet); });
    V.fillStyle = '#05070F'; [ROW1.top + ROW1.h, ROW2.top + ROW2.h].forEach(function (y) { V.fillRect(0, y - 1, W, 2); }); STRIPS.forEach(function (s) { V.fillRect(0, s.top + s.h - 1, W, 2); });
    for (var c = 1; c < 4; c++) { V.fillStyle = 'rgba(5,7,15,0.55)'; V.fillRect(COLS[c] - 160 - 1, 0, 2, ROW2.top + ROW2.h); }
    ACT.forEach(function (f) { var fr = RD.freeze !== null ? (f.kind === 'old' ? OLD[f.key] : FIG[f.key]).frames.idle[0] : frameOf(f, t); blit(f, fr); });
    ACT.forEach(function (f) { if (!f.strip) return; var b = figBox(f), s = STRIPS[['V1', 'V2', 'V3'].indexOf(f.strip)], y = Math.max(s.top + 4, b.y0 - 12);
      if (f.key.indexOf('cap') === 0) bar(f.x - 33, y, 66, 8, '#4ADE6A', '#123A24', '#B8F07C'); else bar(f.x - 28, y, 56, 8, '#E8402C', '#3A0A12', '#FF8A70'); });
    LAB.forEach(function (l, i) { text(l, COLS[i] - 150, 24, 26, '#FFD23C'); });
    text('CAPTAIN', COLS[0] - 150, 44, 16, '#FFF4D8'); text('BRAWLER (enemy)', COLS[0] - 150, ROW2.top + 20, 16, '#FFF4D8');
    [1, 2, 3].forEach(function (i) { text(FIG['cap.V' + i].name, COLS[i] - 150, 44, 16, '#FFF4D8'); });
    STRIPS.forEach(function (s, i) { text('V' + (i + 1) + ' LINE-UP', 10, s.top + 24, 24, '#FFD23C'); });
  }
  function loop(now) { try { draw(now); } catch (e) { RD.errors.push(String(e && e.stack || e)); } requestAnimationFrame(loop); }

  cv.addEventListener('click', function (e) {
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    for (var i = ACT.length - 1; i >= 0; i--) { var f = ACT[i], b = figBox(f); if (x >= b.x0 - 4 && x <= b.x1 + 4 && y >= b.y0 - 4 && y <= b.y1 + 4) { f.anim = 'attack'; f.t0 = now; break; } }
  });
  var btn = document.getElementById('sil');
  btn.addEventListener('click', function () { RD.sil = !RD.sil; btn.classList.toggle('on', RD.sil); });
  RD.setSil = function (on) { RD.sil = !!on; btn.classList.toggle('on', RD.sil); };

  /* ------------------------------------------------------------ the attack strip and zoom helpers (for shoot.js) */
  RD.attackStrip = function (anim) { anim = anim || 'attack';
    var keys = ['cap.V1', 'cap.V2', 'cap.V3', 'br.V1', 'br.V2', 'br.V3'], s = 3, cw = AW * s, ch = AH * s, c = document.createElement('canvas'); c.width = 130 + cw * 6; c.height = ch * keys.length;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    keys.forEach(function (k, r) { g.fillStyle = r % 2 ? '#7a4e30' : '#8e5e38'; g.fillRect(0, r * ch, c.width, ch);
      g.font = "26px 'Jersey 25', monospace"; g.fillStyle = '#FFF4D8'; g.fillText((k.indexOf('cap') === 0 ? 'CAPTAIN ' : 'BRAWLER ') + k.split('.')[1], 8, r * ch + 30);
      FIG[k].frames[anim].forEach(function (fr, i) { g.save(); var x = 130 + i * cw; if (k.indexOf('br') === 0) { g.translate(x + cw, 0); g.scale(-1, 1); g.drawImage(fr.c, 0, r * ch, cw, ch); } else g.drawImage(fr.c, x, r * ch, cw, ch); g.restore();
        g.fillStyle = '#05070F'; g.fillRect(x, r * ch, 1, ch); g.fillStyle = '#FFD23C'; g.font = "20px 'Jersey 25', monospace"; g.fillText(['wind 1', 'wind 2', 'strike 1', 'strike 2', 'recover 1', 'recover 2'][i], x + 6, r * ch + ch - 8); }); });
    return c.toDataURL('image/png').split(',')[1];
  };
  RD.zoom = function (row) {   // the four columns of a row (0 captain, 1 brawler) from the page, 3x nearest neighbour
    var R0 = row ? ROW2 : ROW1, w = 300, c = document.createElement('canvas'); c.width = w * 3 * 4; c.height = R0.h * 3; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    COLS.forEach(function (x, i) { g.drawImage(cv, x - 150, R0.top, w, R0.h, i * w * 3, 0, w * 3, R0.h * 3); g.fillStyle = '#05070F'; g.fillRect(i * w * 3, 0, 3, R0.h * 3); });
    return c.toDataURL('image/png').split(',')[1];
  };
  RD.state = function () { var f = ACT.filter(function (a) { return a.key === 'cap.V2' && !a.strip; })[0]; return f.anim; };
  RD.play = function (i) { ACT[i].anim = 'attack'; ACT[i].t0 = performance.now(); };
  RD.acts = function () { return ACT.map(function (f) { var b = figBox(f); return { kind: f.kind, key: f.key, x: f.x, feet: f.feet, box: b }; }); };

  PEOPLE.ready(function () {
    try { if (window.M1CAST) M1CAST.install(); buildNew(); buildOld(); layout(); } catch (e) { RD.errors.push(String(e && e.stack || e)); console.error(e); return; }
    var go = function () { RD.ready = true; requestAnimationFrame(loop); };
    if (document.fonts && document.fonts.load) document.fonts.load("26px 'Jersey 25'").then(go, go); else go();
  });
})();
