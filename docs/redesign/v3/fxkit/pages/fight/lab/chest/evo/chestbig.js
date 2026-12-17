/* THE BIG CHESTS (brief 104 round 2, 2026-12-15). Same genome, same art rules, many more pixels: the body is 56-104 ART px wide
   (112-208 screen px at the 2-px grid). Materials are 5-tone ramps (k d m l h), light from the upper left, a warm rim on the left edge,
   a cool bounce from the deck on the bottom rows, a shadow band under the lid overhang, a 1-art-px ink outline. Parts get real craft:
   planks with seams, grain, knots and nail heads; bevelled straps with rivets and a cast shadow; rope twist; chain links; tentacles with
   sucker rows; faceted gem locks with a glint; shaded barnacles, coral, kelp, coins. Plus a STRICT auto-score (0-100).
   window.CHESTBIG = { bake(g) -> { cv, NW, NH, FX, FY, big: true, bbox, anchors, body, metrics: { score, parts... } }, NW, NH, FX, FY } */
(function () {
  'use strict';
  var G = window.GENOME, U = window.CHESTGEN.util, mix = U.mix, hx = U.hx, NW = 216, NH = 184, FX = 108, FY = 168;

  /* ---------- 5-tone materials ---------- */
  var MAT = {
    oak: { k: '#2a160c', d: '#4e2c16', m: '#76461f', l: '#a0662e', h: '#d29a5a', pat: 'plank', glow: '#FFC04A' },
    tarred: { k: '#0e0a08', d: '#1f1712', m: '#34281f', l: '#52402f', h: '#86694e', pat: 'plank', glow: '#FF9A3A' },
    driftwood: { k: '#463a2e', d: '#6e5e4a', m: '#988670', l: '#c2b294', h: '#ebe0c4', pat: 'plank', glow: '#86F2E0' },
    iron: { k: '#16171d', d: '#2c2f38', m: '#474c57', l: '#6e7480', h: '#b4bac2', pat: 'metal', glow: '#4AA0FF' },
    gold: { k: '#5a2c04', d: '#a05a08', m: '#e09a1c', l: '#ffc634', h: '#fff2a8', pat: 'metal', glow: '#FFD23C' },
    silver: { k: '#2e3446', d: '#55607a', m: '#8894ac', l: '#c2cce0', h: '#f4f8ff', pat: 'metal', glow: '#BFE8FF' },
    crystal: { k: '#0e1e5a', d: '#1e429a', m: '#3a78d4', l: '#84bcf6', h: '#e6f6ff', pat: 'facet', glow: '#8CC2F8' },
    coral: { k: '#4e1210', d: '#86281e', m: '#c24c34', l: '#ec7c54', h: '#ffcaa0', pat: 'pore', glow: '#FF7A8A' },   /* red-orange reef coral, not candy pink */
    blackpearl: { k: '#07060c', d: '#17121f', m: '#2a2238', l: '#473b5c', h: '#a092d0', pat: 'sheen', glow: '#19D3C5' },
    bone: { k: '#4e4232', d: '#7e6e50', m: '#b4a47e', l: '#ddd0aa', h: '#fbf5e2', pat: 'rib', glow: '#5CE06A' },
    ruby: { k: '#32040a', d: '#600a16', m: '#9c1826', l: '#d23436', h: '#ff8a6c', pat: 'sheen', glow: '#FF2E63' },
    seaglass: { k: '#0c3a32', d: '#18604f', m: '#2c967c', l: '#6cd2ae', h: '#d0fff0', pat: 'facet', glow: '#7ADCB8' }
  };
  var FIX = {
    rope: { k: '#3a2610', d: '#6a4a1e', m: '#a07a40', l: '#d4b070', h: '#f2dcaa' }, flesh: { k: '#1e0614', d: '#3e0e2a', m: '#6a1c44', l: '#9a3462', h: '#d27a9a' },
    kelp: { k: '#0a1a08', d: '#163012', m: '#2a561c', l: '#468a2a', h: '#8cc650' }, shell: { k: '#5e3426', d: '#9c5e48', m: '#d89a7a', l: '#f6c8a8', h: '#fff0e2' },
    coralR: { k: '#3e0a0e', d: '#741820', m: '#b02a2e', l: '#e05a48', h: '#ffb090' },
    coralO: { k: '#601808', d: '#a8301e', m: '#e05a2e', l: '#ff9454', h: '#ffd8a8' }, star: { k: '#601e06', d: '#a83c10', m: '#e8701e', l: '#ffa848', h: '#ffe0a0' },
    pearl: { k: '#6e6488', d: '#a89ac0', m: '#dcd2ea', l: '#f6f0ff', h: '#ffffff' }, beak: { k: '#050302', d: '#140e0a', m: '#2a1e16', l: '#54402e', h: '#b49474' },
    barn: { k: '#1e2420', d: '#3a443e', m: '#68725f', l: '#98a286', h: '#cad2b6' }
  };
  var COL = { COMMON: '#C8D0DC', UNCOMMON: '#5CE06A', RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63', CALAMITY: '#19D3C5' };
  var T5 = ['k', 'd', 'm', 'l', 'h'];
  function gem5(c) { if (c === 'CAL') return { k: '#060a18', d: '#0B1026', m: '#19D3C5', l: '#8ff0e6', h: '#E8FFF9' }; return { k: mix(c, '#000000', 0.72), d: mix(c, '#000000', 0.42), m: c, l: mix(c, '#ffffff', 0.42), h: mix(c, '#ffffff', 0.84) }; }
  function sh5(R, dh, dv) { var o = {}; T5.forEach(function (t) { o[t] = U.shift(R[t], dh, dv); }); o.pat = R.pat; o.glow = R.glow; return o; }

  var CACHE = {};
  function bake(g) {
    var key = G.key(g); if (CACHE[key]) return CACHE[key];
    var D = G.decode(g), R = G.rng(U.hstr(key)), hh = U.hh;
    /* ---------- the pixel buffer ---------- */
    var buf = new Uint8ClampedArray(NW * NH * 4), RGB = {};
    function rgb(c) { return RGB[c] || (RGB[c] = hx(c)); }
    function P(x, y, c) { x = Math.round(x); y = Math.round(y); if (!c || x < 0 || y < 0 || x >= NW || y >= NH) return; var C = rgb(c), i = (y * NW + x) * 4; buf[i] = C[0]; buf[i + 1] = C[1]; buf[i + 2] = C[2]; buf[i + 3] = 255; }
    function has(x, y) { return x >= 0 && y >= 0 && x < NW && y < NH && buf[(y * NW + x) * 4 + 3] > 0; }
    function rect(x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) P(x + i, y + j, c); }
    function circ(cx, cy, r, c) { var r2 = r * r; for (var y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (var x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy; if (dx * dx + dy * dy <= r2) P(x, y, c); } }
    function ball(cx, cy, r, M) { circ(cx, cy, r, M.d); circ(cx - 0.5, cy - 0.5, r - 0.8, M.m); circ(cx - r * 0.3, cy - r * 0.3, r * 0.5, M.l); if (r >= 2) P(cx - r * 0.45, cy - r * 0.5, M.h); }
    function dens(pts) { var o = []; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2)); for (var k = 0; k < n; k++) { var u = k / n; o.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); } } o.push(pts[pts.length - 1]); return o; }
    /* a shaded TUBE through [x, y, r] points: dark body, mid offset up-left, a light core line, a few highlight pixels */
    function tube(pts, M, hi) { var q = dens(pts); q.forEach(function (p) { circ(p[0], p[1], p[2], M.d); }); q.forEach(function (p) { circ(p[0] - 0.45, p[1] - 0.45, Math.max(0.5, p[2] - 0.7), M.m); });
      q.forEach(function (p) { if (p[2] >= 1.4) circ(p[0] - p[2] * 0.38, p[1] - p[2] * 0.38, p[2] * 0.42, M.l); }); if (hi !== false) q.forEach(function (p, i) { if (p[2] >= 2 && i % 9 === 0) P(p[0] - p[2] * 0.5, p[1] - p[2] * 0.55, M.h); }); }
    /* several tubes as ONE body (darks of all, then mids of all, then lights): joints of branches do not show seams */
    function tubes(list, M) { var q = []; list.forEach(function (pts) { q = q.concat(dens(pts)); });
      q.forEach(function (p) { circ(p[0] + 0.5, p[1] + 0.5, p[2], M.k); }); q.forEach(function (p) { circ(p[0], p[1], p[2], M.d); });
      q.forEach(function (p) { circ(p[0] - 0.4, p[1] - 0.4, Math.max(0.5, p[2] - 0.8), M.m); }); q.forEach(function (p) { if (p[2] >= 1.3) circ(p[0] - p[2] * 0.45, p[1] - p[2] * 0.45, p[2] * 0.36, M.l); }); }
    /* a faceted crystal PRISM along an axis leaning by a (rad): left face lit, centre face mid, right face dark, a bright edge, a pointed tip that catches light */
    function prism(bx, by, a, len, wd, M) { var sa = Math.sin(a), ca = Math.cos(a), tipL = wd * 0.95, hw = wd / 2, R0 = len + wd;
      for (var y = Math.floor(by - R0); y <= by + 2; y++) for (var x = Math.floor(bx - R0); x <= bx + R0; x++) { var dx = x + 0.5 - bx, dy = y + 0.5 - by, v = dx * sa - dy * ca, u = dx * ca + dy * sa;
        if (v < 0 || v > len) continue; var half = v > len - tipL ? hw * (len - v) / tipL : hw; if (Math.abs(u) > half) continue; var fu = u / Math.max(0.5, half), tip = v > len - tipL;
        var c = fu < -0.34 ? (tip ? M.h : M.l) : fu <= 0.3 ? (tip ? M.l : M.m) : (tip ? M.m : M.d); if (Math.abs(fu + 0.34) * half < 0.55) c = M.h; if (fu > 0.82 && !tip) c = M.k;
        if (!tip && v < 3) c = c === M.h ? M.l : c === M.l ? M.m : c === M.m ? M.d : M.k; if (!tip && Math.abs(v - len * 0.45) < 0.5 && fu > -0.2 && fu < 0.1) c = M.l; P(x, y, c); } }
    var anchors = []; function mark(n, x, y) { anchors.push({ name: n, x: x, y: y }); }

    /* ---------- materials ---------- */
    var hue = D.hue, val = D.val;
    var Bm = sh5(MAT[D.mat], hue, val), Lm = sh5(MAT[D.lidMat], hue, val), Km = sh5(MAT[D.bandMat], hue * 0.5, val);
    var hard = { iron: 1, gold: 1, silver: 1, bone: 1, blackpearl: 1 }, Hw = hard[D.bandMat] ? Km : sh5(MAT.iron, 0, val);
    var auraHex = D.auraCol === 'material' ? MAT[D.mat].glow : COL[D.auraCol], Gm = gem5(D.auraCol === 'CALAMITY' ? 'CAL' : auraHex);
    var ink = mix(Bm.k, '#04020a', 0.6), warm = '#ffc070', cool = '#4a7ab0';
    function rimC(M) { return mix(M.l, warm, 0.35); } function bncC(M) { return mix(M.d, cool, 0.38); }

    /* ---------- dimensions ---------- */
    var w = 2 * Math.round((56 + (D.w - 22) * 40 / 22) / 2), bh = Math.round(D.h * 2.1), shape = D.shape, lidT = D.lid;
    if (shape === 'coffer') { bh = Math.max(22, Math.round(bh * 0.72)); w = Math.min(104, w + 12); }
    if (shape === 'strongbox') { w = 2 * Math.round(Math.max(48, w * 0.74) / 2); bh = Math.min(60, bh + 12); }
    if (shape === 'clam') { bh = Math.max(22, Math.round(bh * 0.75)); if (lidT !== 'dome') lidT = 'arch'; }
    var footH = shape === 'footed' ? 6 : 0, yb = FY - 1 - footH, top = yb - bh + 1;
    var lh = Math.max(8, Math.round(bh * D.lidR)); if (shape === 'clam') lh = Math.max(lh, Math.round(bh * 0.8));
    function bspan(r) { var hw = w / 2;
      if (shape === 'tapered') hw = w / 2 - 5 * r / Math.max(1, bh - 1);
      else if (shape === 'barrel') hw = w / 2 - 4 + 4.4 * Math.sin(Math.PI * (r + 0.5) / bh);
      else if (shape === 'clam') { var cr = Math.max(0, r + 0.5 - bh * 0.35) / (bh * 0.65 + 0.6); hw = Math.max(w * 0.32, (w / 2) * Math.sqrt(Math.max(0, 1 - cr * cr))); }
      return [Math.round(FX - hw), Math.round(FX + hw) - 1]; }
    var t0 = bspan(0), lw = (t0[1] - t0[0] + 1) + (shape === 'clam' ? 0 : 4), lx = FX - lw / 2, lt = top - lh, hwL = lw / 2, RIM = shape === 'clam' ? 0 : 4;
    function ltrim(j) { var u = (lh - j - 0.5) / lh;
      if (j >= lh - RIM) return 0;
      switch (lidT) { case 'flat': return j === 0 ? 2 : j === 1 ? 1 : 0; case 'dome': return Math.round((hwL - 2) * 0.5 * (1 - Math.sqrt(Math.max(0, 1 - u * u))) + (j === 0 ? 2 : j === 1 ? 1 : 0));
        case 'arch': return Math.round((hwL - 2) * (1 - Math.sqrt(Math.max(0, 1 - u * u)))); case 'gable': return Math.round((hwL - 3) * Math.max(0, 1 - (j + 1) / (lh - RIM)));
        case 'crown': return 0; case 'stepped': return j < (lh - RIM) / 3 ? 8 : j < (2 * (lh - RIM)) / 3 ? 4 : 0; } return 0; }
    function lspan(j) { var t = ltrim(j); return [Math.round(lx + t), Math.round(lx + lw - 1 - t)]; }
    function span(y) { if (y >= top && y <= yb) return bspan(y - top); if (y >= lt && y < top) return lspan(y - lt); return null; }
    var orn = {}; D.orn.forEach(function (o) { orn[o] = 1; });
    var parts = 0;

    /* ================= BACK: rises from behind the lid ================= */
    if (orn.spires) { parts++; var Sp = D.auraCol === 'material' ? sh5(MAT.crystal, hue, 0) : Gm;
      /* a CLUSTER of faceted prisms of different heights, fanning out of one or two roots behind the lid */
      var roots = R() < 0.5 ? [FX + (R() - 0.5) * lw * 0.3] : [lx + lw * 0.3, lx + lw * 0.7], cl = [];
      roots.forEach(function (rx, ri) { var nCr = 3 + Math.floor(R() * 3) - ri; for (var c = 0; c < nCr; c++) { var mid2 = c === Math.floor(nCr / 2);
        cl.push({ x: rx + (c - (nCr - 1) / 2) * 5.5, len: (mid2 ? 40 + R() * 8 : 18 + R() * 16) * (ri ? 0.7 : 1), wd: mid2 ? 13 : 8 + Math.floor(R() * 4), a: (c - (nCr - 1) / 2) * 0.3 + (R() - 0.5) * 0.12 }); } });
      cl.sort(function (p, q) { return q.len - p.len; });
      cl.forEach(function (c) { prism(c.x, lt + 6, c.a, c.len, c.wd, Sp); mark('spire', c.x + Math.sin(c.a) * c.len * 0.75, lt + 6 - Math.cos(c.a) * c.len * 0.75); }); }
    if (orn['coral crown']) { parts++; var Co = D.mat === 'coral' || D.lidMat === 'coral' ? sh5(MAT.coral, 0, 0) : (R() < 0.5 ? FIX.coralO : FIX.coralR), segs = [], tips = [];
      /* branching CORAL: thick at the base, each fork thinner and shorter, lit round tips, polyps only on the lit side. One colony, or a big + a small one, off-centre. */
      function branch(x, y, a, len, r, d) { var ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len, bend = (R() - 0.5) * len * 0.25;
        segs.push([[x, y, r], [(x + ex) / 2 + Math.cos(a) * bend, (y + ey) / 2 + Math.sin(a) * bend, r * 0.88], [ex, ey, r * 0.76]]);
        if (d <= 0 || r < 1.3) { tips.push([ex, ey, r * 0.76]); return; }
        var sp = 0.32 + R() * 0.3, n2 = R() < 0.35 && d > 1 ? 3 : 2;
        branch(ex, ey, a - sp * (0.7 + R() * 0.5), len * (0.6 + R() * 0.18), r * 0.72, d - 1); branch(ex, ey, a + sp * (0.7 + R() * 0.5), len * (0.6 + R() * 0.18), r * 0.72, d - 1);
        if (n2 === 3) branch(ex, ey, a + (R() - 0.5) * 0.25, len * 0.5, r * 0.64, d - 2); }
      var nCol = R() < 0.55 ? 1 : 2;
      for (var cI = 0; cI < nCol; cI++) { var bigC = cI === 0, cxC = nCol === 1 ? lx + lw * (0.25 + R() * 0.5) : (cI === 0 ? lx + lw * (0.22 + R() * 0.12) : lx + lw * (0.68 + R() * 0.12));
        if (orn.pearls && Math.abs(cxC - FX) < 12) cxC += cxC < FX ? -14 : 14; branch(cxC, lt + 8, (R() - 0.5) * 0.35, bigC ? 15 : 10, bigC ? 5 : 3.6, bigC ? 3 : 2); }
      tubes(segs, Co);
      tips.forEach(function (t2) { circ(t2[0] - 0.3, t2[1] - 0.3, Math.max(1, t2[2]), Co.l); P(t2[0] - t2[2] * 0.4, t2[1] - t2[2] * 0.6, Co.h); });
      segs.forEach(function (sg, i) { if (i % 2) return; var m2 = sg[1]; if (m2[2] >= 2) { P(m2[0] - m2[2] * 0.75, m2[1] - m2[2] * 0.1, mix(Co.l, Co.h, 0.6)); } }); }
    var lureAt = null;
    if (orn.lure) { parts++; var bxL = lx + lw * 0.28, tx = lx - 6, ty = lt - 26, St = sh5(MAT.tarred, 0, 0.3);
      tube([[bxL, lt + 4, 2.4], [bxL - 2, lt - 10, 2], [bxL - 7, lt - 22, 1.7], [tx + 6, ty - 4, 1.5], [tx + 2, ty, 1.3]], St); lureAt = [tx + 1, ty + 4]; }
    if (orn.pearls && !orn.spires) { var py = lt + 2, SH = FIX.shell;   /* a pearl in an open shell cup on the lid */
      for (var pj = 0; pj < 6; pj++) { var phw = 9 - Math.round(pj * pj * 0.25); for (var px = -phw; px <= phw; px++) P(FX + px, py - pj, pj === 5 ? SH.l : Math.abs(px) % 3 === 0 ? SH.d : px < 0 ? SH.l : SH.m); }
      ball(FX, py - 10, 6, FIX.pearl); P(FX - 3, py - 13, '#ffffff'); P(FX - 2, py - 13, '#ffffff'); P(FX - 3, py - 12, '#ffffff'); mark('pearl', FX, py - 10); }

    /* ================= handles (behind the edges) ================= */
    if (D.handle !== 'none') { var hy = top + Math.round(bh * 0.3), sp0 = bspan(hy - top);
      if (D.handle === 'rope') { var Rp = FIX.rope; [-1, 1].forEach(function (sd) { var ex = sd < 0 ? sp0[0] : sp0[1]; tube([[ex, hy, 2], [ex + sd * 6, hy + 2, 2], [ex + sd * 7, hy + 8, 2], [ex + sd * 3, hy + 12, 2], [ex, hy + 12, 2]], Rp); }); }
      else { [-1, 1].forEach(function (sd) { var ex = sd < 0 ? sp0[0] : sp0[1], cxr = ex + sd * 6, cyr = hy + 7; for (var a2 = 0; a2 < 64; a2++) { var an = a2 / 64 * Math.PI * 2, rx = cxr + Math.cos(an) * 4.5, ry = cyr + Math.sin(an) * 6.5, tn = Math.cos(an + 2.3);
        circ(rx, ry, 1.3, tn > 0.4 ? Hw.l : tn > -0.3 ? Hw.m : Hw.d); } rect(sd < 0 ? ex - 2 : ex - 1, hy - 1, 4, 5, Hw.m); P(sd < 0 ? ex - 2 : ex - 1, hy - 1, Hw.h); }); } parts += 0.5; }

    /* ================= feet ================= */
    if (footH) { var fs = bspan(bh - 1); [fs[0] + 4, fs[1] - 4].forEach(function (fx2) { ball(fx2, FY - 4, 4, Hw); rect(fx2 - 4, yb + 1, 9, 2, Hw.d); rect(fx2 - 4, yb + 1, 9, 1, Hw.l); }); }

    /* ================= BODY ================= */
    var pat = Bm.pat, sideW = Math.max(3, Math.round(w * 0.07));
    function nailAt(x, y, M) { P(x, y, M.h); P(x + 1, y, M.l); P(x, y + 1, M.d); P(x + 1, y + 1, M.k); }
    for (var r = 0; r < bh; r++) { var sp = bspan(r), a0 = sp[0], a1 = sp[1], y = top + r, ww = a1 - a0 + 1;
      for (var x0 = a0; x0 <= a1; x0++) { var dx = x0 - a0, dxr = a1 - x0, t = 2, sp2 = null;
        if (pat === 'plank') { var pr = (r - 3 + 80) % 8, pi = Math.floor((r - 3 + 80) / 8), jx = Math.floor(hh(pi, 50) * (ww - 10)) + 5;
          if (pr === 7) t = 0; else if (pr === 0) t = 3; else { for (var gi = 0; gi < 4; gi++) { var gy = 1 + Math.floor(hh(pi, gi * 3 + 1) * 5), gx = Math.floor(hh(pi, gi * 3 + 2) * ww), gl = 5 + Math.floor(hh(pi, gi * 3 + 3) * 16); if (pr === gy && dx >= gx && dx < gx + gl) t = 1; }
            if (hh(pi, 40) < 0.4) { var kx = 8 + Math.floor(hh(pi, 41) * (ww - 16)), ky = 3; if (Math.abs(dx - kx) <= 2 && Math.abs(pr - ky) <= 1) t = (dx === kx && pr === ky) ? 0 : 1; }
            if (dx === jx) t = 0; else if (dx === jx + 1) t = 3; }
          if ((dx === 4 || dx === ww - 6 || dx === jx - 3 || dx === jx + 3) && (pr === 2 || pr === 3) && r > 3) sp2 = 'nail'; }
        else if (pat === 'metal') { var q = dx % 22; if (q === 21) t = 0; else if (q === 0) t = 3; else if (q === 4) t = 4; else if (q === 3 || q === 5) t = 3; if (r < bh * 0.25 && t === 2) t = 3;
          if ((r === 5 || r === 6 || r === bh - 5 || r === bh - 4) && dx % 8 === 3 && dx > 2 && dxr > 3) sp2 = 'nail'; }
        else if (pat === 'facet') { var f = (dx + r) % 16; t = f === 0 ? 4 : f <= 3 ? 3 : f === 9 ? 1 : 2; if ((dx - r + 400) % 26 === 0) t = 3; }
        else if (pat === 'pore') { var st = Math.floor(r / 7) % 2 ? 4 : 0, cxp = (dx + st) % 8, cyp = r % 7; t = (cxp === 4 && cyp === 3) ? 0 : ((cxp === 5 && cyp === 3) || (cxp === 4 && cyp === 4)) ? 1 : (cxp === 3 && cyp === 2) ? 3 : 2; }
        else if (pat === 'sheen') { t = r < bh * 0.3 ? 3 : r > bh * 0.72 ? 1 : 2; var sv = dx - (bh - r) * 0.7 - ww * 0.1; if (sv >= 0 && sv < 2) t = 4; else if (sv >= 3 && sv < 4) t = 3; else if (sv >= 10 && sv < 11) t = 3; }
        else if (pat === 'rib') { var q2 = dx % 7; t = q2 === 0 ? 3 : q2 === 1 ? 4 : q2 === 5 ? 1 : q2 === 6 ? 0 : 2; if (hh(dx, r) > 0.985) t = 0; }
        if (shape === 'barrel') { if (dx % 9 === 8) t = 0; else if (dx % 9 === 0) t = 3; }
        if (shape === 'clam') { var fA = Math.atan2(x0 + 0.5 - FX, yb + bh * 0.9 - y) / 0.12, fC = fA - Math.floor(fA); t = fC < 0.16 ? 1 : fC < 0.5 ? 3 : 2; if (r > bh * 0.7 && t > 1) t--; if (Math.hypot(x0 - FX, yb + bh * 0.9 - y) % 7 < 0.8) t = Math.max(0, t - 1); }
        var c;
        if (r <= 1) c = Bm.k; else if (r === 2) c = Bm.d;
        else if (dxr === 0) c = Bm.k; else if (dx === 0) c = rimC(Bm); else if (yb - y <= 1) c = bncC(Bm);
        else { if (dxr < sideW && t > 0) t--; if (dx === 1 && t < 3) t = 3; c = Bm[T5[t]]; }
        P(x0, y, c);
        if (sp2 === 'nail' && r > 2 && dxr > 1 && dx > 1) nailAt(x0, y, Hw); } }
    if (shape === 'barrel') [Math.round(bh * 0.2), Math.round(bh * 0.72)].forEach(function (hr) { for (var k2 = 0; k2 < 4; k2++) { var s3 = bspan(hr + k2); for (var x3 = s3[0]; x3 <= s3[1]; x3++) P(x3, top + hr + k2, x3 === s3[1] ? Hw.k : x3 === s3[0] ? Hw.l : [Hw.h, Hw.l, Hw.m, Hw.d][k2]); if (k2 === 1) for (var x4 = s3[0] + 4; x4 < s3[1] - 3; x4 += 9) P(x4, top + hr + k2, Hw.h); } });

    /* ================= LID ================= */
    var lpat = Lm.pat, rimM = lpat === 'plank' ? Hw : Lm;
    for (var j2 = 0; j2 < lh; j2++) { var ls = lspan(j2), b0 = ls[0], b1 = ls[1], y2 = lt + j2, lw2 = b1 - b0 + 1, rimRow = j2 - (lh - RIM);
      if (rimRow >= 0) { for (var x5 = b0; x5 <= b1; x5++) { var rc = [rimM.h, rimM.l, rimM.m, rimM.d][Math.min(3, rimRow + (RIM === 2 ? 2 : 0))]; if (x5 === b1) rc = rimM.k; else if (x5 === b0) rc = rimM.l; else if (b1 - x5 < sideW && rimRow < 2) rc = rimM.m; P(x5, y2, rc); }
        if (rimRow === 1 && rimM === Hw) for (var x6 = b0 + 4; x6 < b1 - 3; x6 += 10) { P(x6, y2, Hw.h); P(x6 + 1, y2, Hw.d); } continue; }
      for (var x7 = b0; x7 <= b1; x7++) { var dx2 = x7 - b0, dxr2 = b1 - x7, tt = j2 <= 1 ? (dx2 < lw2 * 0.4 ? 4 : 3) : j2 < lh * 0.4 ? 3 : 2;
        if (lidT === 'crown' && j2 < 5) { if (((x7 - Math.round(lx)) % 12) >= 7) continue; tt = j2 === 0 ? 4 : 3; }
        if (lpat === 'plank' && j2 > 1) { var lp = j2 % 6; if (lp === 5) tt = 1; else if (lp === 0) tt = 3; var lpi = Math.floor(j2 / 6); for (var gi2 = 0; gi2 < 3; gi2++) { var gx2 = Math.floor(hh(lpi + 30, gi2 * 2) * lw2), gl2 = 6 + Math.floor(hh(lpi + 30, gi2 * 2 + 1) * 14); if (lp === 2 + gi2 % 3 && dx2 >= gx2 && dx2 < gx2 + gl2) tt = 1; } }
        else if (lpat === 'metal') { if (dx2 % 22 === 4) tt = 4; else if (dx2 % 22 === 3 || dx2 % 22 === 5) tt = Math.max(tt, 3); }
        else if (lpat === 'facet') { var f2 = (dx2 + j2) % 16; if (f2 === 0) tt = 4; else if (f2 === 9) tt = 1; }
        else if (lpat === 'sheen') { var sv2 = dx2 - (lh - j2) * 1.6 - 4; if (sv2 >= 0 && sv2 < 3) tt = 4; }
        else if (lpat === 'pore') { if ((dx2 + (j2 >> 2) * 3) % 8 === 4 && j2 % 4 === 2) tt = 0; }
        else if (lpat === 'rib') { var q3 = dx2 % 7; if (q3 === 6) tt = 0; else if (q3 === 0) tt = Math.max(tt, 3); }
        if (lidT === 'gable' && j2 > 2) { if (j2 % 4 === 3) tt = 1; else if ((x7 + (Math.floor(j2 / 4) % 2) * 5) % 10 === 0) tt = 1; }
        if (shape === 'clam') { var fL = Math.atan2(x7 + 0.5 - FX, top + lh * 0.9 - y2) / 0.12, fD = fL - Math.floor(fL); tt = fD < 0.16 ? 1 : fD < 0.5 ? (j2 < lh * 0.4 ? 4 : 3) : (j2 < lh * 0.35 ? 3 : 2); if (Math.hypot(x7 - FX, top + lh * 0.9 - y2) % 7 < 0.8) tt = Math.max(0, tt - 1); }
        var c2; if (dxr2 === 0) c2 = Lm.k; else if (dx2 === 0) c2 = rimC(Lm); else { if (dxr2 < sideW && tt > 0) tt--; c2 = Lm[T5[tt]]; }
        P(x7, y2, c2); } }
    if (lidT === 'gable') { rect(FX - 2, lt - 3, 4, 3, Hw.m); P(FX - 2, lt - 3, Hw.h); P(FX + 1, lt - 1, Hw.d); }
    if (lidT === 'crown') [lx + 3, FX - 2, lx + lw - 7].forEach(function (gx3, i) { if (i === 1 || lw > 64) { ball(gx3 + 2, lt + 8, 2.4, Gm); mark('gem', gx3 + 2, lt + 8); } });
    if (shape === 'clam') { var ms = lspan(lh - 1), ribPx = 2 * 0.12 * (bh * 0.9), Pm = FIX.pearl;   /* the scalloped seam: lid lip, a glowing gap, body lip, a pearl peeking out */
      for (var mx2 = ms[0] + 1; mx2 < ms[1]; mx2++) { var scl = Math.round(1.5 + 1.5 * Math.cos((mx2 - FX) / ribPx * Math.PI * 2)); if (mx2 < ms[0] + 3 || mx2 > ms[1] - 3) scl = 0;
        P(mx2, top - 4 + scl, mx2 < FX ? Lm.h : Lm.l); for (var gy4 = top - 3 + scl; gy4 <= top - 1 + scl; gy4++) P(mx2, gy4, gy4 === top - 2 + scl ? Gm.h : Gm.l); P(mx2, top + scl, Bm.h); }
      ball(FX, top - 2, 5, Pm); P(FX - 2, top - 5, '#ffffff'); P(FX - 3, top - 4, '#ffffff'); mark('eye', FX, top - 2); mark('gem', FX - 18, top - 2); mark('gem', FX + 18, top - 2); }

    /* ================= BANDS ================= */
    var n = D.bandN, band = D.band, bw = { 'iron straps': 7, 'gold trim': 5, rope: 5, chain: 7, tentacles: 12, kelp: 6 }[band];
    if (shape === 'clam' && !/tentacles|kelp/.test(band)) n = 0;
    if (n > 0) { parts += band === 'tentacles' ? 2 : 1;
      var shiny = /gold|silver/.test(D.bandMat) && hard[D.bandMat];
      var Bd = band === 'tentacles' ? FIX.flesh : band === 'kelp' ? FIX.kelp : band === 'rope' ? FIX.rope : band === 'chain' ? Hw : hard[D.bandMat] ? Km : Hw;   /* straps and trims are always hardware */
      if (band === 'gold trim') { [top + 3, yb - 3].forEach(function (yy2) { for (var k3 = 0; k3 < 3; k3++) { var s4 = bspan(yy2 - top + k3); for (var x8 = s4[0]; x8 <= s4[1]; x8++) P(x8, yy2 + k3, x8 === s4[1] ? Bd.k : x8 === s4[0] ? Bd.l : [Bd.h, Bd.m, Bd.d][k3]); } }); }
      for (var bi = 0; bi < n; bi++) {
        var bxx = Math.round(t0[0] + (bi + 1) * (w / (n + 1)) - bw / 2); if (n === 1) bxx = Math.round(t0[0] + w * 0.25 - bw / 2);
        if (band === 'tentacles') bxx = Math.round(t0[0] + w * (n === 1 ? 0.16 : 0.1 + 0.8 * bi / (n - 1)) - bw / 2);   /* tentacles grip the sides, the lock stays clear */
        var ystart = lt; while (ystart < yb && (!span(ystart) || span(ystart)[1] < bxx + 1 || span(ystart)[0] > bxx + bw - 2)) ystart++;
        if (band === 'tentacles') {   /* a TENTACLE: rises from the deck outside the body, hugs the side, crosses the lid shoulder and curls inward; round shading
             (dark underside, lit upper edge), a sucker row on the inner side that shrinks toward the tip. A 3rd / 4th crosses the front. */
          var sideT = n === 1 ? -1 : (bi % 2 ? 1 : -1), ex0 = sideT < 0 ? t0[0] : t0[1], pts = [], inner = [], ph = bi * 1.7, cs, cxs2, cys2;
          if (bi < 2) { var y0T = FY + 1, y1T = lt + 3; for (var sT = 0; sT <= 1.0001; sT += 0.025) { var yT = y0T + (y1T - y0T) * sT, sp1 = span(Math.round(Math.min(yb, Math.max(lt, yT)))) || [t0[0], t0[1]], edgeX = sideT < 0 ? sp1[0] : sp1[1];
              pts.push([edgeX + sideT * (3.2 - 2.4 * sT) + Math.sin(sT * 6 + ph) * 1.3, yT, 6.4 - 2.6 * sT]); }
            var e = pts[pts.length - 1], R0 = 8; cxs2 = e[0] - sideT * R0; cys2 = e[1];
            for (var cT = 1; cT <= 30; cT++) { var th = cT / 30 * Math.PI * 1.75, rr = R0 * (1 - 0.6 * cT / 30); pts.push([cxs2 + sideT * Math.cos(th) * rr, cys2 - Math.sin(th) * rr, Math.max(1.1, 3.8 - 2.6 * cT / 30)]); } }
          else { var dirX = bi === 2 ? 1 : -1; for (var sT2 = 0; sT2 <= 1.0001; sT2 += 0.025) pts.push([FX - dirX * w * 0.55 + dirX * w * 1.05 * sT2, yb + 2 - sT2 * bh * 0.7 + Math.sin(sT2 * 7) * 2.5, 5.6 - 3.8 * sT2]); }
          var q2 = dens(pts), Fk = Bd;
          q2.forEach(function (p) { circ(p[0] + 0.8, p[1] + 0.8, p[2], Fk.k); }); q2.forEach(function (p) { circ(p[0], p[1], p[2], Fk.d); });
          q2.forEach(function (p) { circ(p[0] - 0.5, p[1] - 0.5, Math.max(0.5, p[2] - 1), Fk.m); }); q2.forEach(function (p) { if (p[2] > 1.5) circ(p[0] - p[2] * 0.55, p[1] - p[2] * 0.55, p[2] * 0.28, Fk.l); });
          var acc = 0; for (var qi = 1; qi < q2.length; qi++) { var A2 = q2[qi - 1], B2 = q2[qi]; acc += Math.hypot(B2[0] - A2[0], B2[1] - A2[1]); var gap = Math.max(3, B2[2] * 1.7); if (acc < gap || B2[2] < 1.6) continue; acc = 0;
            var tx2 = B2[0] - A2[0], ty2 = B2[1] - A2[1], tl = Math.hypot(tx2, ty2) || 1, nx = -ty2 / tl, ny = tx2 / tl, tgx = cxs2 != null && qi > q2.length * 0.62 && bi < 2 ? cxs2 : FX, tgy = cxs2 != null && qi > q2.length * 0.62 && bi < 2 ? cys2 : top + bh / 2;
            if (nx * (tgx - B2[0]) + ny * (tgy - B2[1]) < 0) { nx = -nx; ny = -ny; } if (bi >= 2) { nx = 0; ny = 1; }
            var sR3 = Math.max(0.9, B2[2] * 0.36), sxp = B2[0] + nx * B2[2] * 0.55, syp = B2[1] + ny * B2[2] * 0.55;
            circ(sxp, syp, sR3 + 0.55, mix(Fk.l, Fk.h, 0.55)); circ(sxp + 0.2, syp + 0.2, sR3 * 0.5, Fk.k); }
          continue; }
        if (band === 'kelp') { var kp = []; for (var yy4 = yb; yy4 >= ystart - 4; yy4 -= 2) kp.push([bxx + 3 + Math.sin(yy4 * 0.16 + bi) * 2.5, yy4, 2.2]); tube(kp, Bd);
          for (var lf = 0; lf < kp.length; lf += 3) { var kk = kp[lf], sd2 = (lf / 3) % 2 ? 1 : -1; tube([[kk[0], kk[1], 1.6], [kk[0] + sd2 * 5, kk[1] - 3, 1.3], [kk[0] + sd2 * 8, kk[1] - 7, 0.8]], Bd, false); if (lf % 9 === 6) ball(kk[0] + sd2 * 3, kk[1] + 2, 1.6, { d: '#7a7a1a', m: '#b0a830', l: '#e0d860', h: '#fff8a0' }); }
          continue; }
        for (var y5 = ystart; y5 <= yb; y5++) { var s6 = span(y5); if (!s6) continue; var kq = y5 - ystart, a5 = Math.max(s6[0], bxx), b5 = Math.min(s6[1], bxx + bw - 1); if (b5 < a5) continue;
          for (var x9 = a5; x9 <= b5; x9++) { var cc = x9 - bxx, col;
            if (band === 'iron straps') { col = shiny ? [Bd.h, Bd.l, Bd.l, Bd.m, Bd.m, Bd.d, Bd.k][cc] : [Bd.l, Bd.h, Bd.m, Bd.m, Bd.m, Bd.d, Bd.k][cc]; if (kq === 0 || y5 === yb) col = cc === 6 ? Bd.d : Bd.l; if (kq % 9 === 4 && (cc === 2 || cc === 3)) col = cc === 2 ? Bd.h : Bd.l; if (kq % 9 === 5 && (cc === 2 || cc === 3)) col = cc === 2 ? Bd.d : Bd.k; }
            else if (band === 'gold trim') { col = [Bd.h, Bd.l, Bd.m, Bd.d, Bd.k][cc]; if (kq % 8 === 4 && cc === 2) col = Bd.h; if (kq % 8 === 3 && cc === 2) col = Bd.l; }
            else if (band === 'rope') { col = cc === 4 ? Bd.k : [Bd.d, Bd.m, Bd.l, Bd.h][((x9 - y5) % 4 + 4) % 4]; if (cc === 0 && col === Bd.h) col = Bd.l; }
            else if (band === 'chain') { var pp = kq % 12, ccx = cc - 3; if (pp < 8) { var ex2 = ccx / 3.6, ey2 = (pp - 3.5) / 4.2, d2 = ex2 * ex2 + ey2 * ey2, ix = ccx / 1.4, iy = (pp - 3.5) / 2.2; if (d2 > 1) continue; col = ix * ix + iy * iy <= 1 ? Bd.k : (ex2 + ey2 < -0.2 ? Bd.l : ex2 + ey2 > 0.4 ? Bd.d : Bd.m); if (d2 > 0.7 && ex2 + ey2 < -0.6) col = Bd.h; }
              else { if (Math.abs(ccx) > 1) continue; col = ccx < 0 ? Bd.l : ccx === 0 ? Bd.m : Bd.d; } }
            P(x9, y5, col); }
          if (band === 'iron straps' || band === 'gold trim') { var csx = bxx + bw; if (csx <= s6[1] - 1) P(csx, y5, y5 < top ? Lm.k : Bm.k); }   /* the cast shadow on the right */
        }
        if (shiny && (band === 'iron straps' || band === 'gold trim')) { var gyS = ystart + 6 + Math.floor(hh(bi, 77 + D.w) * Math.max(1, yb - ystart - 14)), gxS = bxx + 2;   /* ONE sharp specular glint */
          P(gxS, gyS, '#ffffff'); P(gxS - 1, gyS, Bd.h); P(gxS + 1, gyS, Bd.h); P(gxS, gyS - 1, Bd.h); P(gxS, gyS + 1, Bd.h); P(gxS, gyS - 2, Bd.l); P(gxS, gyS + 2, Bd.l); P(gxS - 2, gyS, Bd.l); P(gxS + 2, gyS, Bd.l); mark('glint', gxS, gyS); }
        if (band === 'iron straps' && ystart < top) { rect(bxx - 1, top - 3, bw + 2, 5, Bd.m); rect(bxx - 1, top - 3, bw + 2, 1, Bd.h); rect(bxx - 1, top - 2, 1, 4, Bd.l); rect(bxx + bw, top - 2, 1, 4, Bd.k); rect(bxx, top + 1, bw, 1, Bd.d); P(bxx + 2, top - 1, Bd.h); P(bxx + 3, top - 1, Bd.k); }   /* the hinge plate */
      } }

    /* ================= CORNERS ================= */
    var bt0 = bspan(0), bb0 = bspan(bh - 1);
    function bevel(x, y, w2, h2, M) { for (var j = 0; j < h2; j++) for (var i = 0; i < w2; i++) P(x + i, y + j, j === 0 ? M.h : i === 0 ? M.l : i === w2 - 1 ? M.k : j === h2 - 1 ? M.d : M.m); }
    if (D.corner === 'caps') { parts++; [[bt0[0] - 1, top + 2, 1, 1], [bt0[1] + 1, top + 2, -1, 1], [bb0[0] - 1, yb, 1, -1], [bb0[1] + 1, yb, -1, -1]].forEach(function (c4) { var xL = c4[2] > 0 ? c4[0] : c4[0] - 11, yT = c4[3] > 0 ? c4[1] : c4[1] - 3;
        bevel(xL, yT, 12, 4, Hw); bevel(c4[2] > 0 ? c4[0] : c4[0] - 3, c4[3] > 0 ? c4[1] : c4[1] - 11, 4, 12, Hw); nailAt(c4[2] > 0 ? c4[0] + 6 : c4[0] - 7, yT + 1, Hw); nailAt(c4[2] > 0 ? c4[0] + 1 : c4[0] - 2, c4[3] > 0 ? c4[1] + 7 : c4[1] - 8, Hw); });
      var lb = lspan(lh - 1); bevel(lb[0] - 1, top - RIM - 2, 6, RIM + 2, Hw); bevel(lb[1] - 4, top - RIM - 2, 6, RIM + 2, Hw); }
    else if (D.corner === 'spikes') { parts++; [bt0[0] - 2, bt0[1] - 2].forEach(function (px2, i) { bevel(px2, top - 2, 5, yb - top + 3, Hw);
        for (var j3 = 0; j3 < 10; j3++) { var hwS = Math.round(2.5 * (1 - j3 / 10)); for (var i3 = -hwS; i3 <= hwS; i3++) P(px2 + 2 + i3, top - 3 - j3, i3 < 0 ? Hw.l : i3 === 0 ? Hw.h : Hw.d); }
        var sd3 = i ? 1 : -1; for (var j4 = 0; j4 < 5; j4++) for (var i4 = 0; i4 <= Math.round(2 - j4 * 0.4); i4++) P(px2 + (i ? 5 : -1) + sd3 * j4, yb - 4 + i4 - 1, i4 === 0 ? Hw.l : Hw.d); }); }
    else if (D.corner === 'shells') { parts++; [bt0[0] - 6, bt0[1] - 14].forEach(function (sx2) { shell(sx2, top - 4, 21, 17, FIX.shell); }); }
    else if (D.corner === 'studs') { parts++; [top + 5, yb - 6].forEach(function (yy5) { var s7 = bspan(yy5 - top); for (var sx3 = s7[0] + 4; sx3 < s7[1] - 5; sx3 += 10) { P(sx3 + 1, yy5, Hw.h); P(sx3 + 2, yy5, Hw.l); P(sx3, yy5 + 1, Hw.h); P(sx3 + 1, yy5 + 1, Hw.l); P(sx3 + 2, yy5 + 1, Hw.m); P(sx3 + 3, yy5 + 1, Hw.d);
        P(sx3, yy5 + 2, Hw.l); P(sx3 + 1, yy5 + 2, Hw.m); P(sx3 + 2, yy5 + 2, Hw.d); P(sx3 + 3, yy5 + 2, Hw.k); P(sx3 + 1, yy5 + 3, Hw.d); P(sx3 + 2, yy5 + 3, Hw.k); } }); }
    /* a scallop shell: a fan of ribs, wide rounded top, ears at the hinge */
    function shell(x, y, w3, h3, M) {   /* a real SCALLOP: ribs fanning from the hinge, a wavy lip, ears at the hinge, a pearly sheen on the upper left */
      var cxS = x + w3 / 2, hyS = y + h3 - 1, RX = w3 / 2, RY = h3 - 2, nR = Math.max(6, Math.round(w3 / 2));
      for (var j = 0; j < h3; j++) for (var i = 0; i < w3; i++) { var px = x + i + 0.5 - cxS, py = hyS - (y + j) + 0.2, ear = j >= h3 - 3 && Math.abs(px) <= w3 * 0.38;
        var ang = Math.atan2(px, Math.max(0.1, py)), fr = ((ang + 1.35) / 2.7) * nR, f = fr - Math.floor(fr), e = Math.pow(px / RX, 2) + Math.pow(py / RY, 2), ridge = 0.5 + 0.5 * Math.cos((f - 0.4) * Math.PI * 2);
        if (!ear && (py < 0 || e > 0.9 + 0.12 * ridge || Math.abs(ang) > 1.4)) continue;
        var c;
        if (ear && (py < 2.2 || e > 0.95)) c = j === h3 - 1 ? M.d : (px < 0 ? M.l : M.m);
        else { c = f < 0.14 || f > 0.88 ? M.d : f < 0.42 ? M.l : f < 0.7 ? M.m : M.d; if (px < -RX * 0.2 && c === M.m) c = M.l; if (px > RX * 0.35 && c === M.l) c = M.m;
          if (e > 0.78) c = ridge > 0.5 ? M.h : M.l; if (Math.abs(Math.sqrt(e) - 0.55) < 0.06 && c !== M.h) c = M.d;
          if (e > 0.25 && e < 0.62 && px < -1 && ang < -0.15 && f >= 0.14 && f < 0.7) c = (i + j) % 3 ? '#fff6f0' : '#dcefff'; }
        P(x + i, y + j, c); } }
    /* ================= FRONT ornaments ================= */
    if (orn['kelp drape']) { parts++; var ns2 = 5 + Math.floor(R() * 3), lb2 = lspan(lh - 1);
      for (var ki = 0; ki < ns2; ki++) { var kx2 = lb2[0] + 3 + (ki + R() * 0.6) / ns2 * (lb2[1] - lb2[0] - 6), kl = 8 + Math.floor(R() * 14); if (Math.abs(kx2 - FX) < 9) continue;
        var kp2 = []; for (var kj = 0; kj <= kl; kj += 2) kp2.push([kx2 + Math.sin(kj * 0.35 + ki) * 1.5, top - 2 + kj, 1.6 - kj / kl * 0.7]); tube(kp2, FIX.kelp, false);
        P(kx2 + 2, top + Math.round(kl * 0.5), FIX.kelp.l); P(kx2 + 3, top + Math.round(kl * 0.5) - 1, FIX.kelp.h); } }
    if (orn.chains) { parts++; var ca2 = bt0[0] + 3, cb = bt0[1] - 3, sag = 7 + Math.round(R() * 5), Ch = Hw;
      for (var cl = 0; ca2 + cl * 5 < cb; cl++) { var cxc = ca2 + cl * 5 + 2, uu = (cxc - ca2) / (cb - ca2), cyc = top + 4 + sag * 4 * uu * (1 - uu);
        if (cl % 2 === 0) { for (var a3 = 0; a3 < 24; a3++) { var an3 = a3 / 24 * Math.PI * 2, tn3 = Math.cos(an3 + 2.3); P(cxc + Math.cos(an3) * 3, cyc + Math.sin(an3) * 2, tn3 > 0.4 ? Ch.h : tn3 > -0.3 ? Ch.m : Ch.d); } }
        else { rect(cxc - 2, cyc, 5, 1, Ch.l); P(cxc + 2, cyc, Ch.d); P(cxc - 3, cyc, Ch.m); } } }
    if (orn.barnacles) { parts++; var ncl = 2 + Math.floor(R() * 2);
      for (var bc = 0; bc < ncl; bc++) { var yy6 = bc === 0 ? yb - 4 : R() < 0.6 ? yb - 6 - Math.floor(R() * bh * 0.3) : top + 4, s8 = bspan(yy6 - top), side = bc % 2 ? 1 : -1, ccx2 = side < 0 ? s8[0] + 5 + R() * 6 : s8[1] - 5 - R() * 6, nB = 3 + Math.floor(R() * 4);
        for (var bn = 0; bn < nB; bn++) { var bxx2 = ccx2 + (R() - 0.5) * 12, byy = yy6 + (R() - 0.5) * 5, rb = 1.8 + R() * 1.8;
          circ(bxx2, byy, rb + 0.6, FIX.barn.d); circ(bxx2 - 0.5, byy - 0.5, rb, FIX.barn.m); circ(bxx2 - rb * 0.4, byy - rb * 0.35, rb * 0.45, FIX.barn.l); circ(bxx2 + 0.2, byy - 0.2, Math.max(0.7, rb * 0.42), FIX.barn.k); P(bxx2 - rb * 0.7, byy - rb * 0.5, FIX.barn.h); } } }
    if (orn['sea-stars']) { parts++; var nst = 1 + (R() < 0.45 ? 1 : 0);
      for (var stI = 0; stI < nst; stI++) { var sR = 7 + Math.floor(R() * 2), s9 = bspan(Math.max(0, bh - 14)), scx = stI === 0 ? s9[0] + sR + 3 : s9[1] - sR - 3, scy = yb - sR - 2 - Math.floor(R() * Math.max(1, bh - 30)), rot = R() * 1.2;
        for (var yS = -sR - 1; yS <= sR + 1; yS++) for (var xS = -sR - 1; xS <= sR + 1; xS++) { var dS = Math.hypot(xS + 0.5, yS + 0.5), aS = Math.atan2(yS + 0.5, xS + 0.5) + rot, lim = 2.6 + (sR - 2.6) * Math.pow(Math.max(0, Math.cos(2.5 * aS)), 1.6); if (dS > lim) continue;
          var lit = -(xS + yS) / (sR * 1.4), cS = dS > lim - 1 ? FIX.star.d : lit > 0.35 ? FIX.star.l : lit < -0.35 ? FIX.star.d : FIX.star.m; if ((Math.round(dS) % 3 === 0) && dS > 2 && dS < lim - 1.5) cS = FIX.star.h; P(scx + xS, scy + yS, cS); } } }
    if (orn['gem studs']) { parts++; var ng = 3 + Math.floor(R() * 3), lb3 = lspan(lh - RIM - 3), gy3 = lt + lh - RIM - 4;
      for (var gI = 0; gI < ng; gI++) { var gcx = Math.round(lb3[0] + 6 + (gI + 0.5) / ng * (lb3[1] - lb3[0] - 12)); if (Math.abs(gcx - FX) < 4 && ng > 2) continue;
        circ(gcx + 0.5, gy3 + 0.5, 3.6, Hw.d); circ(gcx, gy3, 3.2, Hw.m); P(gcx - 2, gy3 - 2, Hw.h);
        for (var yG = -2; yG <= 2; yG++) for (var xG = -2; xG <= 2; xG++) { if (Math.abs(xG) + Math.abs(yG) > 2) continue; P(gcx + xG, gy3 + yG, (xG <= 0 && yG <= 0) ? (xG + yG === -1 ? Gm.h : Gm.l) : (xG > 0 && yG > 0) ? Gm.k : (xG > 0 ? Gm.m : Gm.d)); } mark('gem', gcx, gy3); } }
    if (orn.pearls) { var lb4 = lspan(lh - 1); for (var pxx = lb4[0] + 4; pxx < lb4[1] - 3; pxx += 5) { if (Math.abs(pxx - FX) < 6) continue; var py2 = top + 1 + Math.round(2 * Math.sin((pxx - lb4[0]) / (lb4[1] - lb4[0]) * Math.PI)); circ(pxx, py2, 1.8, FIX.pearl.d); P(pxx - 1, py2 - 1, FIX.pearl.h); P(pxx, py2 - 1, FIX.pearl.l); P(pxx - 1, py2, FIX.pearl.l); } parts += 0.5; }
    if (orn.coins) { parts++; var cbx = bspan(bh - 1)[1], GD = MAT.gold, hwH = 17, hH = 12, hcx = cbx + 6;
      for (var jH = 0; jH < hH; jH++) { var hwr = Math.round(hwH * Math.sqrt(1 - Math.pow(jH / hH, 2))); for (var xH = -hwr; xH <= hwr; xH++) P(hcx + xH, yb - jH, xH > hwr - 2 ? GD.d : jH === hH - 1 ? GD.l : GD.m); }
      for (var cI = 0; cI < 26; cI++) { var cu2 = R(), cv2 = R(), cyy = yb - Math.floor(cv2 * (hH - 2)), lim2 = Math.round(hwH * Math.sqrt(Math.max(0, 1 - Math.pow((yb - cyy) / hH, 2)))) - 3, cxx = hcx + Math.round((cu2 * 2 - 1) * lim2);
        rect(cxx - 2, cyy, 5, 2, GD.m); P(cxx - 1, cyy, GD.h); P(cxx, cyy, GD.l); P(cxx + 1, cyy, GD.l); P(cxx + 2, cyy + 1, GD.d); P(cxx - 2, cyy + 1, GD.l); rect(cxx - 1, cyy + 2, 3, 1, GD.k); }
      [[hcx - 6, yb - hH - 1], [hcx + 5, yb - hH + 3]].forEach(function (sc) { rect(sc[0], sc[1], 3, 6, GD.m); rect(sc[0], sc[1], 1, 6, GD.h); P(sc[0] + 2, sc[1], GD.d); rect(sc[0] + 2, sc[1] + 1, 1, 5, GD.d); });
      ball(hcx + 1, yb - 6, 1.8, Gm); var srx = bspan(0)[1]; [[srx - 2, top - 3], [srx + 1, top + 3], [srx + 3, top + 10], [srx + 4, top + 18]].forEach(function (sc2) { rect(sc2[0], sc2[1], 5, 3, GD.m); P(sc2[0], sc2[1], GD.h); P(sc2[0] + 1, sc2[1], GD.l); rect(sc2[0], sc2[1] + 2, 5, 1, GD.d); });
      mark('coins', hcx, yb - 5); }

    /* ================= LOCK (straddles the lid seam) ================= */
    var k = D.lockS, L = shape === 'clam' ? 'none' : D.lock, Lk = hard[D.bandMat] ? Km : (D.mat === 'gold' ? sh5(MAT.iron, 0, 0) : sh5(MAT.gold, 0, 0));
    if (k >= 1.3) parts += 0.5;
    if (L === 'padlock') { var pw = 2 * Math.round(7 * k), ph = 2 * Math.round(7 * k), px4 = FX - pw / 2, py4 = top - 2, shr = pw * 0.36;
      var sp3 = []; for (var a6 = 0; a6 <= 16; a6++) { var an6 = Math.PI + a6 / 16 * Math.PI; sp3.push([FX + Math.cos(an6) * shr, py4 - 2 + Math.sin(an6) * shr * 1.1, Math.max(1.2, 1.6 * k)]); } sp3.unshift([FX - shr, py4 + 1, 1.6 * k]); sp3.push([FX + shr, py4 + 1, 1.6 * k]); tube(sp3, Lk);
      for (var jP = 0; jP < ph; jP++) { var trP = jP >= ph - 2 ? (ph - jP) === 1 ? 2 : 1 : 0; for (var iP = trP; iP < pw - trP; iP++) P(px4 + iP, py4 + jP, jP === 0 ? Lk.h : iP === trP ? Lk.l : iP === pw - 1 - trP ? Lk.k : jP >= ph - 2 ? Lk.d : iP < pw * 0.35 ? Lk.l : Lk.m); }
      circ(FX, py4 + ph * 0.38, Math.max(1.2, 1.6 * k), Lk.k); rect(FX - 1, py4 + Math.round(ph * 0.38), 2, Math.round(ph * 0.3), Lk.k); P(px4 + 2, py4 + 2, '#ffffff'); mark('lock', FX, py4 + ph / 2); }
    else if (L === 'keyhole') { var pw2 = 2 * Math.round(8 * k), ph2 = Math.round(20 * k), px5 = FX - pw2 / 2, py5 = top - Math.round(4 * k), arch = Math.round(pw2 * 0.35);
      for (var jK = 0; jK < ph2; jK++) { var trK = jK < arch ? Math.round(arch - Math.sqrt(Math.max(0, arch * arch - Math.pow(arch - jK, 2)))) : 0; for (var iK = trK; iK < pw2 - trK; iK++) { var edge2 = iK === trK || iK === pw2 - 1 - trK || jK === 0 || jK === ph2 - 1;
        P(px5 + iK, py5 + jK, iK === pw2 - 1 - trK ? Lk.k : jK === ph2 - 1 ? Lk.d : (iK === trK || (jK <= 1 && iK < pw2 / 2)) ? Lk.h : edge2 ? Lk.l : (iK === trK + 2 || iK === pw2 - 3 - trK || jK === ph2 - 3) ? Lk.d : Lk.m); } }
      var khr = Math.max(1.5, 2.6 * k), khy = py5 + ph2 * 0.42; circ(FX, khy, khr, Lk.k); for (var jS = 0; jS < Math.round(5 * k); jS++) { var wS = Math.round(1 + jS * 0.4); rect(FX - wS, khy + khr - 1 + jS, wS * 2, 1, Lk.k); }
      [[px5 + 3, py5 + arch + 1], [px5 + pw2 - 5, py5 + arch + 1], [px5 + 3, py5 + ph2 - 5], [px5 + pw2 - 5, py5 + ph2 - 5]].forEach(function (nn) { nailAt(nn[0], nn[1], Lk); }); mark('lock', FX, khy); }
    else if (L === 'gem eye') { var hw = Math.round(11 * k), hhE = Math.round(7 * k), ey = top + Math.round(hhE * 0.3);
      for (var yE = -hhE - 3; yE <= hhE + 3; yE++) for (var xE = -hw - 4; xE <= hw + 4; xE++) { var oE = Math.pow(xE / (hw + 3.5), 2) + Math.pow(yE / (hhE + 3), 2); if (oE > 1) continue; var iE = Math.pow(xE / (hw + 0.5), 2) + Math.pow(yE / (hhE + 0.4), 2);
        if (iE > 1) { P(FX + xE, ey + yE, yE < -hhE * 0.3 ? (xE < 0 ? Lk.h : Lk.l) : yE > hhE * 0.5 ? (xE > 0 ? Lk.k : Lk.d) : Lk.m); continue; }
        var vE = yE / hhE, uE = xE / hw, gc = vE < -0.45 ? Gm.l : vE > 0.45 ? Gm.d : Gm.m; if (Math.abs(uE) > 0.55 && vE > -0.45) gc = vE > 0.2 ? Gm.k : Gm.d; if (Math.abs(Math.abs(uE) - 0.55) < 0.06) gc = Gm.k; P(FX + xE, ey + yE, gc); }
      var irr = Math.max(3, Math.round(hhE * 0.82)); for (var yI = -irr; yI <= irr; yI++) for (var xI = -irr; xI <= irr; xI++) { var dI = Math.hypot(xI, yI); if (dI > irr + 0.3) continue; P(FX + xI, ey + yI, dI > irr - 1.2 ? Gm.d : dI < irr * 0.55 ? Gm.h : Gm.l); }
      rect(FX - 1, ey - irr + 1, 2, irr * 2 - 1, '#0a0410'); P(FX - 2, ey, '#0a0410'); P(FX + 1, ey, '#0a0410');
      rect(FX - Math.round(irr * 0.6) - 1, ey - Math.round(irr * 0.6) - 1, 2, 2, '#ffffff'); P(FX - Math.round(irr * 0.6) + 1, ey - Math.round(irr * 0.6), '#ffffff'); P(FX + Math.round(irr * 0.5), ey + Math.round(irr * 0.5), Gm.h);
      var cutE = Math.round(hhE * 0.32); for (var yC = -hhE - 1; yC < -hhE + cutE; yC++) for (var xC = -hw; xC <= hw; xC++) { var iC = Math.pow(xC / (hw + 0.5), 2) + Math.pow(yC / (hhE + 0.4), 2); if (iC <= 1) P(FX + xC, ey + yC, yC === -hhE + cutE - 1 ? Lk.d : (xC < 0 ? Lk.l : Lk.m)); }
      mark('eye', FX, ey); }
    else if (L === 'anchor') { var ah = Math.round(22 * k), aw = Math.round(9 * k), ay = top - Math.round(6 * k), tr = Math.max(1.3, 1.7 * k);
      for (var a7 = 0; a7 < 32; a7++) { var an7 = a7 / 32 * Math.PI * 2, tn7 = Math.cos(an7 + 2.3); circ(FX + Math.cos(an7) * 2.6 * k, ay + Math.sin(an7) * 2.6 * k, tr * 0.7, tn7 > 0.4 ? Lk.l : tn7 > -0.3 ? Lk.m : Lk.d); }
      tube([[FX, ay + 3 * k, tr], [FX, ay + ah, tr * 1.1]], Lk); tube([[FX - aw * 0.75, ay + 6 * k, tr * 0.85], [FX + aw * 0.75, ay + 6 * k, tr * 0.85]], Lk); ball(FX - aw * 0.75, ay + 6 * k, tr, Lk); ball(FX + aw * 0.75, ay + 6 * k, tr, Lk);
      var arc = []; for (var a8 = 0; a8 <= 16; a8++) { var an8 = a8 / 16 * Math.PI; arc.push([FX - Math.cos(an8) * aw, ay + ah - aw * 0.55 + Math.sin(an8) * aw * 0.6, tr]); } tube(arc, Lk);
      [-1, 1].forEach(function (sd4) { var fx3 = FX + sd4 * aw, fy3 = ay + ah - aw * 0.55; for (var jF = 0; jF < 5; jF++) for (var iF = 0; iF < 5 - jF; iF++) P(fx3 + sd4 * (iF - 1), fy3 - jF, sd4 < 0 ? (iF === 0 ? Lk.h : Lk.l) : (iF === 0 ? Lk.m : Lk.d)); }); mark('lock', FX, ay + ah / 2); }
    else if (L === 'skull') { var sR2 = 7 * k, scy2 = top + 2, Bo = sh5(MAT.bone, 0, 0);
      tube([[FX - sR2 * 1.5, scy2 + sR2 * 1.6, 1.4 * k], [FX + sR2 * 1.5, scy2 - sR2 * 0.4, 1.4 * k]], Bo); tube([[FX + sR2 * 1.5, scy2 + sR2 * 1.6, 1.4 * k], [FX - sR2 * 1.5, scy2 - sR2 * 0.4, 1.4 * k]], Bo);
      [[-1.5, 1.6], [1.5, -0.4], [1.5, 1.6], [-1.5, -0.4]].forEach(function (e2) { ball(FX + e2[0] * sR2 + Math.sign(e2[0]) * 1.2, scy2 + e2[1] * sR2, 1.9 * k, Bo); });
      ball(FX, scy2, sR2, Bo); for (var jj = 0; jj < Math.round(sR2 * 0.7); jj++) for (var ij = -Math.round(sR2 * 0.6); ij <= Math.round(sR2 * 0.6); ij++) P(FX + ij, scy2 + sR2 * 0.6 + jj, ij < -sR2 * 0.3 ? Bo.l : ij > sR2 * 0.3 ? Bo.d : Bo.m);
      var eR = Math.max(1.3, sR2 * 0.3); [-1, 1].forEach(function (sd5) { var ecx = FX + sd5 * sR2 * 0.42, ecy = scy2 + sR2 * 0.1; circ(ecx, ecy, eR, '#0a0606'); circ(ecx, ecy, eR * 0.45, Gm.l); P(ecx, ecy - 0.5, Gm.h); mark('eye', ecx, ecy); });
      P(FX - 0.5, scy2 + sR2 * 0.5, '#0a0606'); P(FX + 0.5, scy2 + sR2 * 0.5, '#0a0606'); for (var tI = -Math.round(sR2 * 0.5); tI <= Math.round(sR2 * 0.5); tI++) P(FX + tI, scy2 + sR2 * 0.6 + Math.round(sR2 * 0.7) - 1, tI % 2 ? '#0a0606' : Bo.h); }
    else if (L === 'beak') { var bw2 = 2 * Math.round(8 * k), bh2 = Math.round(15 * k), byy2 = top - 2, Fl = FIX.flesh, Bk = FIX.beak;
      var lip = []; for (var a9 = 0; a9 <= 24; a9++) { var an9 = a9 / 24 * Math.PI * 2; lip.push([FX + Math.cos(an9) * (bw2 / 2 + 2), byy2 + 1 + Math.sin(an9) * 3.5, 2.2]); } tube(lip, Fl);
      for (var jB = 0; jB < bh2; jB++) { var uB = jB / (bh2 - 1), halfB = Math.max(0.6, (bw2 / 2) * (1 - uB * uB * 0.94)), hook = Math.round(uB * uB * 4), aB = Math.round(FX - halfB - hook), bB = Math.round(FX + halfB - hook) - 1; if (bB < aB) bB = aB;
        for (var xB = aB; xB <= bB; xB++) { var uu2 = (xB - aB) / Math.max(1, bB - aB); P(xB, byy2 + jB, uu2 < 0.2 ? Bk.l : uu2 < 0.65 ? Bk.m : uu2 < 0.9 ? Bk.d : Bk.k); } if (jB > 1 && jB < bh2 * 0.6) P(aB + 1, byy2 + jB, Bk.h); }
      rect(FX - bw2 / 2 + 1, byy2 + Math.round(bh2 * 0.38), bw2 - 2, 1, Bk.k); rect(FX - bw2 / 2 + 2, byy2 + Math.round(bh2 * 0.38) + 1, bw2 - 6, 1, Bk.l); mark('lock', FX, byy2 + 3); }
    else if (L === 'shell') { var swS = 2 * Math.round(9 * k), shS = Math.round(14 * k); shell(FX - swS / 2, top - Math.round(5 * k), swS, shS, D.bandMat === 'gold' ? MAT.gold : FIX.shell); mark('lock', FX, top); }
    else if (L === 'rope knot') { var kr = 5 * k, kcy = top + 1, Rp2 = FIX.rope;
      tube([[FX - 2, kcy + kr, 1.6], [FX - 4, kcy + kr + 8 * k, 1.5], [FX - 3, kcy + kr + 12 * k, 1.4]], Rp2); tube([[FX + 2, kcy + kr, 1.6], [FX + 4, kcy + kr + 7 * k, 1.5], [FX + 5, kcy + kr + 11 * k, 1.4]], Rp2);
      for (var yR = -kr - 1; yR <= kr + 1; yR++) for (var xR = -kr - 1; xR <= kr + 1; xR++) { var dR = Math.hypot(xR + 0.5, yR + 0.5); if (dR > kr) continue; var lR = -(xR + yR) / (kr * 1.6), base = ((xR - yR * (xR > 0 ? 1 : -1)) % 3 + 3) % 3;
        P(FX + xR, kcy + yR, base === 0 ? Rp2.d : lR > 0.25 ? Rp2.h : lR < -0.3 ? Rp2.d : Rp2.m); if (dR > kr - 1 && lR < 0) P(FX + xR, kcy + yR, Rp2.k); } mark('lock', FX, kcy); }

    if (lureAt) { var Lr = Gm; circ(lureAt[0], lureAt[1], 5.2, Lr.d); circ(lureAt[0] - 0.4, lureAt[1] - 0.4, 4.4, Lr.m); circ(lureAt[0] - 0.8, lureAt[1] - 0.8, 3, Lr.l); circ(lureAt[0] - 1, lureAt[1] - 1, 1.6, Lr.h); P(lureAt[0] - 3, lureAt[1] - 3, '#ffffff'); P(lureAt[0] - 2, lureAt[1] - 3, '#ffffff'); mark('lure', lureAt[0], lureAt[1]); }

    /* ================= OUTLINE + METRICS + SCORE ================= */
    var thin = 0, area0 = 0;
    for (var yy7 = 0; yy7 < NH; yy7++) for (var xx7 = 0; xx7 < NW; xx7++) if (has(xx7, yy7)) { area0++; if ((!has(xx7 - 1, yy7) && !has(xx7 + 1, yy7)) || (!has(xx7, yy7 - 1) && !has(xx7, yy7 + 1))) thin++; }
    var o = new Uint8ClampedArray(buf), IK = hx(ink);
    for (var yy8 = 0; yy8 < NH; yy8++) for (var xx8 = 0; xx8 < NW; xx8++) { var i8 = (yy8 * NW + xx8) * 4; if (buf[i8 + 3]) continue; if (has(xx8 - 1, yy8) || has(xx8 + 1, yy8) || has(xx8, yy8 - 1) || has(xx8, yy8 + 1)) { o[i8] = IK[0]; o[i8 + 1] = IK[1]; o[i8 + 2] = IK[2]; o[i8 + 3] = 255; } }
    var x0 = NW, y0 = NH, x1 = 0, y1 = 0, cols = {}, area = 0, lumSum = 0, hiN = 0, pink = 0;
    for (var i9 = 0; i9 < o.length; i9 += 4) { if (!o[i9 + 3]) continue; area++; var px9 = (i9 / 4) % NW, py9 = Math.floor(i9 / 4 / NW); if (px9 < x0) x0 = px9; if (px9 > x1) x1 = px9; if (py9 < y0) y0 = py9; if (py9 > y1) y1 = py9;
      cols[(o[i9] << 16) | (o[i9 + 1] << 8) | o[i9 + 2]] = 1; var lum = 0.2126 * o[i9] + 0.7152 * o[i9 + 1] + 0.0722 * o[i9 + 2]; lumSum += lum; if (lum > 150) hiN++;
      var hs = U.rgb2hsl([o[i9], o[i9 + 1], o[i9 + 2]]); if ((hs[0] > 295 && hs[0] < 350) && hs[1] > 0.4 && hs[2] > 0.45) pink++; }
    var edges = 0, hues = {}; for (var yE2 = 0; yE2 < NH; yE2++) for (var xE2 = 0; xE2 < NW - 1; xE2++) { var iE2 = (yE2 * NW + xE2) * 4; if (!o[iE2 + 3] || !o[iE2 + 7]) continue; if (Math.abs(o[iE2] - o[iE2 + 4]) + Math.abs(o[iE2 + 1] - o[iE2 + 5]) + Math.abs(o[iE2 + 2] - o[iE2 + 6]) > 60) edges++;
      var hsE = U.rgb2hsl([o[iE2], o[iE2 + 1], o[iE2 + 2]]); if (hsE[1] > 0.35 && hsE[2] > 0.2 && hsE[2] < 0.85) hues[Math.floor(hsE[0] / 30)] = (hues[Math.floor(hsE[0] / 30)] || 0) + 1; }
    var busy = edges / Math.max(1, area), satN = 0, famN = 0; for (var hk in hues) satN += hues[hk]; for (hk in hues) if (hues[hk] > satN * 0.08) famN++;
    var cv = document.createElement('canvas'); cv.width = NW; cv.height = NH; var cx = cv.getContext('2d'), id = cx.createImageData(NW, NH); id.data.set(o); cx.putImageData(id, 0, 0);
    /* the STRICT score: silhouette 30, colours 15, contrast 20, parts budget 20, harmony 15 */
    var bbA = (x1 - x0 + 1) * (y1 - y0 + 1), fill = area / bbA, thinS = thin / Math.max(1, area0), nC = Object.keys(cols).length, lumMean = lumSum / Math.max(1, area);
    function cl01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    var sSil = cl01((fill - 0.45) / (0.72 - 0.45)) * 0.75 + cl01(1 - (thinS - 0.03) / 0.07) * 0.25;
    var sCol = nC < 16 ? cl01((nC - 8) / 8) : nC > 60 ? cl01(1 - (nC - 60) / 30) : 1;
    var sCon = cl01((lumMean - 35) / 45) * 0.7 + cl01((hiN / area) / 0.04) * 0.3;
    var sBusy = cl01(1 - (busy - 0.36) / 0.12);                      /* calibrated on sheet 1: the cluttered ones measured 0.45-0.52 */
    var sPar = cl01(1 - Math.max(0, parts - 3) * 0.4);
    var hv = 0; if (!G.okPair(g.mat, g.lidMat)) hv++; if (!G.okPair(g.mat, g.bandMat)) hv++; var pinkS = pink / area, okPink = /coral|ruby/.test(D.mat + D.lidMat);
    if (!okPink && pinkS > 0.06) hv++; if (pinkS > 0.3) hv++; if (famN >= 3) hv++;
    /* taste rules learnt from sheet 1 (each is a strict penalty): a kraken beak belongs on a dark chest; orange sea-stars vanish on gold / coral; shell corners + 2 ornaments = clutter */
    if (D.lock === 'beak' && lumMean > 105) hv++; if (orn['sea-stars'] && /gold|coral/.test(D.mat)) hv++; if (D.corner === 'shells' && D.orn.length >= 2) hv++;
    var sHar = cl01(1 - hv * 0.5);
    var score = Math.round(20 * sSil + 10 * sCol + 15 * sCon + 25 * sBusy + 15 * sPar + 15 * sHar);
    var res = { big: true, NW: NW, NH: NH, FX: FX, FY: FY, cv: cv, key: key, D: D, ink: ink, aura: D.aura, auraHex: auraHex, gem: Gm, cal: D.auraCol === 'CALAMITY', anchors: anchors,
      bbox: { x0: x0, y0: y0, x1: x1, y1: y1 }, body: { top: top, yb: yb, lt: lt, w: w },
      metrics: { busy: +busy.toFixed(3), fam: famN, bus: +sBusy.toFixed(2), score: score, sil: +sSil.toFixed(2), col: +sCol.toFixed(2), con: +sCon.toFixed(2), par: +sPar.toFixed(2), har: +sHar.toFixed(2), parts: parts, fill: +fill.toFixed(2), thin: +thinS.toFixed(3), colours: nC, lumMean: Math.round(lumMean), pink: +pinkS.toFixed(3), area: area, w: x1 - x0 + 1, h: y1 - y0 + 1, lumMax: 0 } };
    CACHE[key] = res; return res;
  }
  window.CHESTBIG = { bake: bake, NW: NW, NH: NH, FX: FX, FY: FY, MAT: MAT };
})();
