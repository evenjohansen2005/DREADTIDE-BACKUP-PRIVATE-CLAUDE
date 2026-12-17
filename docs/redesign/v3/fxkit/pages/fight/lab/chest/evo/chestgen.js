/* THE CHEST GENERATOR (brief 104, 2026-12-15). genome -> an in-style pixel chest (ART-DIRECTION rule 0): drawn at ART resolution on an 88 x 80 canvas,
   side view, flat blocks (3 tones + 1 highlight per material, light from the top left), a 1-art-px dark outline, then scaled by WHOLE numbers only.
   window.CHESTGEN = { render(g, artScale) -> canvas, idle(ctx, g, x, y, artScale, t), bake(g) -> { cv, bbox, anchors, metrics }, NW, NH, FX, FY }
   x, y = the floor point under the chest's centre in ctx px. Auras (glints, motes, bubbles, specks, arcs, halo) are particles on the art grid; glow may be smooth. */
(function () {
  'use strict';
  var G = window.GENOME, NW = 88, NH = 80, FX = 44, FY = 72;

  /* ---------- colour ---------- */
  function hx(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function toHex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, u) { var A = hx(a), B = hx(b); return toHex([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u]); }
  function rgb2hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; function f(p, q, t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    if (!s) return [l * 255, l * 255, l * 255]; var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255]; }
  function shift(c, dh, dv) { if (!dh && !dv) return c; var H = rgb2hsl(hx(c)); return toHex(hsl2rgb(H[0] + dh, H[1], Math.max(0, Math.min(1, H[2] * (1 + dv))))); }
  function shiftR(R, dh, dv) { var o = {}; for (var k in R) o[k] = typeof R[k] === 'string' && R[k][0] === '#' ? shift(R[k], dh, dv) : R[k]; return o; }

  /* ---------- materials: 3 tones + 1 highlight, a pattern, a glow colour (aura 'material') ---------- */
  var MAT = {
    oak: { d: '#4a2c18', m: '#7a4a28', l: '#a46a3a', h: '#d4a066', pat: 'plank', glow: '#FFC04A' },
    tarred: { d: '#160f0c', m: '#2c211b', l: '#4a3729', h: '#7a6048', pat: 'plank', glow: '#FF9A3A' },
    driftwood: { d: '#5e5040', m: '#94826a', l: '#c2b092', h: '#ece0c2', pat: 'plank', glow: '#86F2E0' },
    iron: { d: '#262830', m: '#4a4e58', l: '#7c828c', h: '#b4b8c0', pat: 'metal', glow: '#4AA0FF' },
    gold: { d: '#a05a08', m: '#eca422', l: '#ffcc3a', h: '#fff4b0', pat: 'metal', glow: '#FFD23C' },
    silver: { d: '#4e5870', m: '#8e9ab0', l: '#c8d2e2', h: '#ffffff', pat: 'metal', glow: '#BFE8FF' },
    crystal: { d: '#1c3c94', m: '#3a7ad6', l: '#8cc2f8', h: '#eaf7ff', pat: 'facet', glow: '#8CC2F8' },
    coral: { d: '#8e2236', m: '#d84a60', l: '#ff8484', h: '#ffd4c4', pat: 'pore', glow: '#FF7A8A' },
    blackpearl: { d: '#0e0b16', m: '#272036', l: '#463a5e', h: '#a092d0', pat: 'sheen', glow: '#19D3C5' },
    bone: { d: '#7e6e50', m: '#c4b48c', l: '#e8dcb6', h: '#fffaea', pat: 'rib', glow: '#5CE06A' },
    ruby: { d: '#5a0814', m: '#a01a26', l: '#d83a3a', h: '#ff8068', pat: 'sheen', glow: '#FF2E63' },
    seaglass: { d: '#155a4e', m: '#2e9a80', l: '#72d6b2', h: '#d4fff0', pat: 'facet', glow: '#7ADCB8' }
  };
  var FIX = {   // parts with their own fixed ramps
    rope: { d: '#6a4a1e', m: '#b08848', l: '#e0c488', h: '#f4e2b4' }, flesh: { d: '#3a0c2c', m: '#7c2258', l: '#bc4a7e', h: '#f4a6c6' },
    kelp: { d: '#163012', m: '#2e5a1e', l: '#4a8a2c', h: '#86c450' }, shell: { d: '#a85a62', m: '#eca49c', l: '#ffd6c6', h: '#fff4ec' },
    coralO: { d: '#a8301e', m: '#f06a3a', l: '#ffa060', h: '#ffe0b0' }, star: { d: '#b03a10', m: '#f07020', l: '#ffa040', h: '#ffe0a0' },
    pearl: { d: '#9a8cb0', m: '#e2d8ee', l: '#f8f2ff', h: '#ffffff' }, beak: { d: '#0c0806', m: '#2a1e16', l: '#5a4232', h: '#b09070' },
    barn: { d: '#3a443e', m: '#727e6c', l: '#a0aa90', h: '#c8d0b8' }, iron: MAT.iron
  };
  var COL = { COMMON: '#C8D0DC', UNCOMMON: '#5CE06A', RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63', CALAMITY: '#19D3C5' };
  function gemRamp(c) { if (c === 'CAL') return { d: '#0B1026', m: '#19D3C5', l: '#8ff0e6', h: '#E8FFF9' }; return { d: mix(c, '#000000', 0.55), m: c, l: mix(c, '#ffffff', 0.45), h: mix(c, '#ffffff', 0.85) }; }

  /* ---------- hashing ---------- */
  function hstr(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function hh(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  /* ---------- the painter ---------- */
  function Pn(c) { this.c = c; }
  Pn.prototype.r = function (x, y, w, h, col) { if (w <= 0 || h <= 0 || !col) return; this.c.fillStyle = col; this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  Pn.prototype.p = function (x, y, col) { this.r(x, y, 1, 1, col); };
  Pn.prototype.blk = function (x, y, w, h, P) { this.r(x, y, w, h, P.m); this.r(x, y, w, 1, P.h); this.r(x, y + 1, 1, h - 1, P.l); this.r(x + w - 1, y + 1, 1, h - 1, P.d); this.r(x + 1, y + h - 1, w - 1, 1, P.d); };
  Pn.prototype.line = function (pts, col, w) { w = w || 1; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) || 1;
    for (var k = 0; k <= n; k++) this.r(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), w, w, col); } };
  Pn.prototype.map = function (x, y, rows, P) { var self = this; rows.forEach(function (row, j) { for (var i = 0; i < row.length; i++) { var ch = row[i]; if (ch !== '.' && ch !== ' ') self.p(x + i, y + j, P[ch]); } }); };

  /* ================= BAKE: genome -> native canvas (with outline) ================= */
  var CACHE = {};
  /* v2 (round 2): the BIG chests live in chestbig.js; CHESTGEN.mode = 'big' (default when it is loaded) | 'v1' (?v1 on the page) */
  function bake(g) { if (window.CHESTGEN.mode === 'big' && window.CHESTBIG) return window.CHESTBIG.bake(g); return bakeV1(g); }
  function bakeV1(g) {
    var key = G.key(g); if (CACHE[key]) return CACHE[key];
    var D = G.decode(g), R = G.rng(hstr(key)), cv = document.createElement('canvas'); cv.width = NW; cv.height = NH;
    var cx = cv.getContext('2d'), pn = new Pn(cx), anchors = [];
    function mark(n, x, y) { anchors.push({ name: n, x: x, y: y }); }
    var Bm = shiftR(MAT[D.mat], D.hue, D.val), Lm = shiftR(MAT[D.lidMat], D.hue, D.val), Km = shiftR(MAT[D.bandMat], D.hue * 0.5, D.val);
    var auraHex = D.auraCol === 'material' ? MAT[D.mat].glow : COL[D.auraCol], Gm = gemRamp(D.auraCol === 'CALAMITY' ? 'CAL' : auraHex);
    var ink = mix(Bm.d, '#05030a', 0.72);
    /* metal for small hardware (locks, caps, studs): the band material if it is a hard material, else iron */
    var hard = { iron: 1, gold: 1, silver: 1, bone: 1, blackpearl: 1, crystal: 1, seaglass: 1, coral: 0 }, Hw = hard[D.bandMat] ? Km : shiftR(MAT.iron, 0, D.val);

    /* --- dimensions --- */
    var w = D.w, bh = D.h, shape = D.shape, lidT = D.lid;
    if (shape === 'coffer') { bh = Math.max(11, Math.round(bh * 0.7)); w = Math.min(48, w + 6); }
    if (shape === 'strongbox') { w = Math.max(20, Math.round(w * 0.74)); bh = Math.min(28, bh + 6); }
    if (shape === 'clam') { bh = Math.max(10, Math.round(bh * 0.72)); if (lidT !== 'dome') lidT = 'arch'; }
    if (w % 2) w++;
    var footH = shape === 'footed' ? 3 : 0, yb = FY - 1 - footH, top = yb - bh + 1;
    var lh = Math.max(3, Math.round(bh * D.lidR)); if (shape === 'clam') lh = Math.max(lh, Math.round(bh * 0.8));
    function bspan(r) { var hw = w / 2;
      if (shape === 'tapered') hw = w / 2 - 2.5 * r / Math.max(1, bh - 1);
      else if (shape === 'barrel') hw = w / 2 - 2 + 2.2 * Math.sin(Math.PI * (r + 0.5) / bh);
      else if (shape === 'clam') { var cr = Math.max(0, r + 0.5 - bh * 0.35) / (bh * 0.65 + 0.6); hw = Math.max(w * 0.3, (w / 2) * Math.sqrt(Math.max(0, 1 - cr * cr))); }
      return [Math.round(FX - hw), Math.round(FX + hw) - 1]; }
    var t0 = bspan(0), lw = (t0[1] - t0[0] + 1) + (shape === 'clam' ? 0 : 2), lx = FX - lw / 2, lt = top - lh;
    var hwL = lw / 2;
    function ltrim(j) {   // trim (px each side) of lid row j (0 = top)
      var u = (lh - j - 0.5) / lh;   // 1 at the top, 0 at the bottom
      switch (lidT) {
        case 'flat': return j === 0 ? 1 : 0;
        case 'dome': return Math.round((hwL - 1) * 0.55 * (1 - Math.sqrt(Math.max(0, 1 - u * u))) + (j === 0 ? 1 : 0));
        case 'arch': return Math.round((hwL - 1) * (1 - Math.sqrt(Math.max(0, 1 - u * u))));
        case 'gable': return Math.round((hwL - 1.5) * Math.max(0, 1 - (j + 1) / lh));
        case 'crown': return 0;
        case 'stepped': return j < lh / 3 ? 4 : j < (2 * lh) / 3 ? 2 : 0;
      } return 0; }
    function lspan(j) { var t = ltrim(j); return [Math.round(lx + t), Math.round(lx + lw - 1 - t)]; }
    function span(y) { if (y >= top && y <= yb) return bspan(y - top); if (y >= lt && y < top) return lspan(y - lt); return null; }
    var orn = {}; D.orn.forEach(function (o) { orn[o] = 1; });

    /* ---------- BACK: things that rise from behind the lid ---------- */
    if (orn.spires) { var Sp = D.auraCol === 'material' ? shiftR(MAT.crystal, D.hue, 0) : Gm, ns = 3 + Math.floor(R() * 3);
      for (var si = 0; si < ns; si++) { var u = (si + 0.5) / ns, sx = Math.round(lx + 3 + u * (lw - 8)), mid = 1 - Math.abs(u - 0.5) * 2, sw = 3 + Math.round(mid * 3 * R()), sh = 6 + Math.round(mid * 10 + R() * 3);
        for (var j = 0; j < sh; j++) { var tip = sh - j, cut = tip <= Math.ceil(sw / 2) ? Math.ceil(sw / 2) - tip : 0, a = sx + cut, b = sx + sw - 1 - cut; if (b < a) a = b = sx + (sw >> 1);
          var yy = lt + 2 - j; pn.r(a, yy, b - a + 1, 1, Sp.m); pn.r(a, yy, Math.max(1, (b - a + 1) >> 1), 1, Sp.l); pn.p(a, yy, Sp.h); if (b > a) pn.p(b, yy, Sp.d); }
        mark('spire', sx + sw / 2, lt + 2 - sh + 2); } }
    if (orn['coral crown']) { var Co = D.mat === 'coral' || D.lidMat === 'coral' || (D.band === 'tentacles' && D.bandN) ? FIX.coralO : shiftR(MAT.coral, 0, 0), nb = 3 + Math.floor(R() * 3);
      for (var ci = 0; ci < nb; ci++) { var cu = (ci + 0.5) / nb; if (orn.pearls && Math.abs(cu - 0.5) < 0.12) continue; var bx = Math.round(lx + 4 + cu * (lw - 9)), ch = 5 + Math.round((1 - Math.abs(cu - 0.5) * 2) * 6 + R() * 3), dir = ci % 2 ? 1 : -1;
        pn.r(bx, lt + 2 - ch, 2, ch, Co.m); pn.p(bx, lt + 2 - ch, Co.h); pn.r(bx + 1, lt + 3 - ch, 1, ch - 1, Co.d);
        var by = lt + 2 - Math.round(ch * 0.55); pn.line([[bx + (dir > 0 ? 2 : -1), by], [bx + dir * 3 + (dir > 0 ? 1 : 0), by - 2], [bx + dir * 3 + (dir > 0 ? 1 : 0), by - 4]], Co.l); pn.p(bx + dir * 3 + (dir > 0 ? 1 : 0), by - 4, Co.h);
        if (ch > 8) { var by2 = lt + 2 - Math.round(ch * 0.8); pn.line([[bx + (dir < 0 ? 2 : -1), by2], [bx - dir * 2 + (dir < 0 ? 1 : 0), by2 - 2]], Co.m); pn.p(bx - dir * 2 + (dir < 0 ? 1 : 0), by2 - 2, Co.h); } } }
    var lureAt = null;
    if (orn.lure) { var bxL = Math.round(lx + lw * 0.3), tipX = Math.round(lx - 3), tipY = lt - 14;
      pn.line([[bxL, lt + 1], [bxL - 1, lt - 6], [bxL - 3, lt - 11], [tipX + 4, tipY - 2], [tipX + 2, tipY]], shift(Lm.d, 0, 0.1), 2); pn.line([[bxL, lt], [bxL - 1, lt - 6], [bxL - 3, lt - 11]], Lm.m, 1);
      lureAt = [tipX + 1, tipY + 2]; }
    if (orn.pearls && !orn.spires) { var py = lt - 1;
      pn.r(FX - 4, py - 1, 8, 2, FIX.shell.m); pn.r(FX - 4, py - 1, 8, 1, FIX.shell.l); pn.p(FX + 3, py, FIX.shell.d);
      pn.r(FX - 2, py - 5, 4, 4, FIX.pearl.m); pn.r(FX - 1, py - 6, 2, 1, FIX.pearl.l); pn.r(FX - 2, py - 5, 2, 2, FIX.pearl.l); pn.p(FX - 1, py - 5, FIX.pearl.h); pn.r(FX, py - 2, 2, 1, FIX.pearl.d); mark('pearl', FX, py - 4); }

    /* ---------- handles (behind the body edges) ---------- */
    if (D.handle !== 'none') { var hy = top + Math.round(bh * 0.3), sp0 = bspan(hy - top);
      if (D.handle === 'rope') { var Rp = FIX.rope; pn.r(sp0[0] - 3, hy, 3, 1, Rp.m); pn.r(sp0[0] - 3, hy + 1, 1, 3, Rp.l); pn.r(sp0[0] - 3, hy + 4, 3, 1, Rp.d); pn.r(sp0[1] + 1, hy, 3, 1, Rp.m); pn.r(sp0[1] + 3, hy + 1, 1, 3, Rp.d); pn.r(sp0[1] + 1, hy + 4, 3, 1, Rp.d); }
      else { pn.r(sp0[0] - 1, hy - 1, 2, 3, Hw.d); pn.r(sp0[0] - 4, hy, 3, 1, Hw.l); pn.r(sp0[0] - 4, hy + 1, 1, 4, Hw.l); pn.r(sp0[0] - 3, hy + 5, 3, 1, Hw.d);
        pn.r(sp0[1], hy - 1, 2, 3, Hw.d); pn.r(sp0[1] + 2, hy, 3, 1, Hw.l); pn.r(sp0[1] + 4, hy + 1, 1, 4, Hw.d); pn.r(sp0[1] + 2, hy + 5, 3, 1, Hw.d); } }

    /* ---------- feet ---------- */
    if (footH) { var fs = bspan(bh - 1); [[fs[0], 1], [fs[1] - 4, -1]].forEach(function (f) { pn.r(f[0], yb + 1, 5, footH, Hw.m); pn.p(f[0], yb + 1, Hw.l); pn.r(f[0] + 4, yb + 1, 1, footH, Hw.d); pn.r(f[0] - 1, FY - 1, 7, 1, Hw.d); pn.p(f[0] - 1, FY - 1, Hw.l); }); }

    /* ---------- BODY ---------- */
    var pat = MAT[D.mat].pat;
    for (var r = 0; r < bh; r++) { var sp = bspan(r), a0 = sp[0], a1 = sp[1], y = top + r, ww = a1 - a0 + 1;
      pn.r(a0, y, ww, 1, Bm.m);
      for (var x = a0 + 1; x < a1; x++) { var dx = x - a0, c = null;
        if (pat === 'plank' && r % 5 === 4 && r < bh - 2) c = Bm.d;
        else if (pat === 'metal' && r > 0 && r < bh - 1) c = dx === 2 ? Bm.h : dx === 3 ? Bm.l : dx === ww - 3 ? Bm.d : null;
        else if (pat === 'facet' && r > 0) { var f = (dx + r) % 10; c = f === 0 || f === 1 ? Bm.l : null; }
        else if (pat === 'pore' && r > 0 && r < bh - 1) { var off6 = (Math.floor(r / 5) % 2) * 3; c = (r % 5 === 2 && (dx + off6) % 6 === 1) ? Bm.d : (r % 5 === 1 && (dx + off6) % 6 === 1) ? Bm.l : null; }
        else if (pat === 'sheen' && r > 0) { var sv = dx - (bh - r) - Math.round(ww * 0.12); c = sv === 0 || sv === 1 ? Bm.h : sv === 4 ? Bm.l : null; }
        else if (pat === 'rib' && r > 0 && r < bh - 1) c = dx % 5 === 2 ? Bm.d : dx % 5 === 1 ? Bm.l : null;
        if (shape === 'barrel' && dx % 6 === 5 && r > 0) c = Bm.d;
        if (shape === 'clam' && r > 0 && dx % 4 === 2) c = Bm.d;
        if (c) pn.p(x, y, c); }
      pn.p(a0, y, Bm.l); pn.p(a1, y, Bm.d);
      if (r === 0) { pn.r(a0, y, ww, 1, Bm.l); pn.r(a0 + 1, y, Math.round(ww * 0.4), 1, Bm.h); }
      if (r === bh - 1) pn.r(a0 + 1, y, ww - 1, 1, Bm.d); }

    /* ---------- LID ---------- */
    var lpat = MAT[D.lidMat].pat;
    for (var j = 0; j < lh; j++) { var ls = lspan(j), b0 = ls[0], b1 = ls[1], y2 = lt + j, lw2 = b1 - b0 + 1, last = j === lh - 1;
      var base = last ? mix(Lm.d, ink, 0.55) : j < Math.ceil(lh * 0.45) ? Lm.l : Lm.m;
      if (lidT === 'crown' && j < 2) { for (var x2 = b0; x2 <= b1; x2++) if (((x2 - b0) % 6) < 3 || j === 1) pn.p(x2, y2, j === 0 ? Lm.h : Lm.l); continue; }
      pn.r(b0, y2, lw2, 1, base);
      if (j < 2 && !last) pn.r(b0 + 1, y2, Math.max(1, Math.round(lw2 * 0.35)), 1, Lm.h);
      if (lpat === 'sheen' && !last && j >= 1) { var sx2 = b0 + 3 + (lh - j) * 2; if (sx2 + 1 < b1) pn.r(sx2, y2, 2, 1, Lm.h); }
      if (lpat === 'facet' && !last) for (var x3 = b0 + 1; x3 < b1; x3++) if ((x3 - b0 + j) % 10 === 0) pn.p(x3, y2, Lm.h);
      if (lpat === 'metal' && !last) pn.p(b0 + 2, y2, Lm.h);
      if (lpat === 'plank' && !last && j === Math.ceil(lh * 0.45) && lh > 5) pn.r(b0 + 1, y2, lw2 - 2, 1, Lm.d);
      if (shape === 'clam' && !last) [-0.7, -0.35, 0, 0.35, 0.7].forEach(function (rx) { pn.p(FX + Math.round(rx * (b1 - b0) / 2 * (0.45 + 0.55 * j / lh)), y2, Lm.d); });
      if (!last) { pn.p(b0, y2, Lm.l); pn.p(b1, y2, Lm.d); } }
    if (shape === 'clam') { var ms = lspan(lh - 1); for (var mx2 = ms[0] + 2; mx2 < ms[1] - 1; mx2++) pn.p(mx2, top - 1, (mx2 % 2) ? Gm.l : Gm.h); mark('gem', FX, top - 1); mark('gem', FX - 8, top - 1); mark('gem', FX + 8, top - 1); }
    if (lidT === 'gable') { pn.r(FX - 1, lt - 2, 2, 2, Hw.l); pn.p(FX - 1, lt - 2, Hw.h); }
    if (lidT === 'crown') { [lx + 1, FX - 1, lx + lw - 3].forEach(function (gx, i) { if (i === 1 || lw > 26) { pn.r(gx, lt + 2, 2, 2, Gm.m); pn.p(gx, lt + 2, Gm.h); } }); }

    /* ---------- BANDS ---------- */
    var bw = { 'iron straps': 3, 'gold trim': 2, rope: 2, chain: 3, tentacles: 4, kelp: 3 }[D.band], n = D.bandN;
    if (n > 0) {
      var Bd = D.band === 'tentacles' ? FIX.flesh : D.band === 'kelp' ? FIX.kelp : D.band === 'rope' ? FIX.rope : D.band === 'chain' ? Hw : Km;
      if (D.band === 'gold trim') { [top, yb].forEach(function (yy) { var s2 = span(yy); pn.r(s2[0], yy, s2[1] - s2[0] + 1, 1, yy === top ? Bd.l : Bd.m); pn.p(s2[0], yy, Bd.h); });
        var ll = lspan(lh - 1); pn.r(ll[0], top - 1, ll[1] - ll[0] + 1, 1, Bd.m); pn.r(ll[0], top - 1, Math.round((ll[1] - ll[0]) * 0.35), 1, Bd.h); }
      for (var bi = 0; bi < n; bi++) {
        var bxx = Math.round(t0[0] + (bi + 1) * (w / (n + 1)) - bw / 2);
        if (n === 1) bxx = Math.round(t0[0] + w * 0.25 - bw / 2);   // one band: off-centre (the lock owns the middle)
        var ystart = lt; while (ystart < yb && (!span(ystart) || span(ystart)[1] < bxx || span(ystart)[0] > bxx + bw - 1)) ystart++;
        for (var y3 = ystart; y3 <= yb; y3++) { var s3 = span(y3); if (!s3) continue; var k = y3 - ystart,
            off = D.band === 'tentacles' ? Math.round(Math.sin(y3 * 0.45 + bi * 2) * 1.6) : D.band === 'kelp' ? Math.round(Math.sin(y3 * 0.7 + bi) * 1) : 0,
            a2 = Math.max(s3[0], bxx + off), b2 = Math.min(s3[1], bxx + off + bw - 1); if (b2 < a2) continue;
          if (D.band === 'iron straps') { pn.r(a2, y3, b2 - a2 + 1, 1, Bd.m); pn.p(a2, y3, Bd.l); pn.p(b2, y3, Bd.d); if (k % 5 === 2 && b2 - a2 >= 2) pn.p(a2 + 1, y3, Bd.h); }
          else if (D.band === 'gold trim') { pn.r(a2, y3, b2 - a2 + 1, 1, Bd.m); pn.p(a2, y3, Bd.l); if (k % 4 === 1) pn.p(a2, y3, Bd.h); }
          else if (D.band === 'rope') { for (var x4 = a2; x4 <= b2; x4++) pn.p(x4, y3, (y3 + x4) % 3 === 0 ? Bd.d : x4 === a2 ? Bd.l : Bd.m); }
          else if (D.band === 'chain') { var kk = k % 4; if (kk === 0) { pn.r(a2, y3, b2 - a2 + 1, 1, Bd.l); } else if (kk === 1) { pn.p(a2, y3, Bd.m); pn.p(b2, y3, Bd.d); pn.r(a2 + 1, y3, Math.max(0, b2 - a2 - 1), 1, ink); } else if (kk === 2) pn.r(a2, y3, b2 - a2 + 1, 1, Bd.d); else pn.p(a2 + 1, y3, Bd.m); }
          else if (D.band === 'tentacles') { var fr = (y3 - ystart) / Math.max(1, yb - ystart), tw = 3 + Math.round(2 * fr); a2 = Math.max(s3[0], bxx + off - (tw > 4 ? 1 : 0)); b2 = Math.min(s3[1], a2 + tw - 1); pn.r(a2, y3, b2 - a2 + 1, 1, Bd.m); pn.p(a2, y3, Bd.l); pn.p(b2, y3, Bd.d); if ((y3 - ystart) % 3 === 1 && b2 - a2 >= 3) { pn.p(b2 - 1, y3, Bd.h); pn.p(b2 - 1, y3 + 1, Bd.d); } }
          else if (D.band === 'kelp') { pn.r(a2, y3, b2 - a2 + 1, 1, Bd.m); pn.p(a2, y3, Bd.l); if (k % 4 === 1) { var side = (k >> 2) % 2 ? -1 : 1; pn.r(side > 0 ? b2 + 1 : a2 - 2, y3 - 1, 2, 1, Bd.l); pn.p(side > 0 ? b2 + 2 : a2 - 2, y3 - 2, Bd.h); } } }
        if (D.band === 'tentacles') {   // the tip curls over the lid top
          var cxT = bxx + Math.round(Math.sin(ystart * 0.45 + bi * 2) * 1.6), dirT = (bxx + 1 < FX) ? -1 : 1;
          var tb = function (ox, oy, ww2, hh3, c3) { pn.r(dirT > 0 ? cxT + ox : cxT + 2 - ox - ww2 + 1, ystart + oy, ww2, hh3, c3); };
          tb(0, -3, 3, 3, Bd.m); tb(0, -3, 1, 3, Bd.l); tb(1, -6, 3, 3, Bd.m); tb(1, -6, 2, 1, Bd.l); tb(3, -7, 3, 2, Bd.m); tb(5, -6, 2, 2, Bd.m); tb(6, -4, 1, 2, Bd.m); tb(6, -3, 1, 1, Bd.h); tb(2, -5, 1, 1, Bd.h);
          pn.r(cxT + 1, ystart - 2, 2, 2, Bd.m); pn.p(cxT + 1, ystart - 2, Bd.l); pn.r(cxT + 1 + dirT * 2, ystart - 4, 2, 2, Bd.m); pn.p(cxT + 1 + dirT * 3, ystart - 5, Bd.h); pn.p(cxT + 1 + dirT * 4, ystart - 4, Bd.m); }
      } }

    /* ---------- CORNERS ---------- */
    var bt0 = bspan(0), bb0 = bspan(bh - 1);
    if (D.corner === 'caps') { [[bt0[0] - 1, top], [bt0[1] - 2, top], [bb0[0] - 1, yb - 3], [bb0[1] - 2, yb - 3]].forEach(function (c) { pn.blk(c[0], c[1], 4, 4, Hw); });
      var lb = lspan(lh - 1); [[lb[0] - 1, top - 3], [lb[1] - 2, top - 3]].forEach(function (c) { pn.blk(c[0], c[1], 4, 3, Hw); }); }
    else if (D.corner === 'spikes') { [bt0[0] - 1, bt0[1] - 1].forEach(function (px2, i) { pn.r(px2, top - 1, 3, yb - top + 2, Hw.m); pn.r(px2, top, 1, yb - top, Hw.l); pn.r(px2 + 2, top, 1, yb - top + 1, Hw.d);
        pn.r(px2, top - 2, 3, 1, Hw.l); pn.r(px2 + 1, top - 5, 1, 3, Hw.l); pn.p(px2 + 1, top - 6, Hw.h); pn.p(px2 + (i ? 3 : -1), yb - 1, Hw.m); pn.p(px2 + (i ? 4 : -2), yb - 1, Hw.l); }); }
    else if (D.corner === 'shells') { [[bt0[0] - 2, top - 1, 1], [bt0[1] - 4, top - 1, -1]].forEach(function (c) { pn.map(c[0], c[1], ['.lmh.', 'lmlml', 'dmdmd', '.ddd.', '..d..'], FIX.shell); }); }
    else if (D.corner === 'studs') { for (var sx3 = bt0[0] + 2; sx3 < bt0[1] - 1; sx3 += 5) { [top + 2, yb - 3].forEach(function (yy) { var s4 = bspan(yy - top); if (sx3 < s4[0] + 1 || sx3 + 1 > s4[1] - 1) return; pn.p(sx3, yy, Hw.h); pn.p(sx3 + 1, yy, Hw.l); pn.p(sx3, yy + 1, Hw.l); pn.p(sx3 + 1, yy + 1, Hw.d); }); } }

    /* ---------- FRONT ornaments ---------- */
    if (orn['kelp drape']) { var ns2 = 4 + Math.floor(R() * 3), lb2 = lspan(lh - 1);
      for (var ki = 0; ki < ns2; ki++) { var kx = Math.round(lb2[0] + 1 + (ki + R() * 0.6) / ns2 * (lb2[1] - lb2[0] - 2)), kl = 3 + Math.floor(R() * 6);
        if (Math.abs(kx - FX) < 4) continue;
        for (var kj = 0; kj < kl; kj++) pn.p(kx + ((kj >> 1) % 2), top - 1 + kj, kj === kl - 1 ? FIX.kelp.d : kj % 3 === 0 ? FIX.kelp.l : FIX.kelp.m); } }
    if (orn.chains) { var ca = bt0[0] + 1, cb = bt0[1] - 1, sag = 3 + Math.round(R() * 3);
      for (var cxx = ca; cxx <= cb; cxx++) { var uu = (cxx - ca) / (cb - ca), cy = top + 1 + Math.round(sag * 4 * uu * (1 - uu)), ph = (cxx - ca) % 4;
        if (ph < 2) pn.p(cxx, cy, ph === 0 ? Hw.l : Hw.m); else if (ph === 2) { pn.p(cxx, cy - 1, Hw.m); pn.p(cxx, cy + 1, Hw.d); } else pn.p(cxx, cy, Hw.d); } }
    if (orn.barnacles) { var nbn = 5 + Math.floor(R() * 4);
      for (var bn = 0; bn < nbn; bn++) { var yy2 = R() < 0.65 ? yb - 1 - Math.floor(R() * Math.max(2, bh * 0.4)) : top + Math.floor(R() * 3), s5 = bspan(yy2 - top), side2 = R() < 0.5;
        var xx2 = side2 ? s5[0] + Math.floor(R() * 6) : s5[1] - 2 - Math.floor(R() * 6);
        pn.r(xx2, yy2, 3, 2, FIX.barn.m); pn.p(xx2, yy2, FIX.barn.l); pn.p(xx2 + 1, yy2, FIX.barn.d); pn.p(xx2 + 2, yy2 + 1, FIX.barn.d); } }
    if (orn['sea-stars']) { var nst = 1 + (R() < 0.5 ? 1 : 0);
      for (var st = 0; st < nst; st++) { var left = st === 0 ? R() < 0.5 : true, s6 = bspan(Math.max(0, bh - 9)), sx4 = left ? s6[0] + 1 : s6[1] - 7, sy = yb - 7 - Math.floor(R() * Math.max(1, bh - 14));
        pn.map(sx4, sy, ['...h...', '..lml..', 'lhmmmmd', '.lmmmd.', '.mmdmm.', 'mm...md', 'd.....d'], FIX.star); } }
    if (orn['gem studs']) { var ng = 3 + Math.floor(R() * 3), lb3 = lspan(Math.max(0, lh - 3)), gy = lt + Math.max(1, lh - 3);
      for (var gi = 0; gi < ng; gi++) { var gx2 = Math.round(lb3[0] + 2 + (gi + 0.5) / ng * (lb3[1] - lb3[0] - 5)); pn.r(gx2 - 1, gy - 1, 4, 4, Hw.d); pn.p(gx2, gy, Gm.h); pn.p(gx2 + 1, gy, Gm.l); pn.p(gx2, gy + 1, Gm.m); pn.p(gx2 + 1, gy + 1, Gm.d); mark('gem', gx2 + 1, gy + 1); } }
    if (orn.pearls) { var lb4 = lspan(lh - 1); for (var px3 = lb4[0] + 2; px3 < lb4[1] - 1; px3 += 3) { if (Math.abs(px3 - FX) < 3) continue; pn.p(px3, top - 1, FIX.pearl.l); pn.p(px3 + 1, top - 1, FIX.pearl.m); } }
    if (orn.coins) { var cb2 = bspan(bh - 1)[1], G2 = MAT.gold;
      for (var hj = 0; hj < 6; hj++) { var hx0 = cb2 - 3 + hj, hw0 = 17 - hj * 2; pn.r(hx0, yb - hj, hw0, 1, hj === 5 ? G2.h : hj >= 3 ? G2.l : G2.m); for (var cx5 = hx0 + 1 + (hj % 2) * 2; cx5 < hx0 + hw0 - 1; cx5 += 4) { pn.p(cx5, yb - hj, G2.h); pn.p(cx5 + 1, yb - hj, G2.d); } }
      [[cb2 + 13, yb - 1], [cb2 + 15, yb], [cb2 - 5, yb]].forEach(function (c) { pn.r(c[0], c[1], 3, 2, G2.m); pn.p(c[0], c[1], G2.h); pn.p(c[0] + 2, c[1] + 1, G2.d); });
      var sr = bspan(0)[1]; [[sr - 1, top - 2], [sr + 1, top + 1], [sr + 2, top + 5]].forEach(function (c) { pn.r(c[0], c[1], 3, 2, G2.m); pn.p(c[0], c[1], G2.h); pn.p(c[0] + 2, c[1] + 1, G2.d); });
      mark('coins', cb2 + 4, yb - 2); }

    /* ---------- LOCK (straddles the lid seam) ---------- */
    var k2 = D.lockS, L = D.lock, Lk = hard[D.bandMat] ? Km : (D.mat === 'gold' ? shiftR(MAT.iron, 0, 0) : shiftR(MAT.gold, 0, 0));
    if (L === 'padlock') { var pw = 2 * Math.round(3 * k2), ph2 = Math.max(4, Math.round(6 * k2)), px4 = FX - pw / 2, py2 = top - 1, shh = Math.max(2, Math.round(3 * k2));
      pn.r(px4 + 1, py2 - shh, 1, shh, Lk.l); pn.r(px4 + pw - 2, py2 - shh, 1, shh, Lk.d); pn.r(px4 + 1, py2 - shh, pw - 2, 1, Lk.l);
      pn.blk(px4, py2, pw, ph2, Lk); pn.r(FX - 1, py2 + Math.round(ph2 * 0.35), 2, 1, ink); pn.r(FX - 1, py2 + Math.round(ph2 * 0.35) + 1, 1, Math.max(1, Math.round(ph2 * 0.3)), ink); mark('lock', FX, py2 + ph2 / 2); }
    else if (L === 'keyhole') { var pw2 = 2 * Math.round(3.5 * k2), ph3 = Math.max(5, Math.round(8 * k2)), px5 = FX - pw2 / 2, py3 = top - 2;
      pn.blk(px5, py3, pw2, ph3, Lk); var kh = Math.max(1, Math.round(k2)); pn.r(FX - kh, py3 + Math.round(ph3 * 0.3), 2 * kh, 2 * kh, ink); pn.r(FX - Math.max(1, kh >> 1), py3 + Math.round(ph3 * 0.3) + 2 * kh, Math.max(1, kh), Math.max(1, Math.round(ph3 * 0.3)), ink);
      if (pw2 >= 7) { pn.p(px5 + 1, py3 + 1, Lk.h); pn.p(px5 + pw2 - 2, py3 + ph3 - 2, Lk.d); } mark('lock', FX, py3 + ph3 / 2); }
    else if (L === 'gem eye') { var hw = Math.round(4.5 * k2) + 1, hh2 = Math.max(2, Math.round(2.6 * k2)), ey = top + Math.max(0, hh2 - 2), j2;
      for (j2 = -hh2 - 1; j2 <= hh2 + 1; j2++) { var e = Math.round((hw + 1) * Math.sqrt(Math.max(0, 1 - Math.pow(j2 / (hh2 + 1.2), 2)))); pn.r(FX - e, ey + j2, 2 * e, 1, j2 < 0 ? Lk.l : Lk.m); }
      for (j2 = -hh2; j2 <= hh2; j2++) { var a3 = Math.round(hw * Math.sqrt(Math.max(0, 1 - Math.pow(j2 / (hh2 + 0.4), 2)))); pn.r(FX - a3, ey + j2, 2 * a3, 1, j2 < -hh2 / 3 ? Gm.l : j2 > hh2 / 2 ? Gm.d : Gm.m); }
      var ir = Math.max(2, Math.round(hh2 * 0.8)); for (j2 = -ir; j2 <= ir; j2++) { var b3 = Math.round(ir * Math.sqrt(Math.max(0, 1 - (j2 * j2) / ((ir + 0.4) * (ir + 0.4))))); pn.r(FX - b3, ey + j2, 2 * b3, 1, Math.abs(j2) < ir / 2 ? Gm.h : Gm.l); }
      pn.r(FX - 1, ey - ir + 1, 2, 2 * ir - 1, '#0a0410'); pn.p(FX - 3, ey - ir + 1, '#ffffff');
      var cut = Math.round(0.35 * hh2); for (j2 = -hh2 - 1; j2 < -hh2 + cut; j2++) { var c2 = Math.round((hw + 1) * Math.sqrt(Math.max(0, 1 - Math.pow(j2 / (hh2 + 1.2), 2)))); pn.r(FX - c2, ey + j2, 2 * c2, 1, j2 === -hh2 + cut - 1 ? Lk.l : Lk.m); }
      mark('eye', FX, ey); }
    else if (L === 'anchor') { var ah = Math.max(7, Math.round(9 * k2)), aw = Math.max(3, Math.round(4 * k2)), ay = top - 3;
      pn.r(FX - 1, ay, 3, 1, Lk.l); pn.p(FX - 1, ay + 1, Lk.l); pn.p(FX + 1, ay + 1, Lk.d); pn.r(FX - 1, ay + 2, 3, 1, Lk.m);   // ring
      pn.r(FX, ay + 3, 1, ah - 3, Lk.l); pn.r(FX + 1, ay + 3, 1, ah - 3, Lk.d); pn.r(FX - aw + 1, ay + 4, 2 * aw - 1, 1, Lk.l);   // shank + stock
      var by3 = ay + ah; pn.r(FX - aw, by3 - 1, 2 * aw + 2, 1, Lk.m); pn.r(FX - aw + 1, by3, 2 * aw, 1, Lk.d); pn.r(FX - aw - 1, by3 - 3, 2, 2, Lk.l); pn.r(FX + aw + 1, by3 - 3, 2, 2, Lk.m); pn.p(FX - aw - 1, by3 - 3, Lk.h); mark('lock', FX, ay + ah / 2); }
    else if (L === 'skull') { var sw2 = 2 * Math.round(3.5 * k2), sh2 = Math.max(5, Math.round(6 * k2)), sxx = FX - sw2 / 2, syy = top - 2, Bo = shiftR(MAT.bone, 0, 0);
      for (var sj = 0; sj < sh2; sj++) { var tr = sj === 0 ? 2 : sj === 1 ? 1 : sj >= sh2 - 2 ? 1 : 0; pn.r(sxx + tr, syy + sj, sw2 - 2 * tr, 1, sj < 2 ? Bo.l : Bo.m); pn.p(sxx + tr, syy + sj, Bo.l); pn.p(sxx + sw2 - 1 - tr, syy + sj, Bo.d); }
      pn.p(sxx + 2, syy, Bo.h); var eh = Math.max(1, Math.round(sh2 * 0.3)), ew = Math.max(2, Math.round(sw2 * 0.28)); pn.r(FX - 1 - ew, syy + 2, ew, eh + 1, ink); pn.r(FX + 1, syy + 2, ew, eh + 1, ink);
      pn.p(FX - 1, syy + 3 + eh, ink); for (var tx = sxx + 1; tx < sxx + sw2 - 1; tx++) pn.p(tx, syy + sh2, (tx % 2) ? Bo.l : ink); mark('lock', FX, syy + 3); }
    else if (L === 'beak') { var bw2 = 2 * Math.round(3.5 * k2), bh3 = Math.max(5, Math.round(7 * k2)), byy = top - 1, Fl = FIX.flesh, Bk = FIX.beak;
      pn.r(FX - bw2 / 2 - 2, byy - 1, bw2 + 4, 3, Fl.m); pn.r(FX - bw2 / 2 - 2, byy - 1, bw2 + 4, 1, Fl.l); pn.p(FX - bw2 / 2 - 2, byy + 1, Fl.d); pn.p(FX + bw2 / 2 + 1, byy + 1, Fl.d);
      for (var bj = 0; bj < bh3; bj++) { var u2 = bj / (bh3 - 1), half = Math.max(0.5, (bw2 / 2) * (1 - u2 * u2 * 0.95)), hook = Math.round(u2 * u2 * 2), a4 = Math.round(FX - half - hook), b4 = Math.round(FX + half - hook) - 1; if (b4 < a4) b4 = a4;
        pn.r(a4, byy + bj, b4 - a4 + 1, 1, Bk.m); pn.p(a4, byy + bj, bj < bh3 * 0.6 ? Bk.l : Bk.m); pn.p(b4, byy + bj, Bk.d); if (bj === 1) pn.r(a4 + 1, byy + bj, Math.max(1, Math.round((b4 - a4) * 0.4)), 1, Bk.h); }
      pn.r(FX - bw2 / 2, byy + Math.round(bh3 * 0.35), bw2, 1, Bk.d); mark('lock', FX, byy + 2); }
    else if (L === 'shell') { var sw3 = 2 * Math.round(4 * k2), sh3 = Math.max(5, Math.round(6 * k2)), syy2 = top - 2, Sh = Lk === Km && D.bandMat === 'gold' ? MAT.gold : FIX.shell;
      for (var hj2 = 0; hj2 < sh3; hj2++) { var uu2 = hj2 / (sh3 - 1), hw2 = Math.max(1, Math.round((sw3 / 2) * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.max(0, (0.45 - uu2)) / 0.45, 2))) * (1 - uu2 * 0.55)));
        for (var x5 = FX - hw2; x5 < FX + hw2; x5++) pn.p(x5, syy2 + hj2, ((x5 - FX + 40) % 2 === 0 && hj2 > 0) ? Sh.d : hj2 === 0 ? Sh.h : x5 < FX - hw2 / 2 ? Sh.l : Sh.m); }
      pn.r(FX - 3, syy2 + sh3, 6, 1, Sh.d); pn.r(FX - 1, syy2 + sh3, 2, 1, Sh.m); mark('lock', FX, syy2 + 2); }
    else if (L === 'rope knot') { var kr = Math.max(2, Math.round(2.2 * k2)), ky = top, Rp2 = FIX.rope;
      for (var kj2 = -kr; kj2 <= kr; kj2++) { var kh2 = Math.round(Math.sqrt(Math.max(0, kr * kr + 0.5 - kj2 * kj2))); for (var x6 = FX - kh2; x6 < FX + kh2; x6++) pn.p(x6, ky + kj2, (x6 + kj2) % 3 === 0 ? Rp2.d : kj2 < 0 ? Rp2.l : Rp2.m); }
      var tl = Math.max(3, Math.round(4 * k2)); pn.line([[FX - 2, ky + kr], [FX - 3, ky + kr + tl]], Rp2.m, 1); pn.line([[FX + 1, ky + kr], [FX + 2, ky + kr + tl]], Rp2.d, 1); pn.p(FX - 3, ky + kr + tl + 1, Rp2.l); pn.p(FX + 2, ky + kr + tl + 1, Rp2.l); mark('lock', FX, ky); }

    /* the lure bulb, in front of all */
    if (lureAt) { var Lr = Gm; pn.r(lureAt[0] - 2, lureAt[1] - 2, 5, 5, Lr.d); pn.r(lureAt[0] - 2, lureAt[1] - 1, 5, 3, Lr.m); pn.r(lureAt[0] - 1, lureAt[1] - 2, 3, 5, Lr.m); pn.r(lureAt[0] - 1, lureAt[1] - 1, 3, 3, Lr.l); pn.p(lureAt[0], lureAt[1] - 1, Lr.h); pn.p(lureAt[0] - 1, lureAt[1] - 1, '#ffffff'); mark('lure', lureAt[0] + 0.5, lureAt[1] + 0.5); }

    /* ---------- OUTLINE: 1 art px of ink around the silhouette ---------- */
    var id = cx.getImageData(0, 0, NW, NH), d = id.data, o = new Uint8ClampedArray(d), IK = hx(ink), area = 0, x0 = NW, y0 = NH, x1 = 0, y1 = 0, cols = {}, lumMax = 0, lumSum = 0;
    for (var yy3 = 0; yy3 < NH; yy3++) for (var xx3 = 0; xx3 < NW; xx3++) { var i = (yy3 * NW + xx3) * 4; if (d[i + 3]) { area++; continue; }
      var nb2 = (xx3 > 0 && d[i - 1]) || (xx3 < NW - 1 && d[i + 7]) || (yy3 > 0 && d[i - NW * 4 + 3]) || (yy3 < NH - 1 && d[i + NW * 4 + 3]);
      if (nb2) { o[i] = IK[0]; o[i + 1] = IK[1]; o[i + 2] = IK[2]; o[i + 3] = 255; } }
    for (i = 0; i < o.length; i += 4) if (o[i + 3]) { var px6 = (i / 4) % NW, py6 = Math.floor(i / 4 / NW); x0 = Math.min(x0, px6); x1 = Math.max(x1, px6); y0 = Math.min(y0, py6); y1 = Math.max(y1, py6);
      cols[(o[i] << 16) | (o[i + 1] << 8) | o[i + 2]] = 1; var lum = 0.2126 * o[i] + 0.7152 * o[i + 1] + 0.0722 * o[i + 2]; lumSum += lum; if (lum > lumMax) lumMax = lum; }
    id.data.set(o); cx.putImageData(id, 0, 0);
    var res = { NW: NW, NH: NH, FX: FX, FY: FY, cv: cv, key: key, D: D, ink: ink, aura: D.aura, auraHex: auraHex, gem: Gm, cal: D.auraCol === 'CALAMITY', anchors: anchors, bbox: { x0: x0, y0: y0, x1: x1, y1: y1 }, body: { top: top, yb: yb, lt: lt, w: w },
      metrics: { area: area, w: x1 - x0 + 1, h: y1 - y0 + 1, colours: Object.keys(cols).length, lumMax: Math.round(lumMax), lumMean: Math.round(lumSum / Math.max(1, area)) } };
    CACHE[key] = res; return res;
  }

  /* render: the baked chest scaled by a WHOLE number (nearest neighbour) */
  var RC = {};
  function render(g, s) { s = Math.max(1, Math.round(s || 2)); var B = bake(g), k = B.key + '@' + s + (B.big ? 'B' : ''); if (RC[k]) return RC[k];
    var c = document.createElement('canvas'); c.width = B.NW * s; c.height = B.NH * s; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(B.cv, 0, 0, B.NW * s, B.NH * s); RC[k] = c; return c; }

  /* ================= IDLE: shadow + aura behind + the chest + aura in front + emissive pulses ================= */
  function idle(ctx, g, x, y, s, t) {
    s = Math.max(1, Math.round(s || 2)); t = t || 0;
    var B = bake(g), FX = B.FX, FY = B.FY, ox = Math.round(x - FX * s), oy = Math.round(y - FY * s), bb = B.bbox, cxA = (bb.x0 + bb.x1) / 2, cyA = (bb.y0 + bb.y1) / 2, bw = bb.x1 - bb.x0, bhh = bb.y1 - bb.y0;
    var col = B.auraHex, Gm = B.gem, cal = B.cal;
    function px(ax, ay, c, a, sz) { sz = sz || 1; ctx.globalAlpha = a == null ? 1 : Math.max(0, Math.min(1, a)); ctx.fillStyle = c; ctx.fillRect(ox + Math.round(ax) * s, oy + Math.round(ay) * s, s * sz, s * sz); }
    ctx.save(); ctx.imageSmoothingEnabled = false;
    /* the shadow on the deck (flat, two rows) */
    if (B.big) {   /* the soft-edged drop shadow: solid bands on the art grid, darkest under the chest */
      ctx.fillStyle = '#05030a'; [[B.body.w + 26, 3, 0.14], [B.body.w + 14, 3, 0.22], [B.body.w + 4, 2, 0.34]].forEach(function (b2) { ctx.globalAlpha = b2[2]; ctx.fillRect(ox + Math.round(FX - b2[0] / 2) * s, oy + (FY - 1) * s, b2[0] * s, b2[1] * s); }); ctx.globalAlpha = 1;
    } else {    ctx.globalAlpha = 0.38; ctx.fillStyle = '#05030a'; var sw = B.body.w + 6; ctx.fillRect(ox + (FX - sw / 2) * s, oy + FY * s, sw * s, s); ctx.fillRect(ox + (FX - sw / 2 + 3) * s, oy + (FY + 1) * s, (sw - 6) * s, s); ctx.globalAlpha = 1; }
    var aura = B.aura, front = [];
    if (aura !== 'none') {   // ground glow in the aura colour
      ctx.globalCompositeOperation = 'lighter'; var gg = ctx.createRadialGradient(ox + cxA * s, oy + FY * s, 0, ox + cxA * s, oy + FY * s, (bw * 0.7) * s);
      gg.addColorStop(0, hexA(cal ? '#19D3C5' : col, 0.22 + 0.06 * Math.sin(t * 2))); gg.addColorStop(1, hexA(col, 0)); ctx.fillStyle = gg; ctx.fillRect(ox + (cxA - bw) * s, oy + (FY - 6) * s, bw * 2 * s, 12 * s); ctx.globalCompositeOperation = 'source-over'; }
    if (aura === 'halo') {
      ctx.globalCompositeOperation = 'lighter'; var pul = 0.5 + 0.5 * Math.sin(t * 2.2), rr = (Math.max(bw, bhh) * 0.75 + pul * 3) * s, hg = ctx.createRadialGradient(ox + cxA * s, oy + cyA * s, 0, ox + cxA * s, oy + cyA * s, rr);
      hg.addColorStop(0, hexA(cal ? '#19D3C5' : col, 0.42 + 0.2 * pul)); hg.addColorStop(0.55, hexA(cal ? '#0B1026' : col, 0.16)); hg.addColorStop(1, hexA(col, 0)); ctx.fillStyle = hg; ctx.fillRect(ox + cxA * s - rr, oy + cyA * s - rr, rr * 2, rr * 2);
      ctx.globalCompositeOperation = 'source-over';
      for (var q = 0; q < 8; q++) { var an = q / 8 * Math.PI * 2 + t * 0.4, rad = Math.max(bw, bhh) * 0.62 + 2 * Math.sin(t * 3 + q); var c4 = (q + Math.floor(t * 2)) % 3 === 0 ? Gm.h : Gm.l; front.push([cxA + Math.cos(an) * rad, cyA + Math.sin(an) * rad * 0.7, c4, 0.5 + 0.5 * Math.sin(t * 4 + q), 1]); }
    }
    var back = [];
    if (aura === 'glints') for (var gi = 0; gi < 5; gi++) { var a2 = t * 0.9 + gi * Math.PI * 2 / 5, gx = cxA + Math.cos(a2) * (bw / 2 + 6), gy = cyA + Math.sin(a2) * (bhh / 2 + 3) * 0.55, tw = Math.sin(t * 5 + gi * 2.1);
      var L2 = Math.sin(a2) < 0 ? back : front; L2.push([gx, gy, Gm.h, 1, 1]); if (tw > 0) { L2.push([gx - 1, gy, Gm.l, tw, 1], [gx + 1, gy, Gm.l, tw, 1], [gx, gy - 1, Gm.l, tw, 1], [gx, gy + 1, Gm.l, tw, 1]); if (tw > 0.7) L2.push([gx - 2, gy, Gm.m, tw, 1], [gx + 2, gy, Gm.m, tw, 1], [gx, gy - 2, Gm.m, tw, 1], [gx, gy + 2, Gm.m, tw, 1]); } }
    if (aura === 'frost') for (var fi = 0; fi < 14; fi++) { var lf = (t * 0.3 + hh(fi, 3)) % 1, fx = bb.x0 + hh(fi, 1) * bw + Math.sin(t * 1.3 + fi) * 1.5, fy = FY - 2 - lf * (bhh + 16);
      (fi % 2 ? front : back).push([fx, fy, fi % 3 ? Gm.l : Gm.h, 1 - lf, 1]); }
    if (aura === 'bubbles') for (var bi = 0; bi < 9; bi++) { var lb = (t * 0.28 + hh(bi, 7)) % 1, bx = bb.x0 + 2 + hh(bi, 5) * (bw - 4) + Math.sin(lb * 9 + bi) * 1.6, by = FY - 3 - lb * (bhh + 20), big = hh(bi, 9) > 0.55;
      var Lb = bi % 3 ? front : back, cB = cal ? (bi % 2 ? '#E8FFF9' : '#19D3C5') : Gm.l;
      if (lb > 0.94) { Lb.push([bx - 2, by, cB, 0.8, 1], [bx + 2, by, cB, 0.8, 1], [bx, by - 2, cB, 0.8, 1], [bx, by + 2, cB, 0.8, 1]); }
      else if (big) { Lb.push([bx - 1, by, cB, 0.9, 1], [bx + 1, by, cB, 0.9, 1], [bx, by - 1, cB, 0.9, 1], [bx, by + 1, cB, 0.9, 1], [bx - 1, by - 1, '#ffffff', 0.9, 1]); }
      else Lb.push([bx, by, cB, 0.9, 1]); }
    if (aura === 'bio specks') for (var si = 0; si < 18; si++) { var sx = bb.x0 - 8 + hh(si, 11) * (bw + 16), sy = bb.y0 - 6 + hh(si, 12) * (bhh + 10) - ((t * 0.8 + hh(si, 13) * 4) % 4), bl = Math.pow(Math.max(0, Math.sin(t * 1.8 + si * 1.7)), 3);
      if (bl > 0.05) (si % 2 ? front : back).push([sx, sy, cal ? (si % 3 ? '#19D3C5' : '#E8FFF9') : (si % 3 ? Gm.l : Gm.h), bl, 1]); }
    back.forEach(function (p) { ctx.globalCompositeOperation = 'lighter'; px(p[0], p[1], p[2], p[3], p[4]); }); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;

    ctx.drawImage(render(g, s), ox, oy);

    /* emissive pulses on the eye / lure / gems / spires (smooth glow is allowed for light) */
    ctx.globalCompositeOperation = 'lighter';
    B.anchors.forEach(function (an2, i) { if (!/eye|lure|gem|spire|pearl/.test(an2.name)) return; var big2 = /eye|lure/.test(an2.name), pu = 0.5 + 0.5 * Math.sin(t * (big2 ? 2.6 : 3.4) + i * 1.3), rr2 = (big2 ? 9 : 4) * s * (0.8 + 0.3 * pu);
      var R2 = big2 ? 6 : 3, ax = Math.round(an2.x), ay = Math.round(an2.y), peak = (big2 ? 0.5 : 0.32) * pu + 0.08;   // a stepped glow on the art grid (3 alpha steps)
      for (var gy2 = -R2; gy2 <= R2; gy2++) for (var gx2 = -R2; gx2 <= R2; gx2++) { var dd = Math.sqrt(gx2 * gx2 + gy2 * gy2) / (R2 + 0.5); if (dd >= 1) continue; var st = dd < 0.34 ? 1 : dd < 0.67 ? 0.55 : 0.22;
        ctx.globalAlpha = peak * st; ctx.fillStyle = dd < 0.34 ? Gm.l : Gm.m; ctx.fillRect(ox + (ax + gx2) * s, oy + (ay + gy2) * s, s, s); } ctx.globalAlpha = 1; });
    front.forEach(function (p) { px(p[0], p[1], p[2], p[3], p[4]); });
    if (aura === 'arcs') {   // a bolt crackles between two points on the chest's edge, ~2 per second
      for (var ai = 0; ai < 2; ai++) { var per = 0.55 + ai * 0.23, ph = (t + ai * 0.31) / per, ep = Math.floor(ph), fr = ph - ep; if (fr > 0.28) continue;
        var rs = G.rng(ep * 31 + ai * 7 + 1), sa = rs() < 0.5, p0 = [bb.x0 + rs() * bw, bb.y0 + rs() * 4], p1 = sa ? [bb.x0 - 4 - rs() * 6, cyA + rs() * bhh / 2] : [bb.x1 + 4 + rs() * 6, cyA + rs() * bhh / 2], pts = [p0];
        for (var sgi = 1; sgi < 6; sgi++) { var u3 = sgi / 6; pts.push([p0[0] + (p1[0] - p0[0]) * u3 + (rs() - 0.5) * 6, p0[1] + (p1[1] - p0[1]) * u3 + (rs() - 0.5) * 4]); } pts.push(p1);
        var al = fr < 0.08 ? 1 : 1 - (fr - 0.08) / 0.2;
        for (var li = 1; li < pts.length; li++) { var A = pts[li - 1], Bp = pts[li], nn = Math.max(Math.abs(Bp[0] - A[0]), Math.abs(Bp[1] - A[1])) | 0 || 1;
          for (var kk = 0; kk <= nn; kk++) { var qx = A[0] + (Bp[0] - A[0]) * kk / nn, qy = A[1] + (Bp[1] - A[1]) * kk / nn; px(qx, qy - 1, Gm.m, al * 0.6, 1); px(qx, qy, cal ? '#E8FFF9' : '#ffffff', al, 1); } } } }
    ctx.restore();
  }
  function hexA(c, a) { var C = hx(c); return 'rgba(' + C[0] + ',' + C[1] + ',' + C[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }

  window.CHESTGEN = { render: render, idle: idle, bake: bake, bakeV1: bakeV1, NW: NW, NH: NH, FX: FX, FY: FY, MAT: MAT, mode: /[?&]v1\b/.test(location.search) ? 'v1' : 'big',
    util: { hx: hx, toHex: toHex, mix: mix, shift: shift, shiftR: shiftR, rgb2hsl: rgb2hsl, hstr: hstr, hh: hh, hexA: hexA } };
})();
