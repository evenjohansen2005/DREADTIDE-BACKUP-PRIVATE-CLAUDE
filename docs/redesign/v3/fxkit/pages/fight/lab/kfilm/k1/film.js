/* K1 STORYBOARD+ : THE KRAKEN FILM, round 1 (brief 134). The 16-shot storyboard (chest/animatic.js, 'kraken') as a MOVING film,
   from the first frame to CALAMITY and the weapon's light rising. Opus 5.5, director K1, 2026-12-16.
   ONE WORLD: everything lives on a 640 x 440 art canvas (1 art px = 1 canvas px). The camera blits it to the 1280 x 720 stage at a WHOLE
   zoom k (2 wide, 4 medium/close, 6 close, 8 extreme) and pans by whole art px, so every frame has exactly one pixel size; a zoom step
   happens only at a cut or under the two-tone impact frame. Words are screen text (Jersey 25) over it.
   THE CHEST is ONE swappable function: window.KFILM_CHEST(G, x, by, o) (x, by = bottom-centre in art px; o = { col, lit, lid, lock, dx, t }).
   Drop in the new flat-2D kraken chest by assigning KFILM_CHEST before film.js runs (or KFILM.setChest(fn)); it must draw ~56 x 56 art px.
   window.KFILM = { ready, dur, t(), seek(ms), shots(), setChest(fn), pause(on) }; ?t=<ms> seeks, ?pause=1 holds still (for dumps). */
(function () {
  'use strict';
  var SW = 1280, SH = 720, WW = 640, WH = 440, OY = 80, HZ = 230, RAIL = 279, FEET = 332, CAPX = 150, CHX = 330, CHY = 336;
  var R = Math.round, PI = Math.PI, TAU = PI * 2, ERR = [];
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u) { u = clamp(u, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  function frac(v) { return v - Math.floor(v); }
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var RGB = {};
  function rgb(h) { if (RGB[h]) return RGB[h]; var n = parseInt(h.slice(1), 16); return (RGB[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  function rgba(h, a) { var c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = rgb(h1), b = rgb(h2); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { return ('0' + R(lerp(a[i], b[i], u)).toString(16)).slice(-2); }).join(''); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }

  /* ---------------------------------------------------------------- colours */
  var INK = '#05030A', NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9', TEALL = '#86F2E6', TEALM = '#118E92', TEALD = '#0B4F5E';
  var RUNG = [{ n: 'COMMON', c: '#C8D0DC', d: '#6A7488', l: '#F0F4FA' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E7A34', l: '#C8FFC8' }, { n: 'RARE', c: '#4AA0FF', d: '#1E4E8A', l: '#CDE6FF' },
    { n: 'EPIC', c: '#B060FF', d: '#4A2080', l: '#E8CCFF' }, { n: 'LEGENDARY', c: '#FFD23C', d: '#A86A10', l: '#FFF2A8' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#7A0A28', l: '#FFC0CC' },
    { n: 'CALAMITY', c: TEAL, d: NAVY, l: FOAM }];
  /* odds (docs/atlas/CLIMB.md 3b): the KRAKEN'S step chances 1 1 1 1 .5 .1; a REGULAR chest reaching each rung from COMMON (cumulative) */
  var KODDS = ['', 'CERTAIN', 'CERTAIN', 'CERTAIN', 'CERTAIN', '1 in 2', '1 in 10'];
  var REG = ['', '1 in 2', '1 in 7', '1 in 52', '1 in 943', '1 in 9,911', '1 in 206,500'];

  /* ---------------------------------------------------------------- canvases */
  var STAGE = document.getElementById('stage'), V = STAGE.getContext('2d');
  var A = cv(WW, WH), X = A.getContext('2d'), B = cv(WW, WH), XB = B.getContext('2d'), L = cv(640, 360), XL = L.getContext('2d');
  var IMG = {}, me = null, crew = [];

  /* ---------------------------------------------------------------- pixel primitives (whole art px) */
  function rect(G, x, y, w, h, c) { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(G, x, y, rx, ry, c) { if (rx < 0.5 || ry < 0.5) return; G.fillStyle = c; var n = Math.ceil(ry); for (var dy = -n; dy <= n; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q <= 0) continue; var hw = rx * Math.sqrt(q); if (hw < 0.5) continue; G.fillRect(R(x - hw), R(y + dy), R(x + hw) - R(x - hw), 1); } }
  function disc(G, x, y, r, c) { ell(G, x, y, r, r, c); }
  function ringE(G, x, y, rx, ry, th, c) { if (rx < 1) return; G.fillStyle = c; var n = Math.ceil(ry); for (var dy = -n; dy <= n; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q <= 0) continue; var hw = rx * Math.sqrt(q), irx = rx - th, iry = ry - th * ry / rx, q2 = iry > 0 ? 1 - (dy * dy) / (iry * iry) : 0, iw = q2 > 0 ? irx * Math.sqrt(q2) : 0;
      if (iw < 0.5) { G.fillRect(R(x - hw), R(y + dy), R(x + hw) - R(x - hw), 1); } else { G.fillRect(R(x - hw), R(y + dy), R(x - iw) - R(x - hw), 1); G.fillRect(R(x + iw), R(y + dy), R(x + hw) - R(x + iw), 1); } } }
  function fillPoly(G, pts, c) { G.fillStyle = c; var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) G.fillRect(xa, y, xb - xa, 1); } } }
  function thick(G, pts, w, c, w2) { for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1), wa = lerp(w, w2 === undefined ? w : w2, u0) / 2, wb = lerp(w, w2 === undefined ? w : w2, u1) / 2;
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      fillPoly(G, [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c); if (wa > 1) disc(G, a[0], a[1], wa, c); } }
  /* light: stepped rings (4 bands), added */
  function glowSt(G, x, y, rx, ry, c, a) { if (a <= 0) return; var p = G.globalCompositeOperation; G.globalCompositeOperation = 'lighter'; [[1, 0.1], [0.75, 0.14], [0.52, 0.2], [0.3, 0.32]].forEach(function (s) { ell(G, x, y, rx * s[0], ry * s[0], rgba(c, a * s[1])); }); G.globalCompositeOperation = p; }
  /* rays: 3-tone wedges (dark rim, colour, light core), widening outward */
  function rays3(G, cx, cy, n, r0, r1, rot, cols, wid, a, sd) { if (a <= 0) return; G.save(); G.globalAlpha = clamp(a, 0, 1);
    for (var i = 0; i < n; i++) { var an = rot + (i + hash(i, sd || 1, 2) * 0.5) / n * TAU, w = wid * (0.6 + 0.8 * hash(i, sd || 1, 3)), rr1 = r1 * (0.65 + 0.35 * hash(i, sd || 1, 4));
      [[1, cols[0]], [0.62, cols[1]], [0.26, cols[2]]].forEach(function (L2) { var ww = w * L2[0], w0 = ww * 0.15; fillPoly(G, [[cx + Math.cos(an - w0) * r0, cy + Math.sin(an - w0) * r0 * 0.9], [cx + Math.cos(an - ww) * rr1, cy + Math.sin(an - ww) * rr1 * 0.9], [cx + Math.cos(an + ww) * rr1, cy + Math.sin(an + ww) * rr1 * 0.9], [cx + Math.cos(an + w0) * r0, cy + Math.sin(an + w0) * r0 * 0.9]], L2[1]); }); }
    G.restore(); }
  function blk(G, x, y, s, c) { G.fillStyle = c; G.fillRect(R(x - s / 2), R(y - s / 2), s, s); }
  function tinted(src, col) { var c = cv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function outlined(src, col) { var c = cv(src.width, src.height), g = c.getContext('2d'), t = tinted(src, col); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(t, d[0], d[1]); }); g.drawImage(src, 0, 0); return c; }
  function painter(w, h, fn) { var c = cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var col = fn(x, y); if (!col) continue; var q = rgb(col), o = (y * w + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; } g.putImageData(im, 0, 0); return c; }

  /* ================================================================ THE CHEST (the swappable function) */
  /* the KRAKEN'S CHEST, flat 2D pixel art: black pearl-shell body with growth lines, a scallop dome lid with ribs, two tentacle BANDS (plum, suckers
     that glow in the chest's current rarity colour), a hooked BEAK lock, a coral crown, a pearl. 3 tones + highlight per material, light from the top
     left, 1-px ink outline. Native 80 x 80 per part, origin (40, 70) = bottom centre. Parts: body, lid (+ coral + upper bands + pearl), beak. */
  var SH0 = '#0c0817', SH1 = '#1a1330', SH2 = '#2a2048', SH3 = '#40336c', SHL = '#8070c0';
  var P0 = '#1e0614', P1 = '#3e0e2a', P2 = '#6a1c44', P3 = '#9a3462', P4 = '#c8608a';
  var C1 = '#b8382a', C2 = '#ff6a40', C3 = '#ffb08a', K1 = '#16121e', K2 = '#2c2636', KH = '#9a94b4';
  var CPART = {};
  function bandX(s, dy) { return s * (dy >= -24 ? 16 : 16 - 0.28 * (-24 - dy)); }
  function bandPx(dx, dy, s, glow) { var bx = bandX(s, dy), rx = dx - R(bx); if (rx < -3 || rx > 2) return null; if (rx === -3 || rx === 2) return P0;
    var inner = s > 0 ? -2 : 1; if (rx === inner && ((dy + 200) % 4 === 0 || (dy + 200) % 4 === 1)) return ((dy + 200) % 4 === 0) ? glow : mix(glow, '#ffffff', 0.35);
    if (rx === -2) return P3; if (rx === 1) return P1; return ((dy + 200) % 6 === 2) ? P1 : P2; }
  function chestParts(glow) { if (CPART[glow]) return CPART[glow];
    var body = painter(80, 80, function (x, y) { var dx = x - 40, dy = y - 70;
      for (var s = -1; s <= 1; s += 2) { /* the curled tentacle feet */ var fx = s * 21, fy = -5, dd = Math.hypot(dx - fx, dy - fy); if (dd < 4.6 && dy <= -1 + 0) { if (dd < 1.6) return P0; if (dd < 2.6) return glow; return (dx - fx) * s < 0 && dy < fy ? P3 : P2; } }
      if (dy >= 0 || dy < -24 || Math.abs(dx) > 25) return null; if (dy >= -2 && Math.abs(dx) >= 24) return null;
      if (dy >= -20) { for (var s2 = -1; s2 <= 1; s2 += 2) { var b = bandPx(dx, dy, s2, glow); if (b) return b; } }
      var lines = [-18, -12, -6]; for (var i = 0; i < lines.length; i++) { var ly = lines[i] + Math.floor(dx * dx / 330); if (dy === ly) return SH0; if (dy === ly - 1) return dx < 0 ? SH3 : SH2; }
      if (dx <= -23) return SH2; if (dx >= 23 || dy >= -2) return SH0; if (dy <= -23) return SH2;
      if (dx < -8 && dx > -20 && (dx - dy) % 7 === 0) return SH3; if (hash(dx + 50, dy + 50, 3) > 0.94) return dx < 0 ? SHL : SH2; return SH1; });
    var lid = painter(80, 80, function (x, y) { var dx = x - 40, dy = y - 70;
      /* coral crown */ var cor = [[-10, 9, -1], [-5, 12, 1], [0, 10, 0], [5, 13, -1], [10, 8, 1]]; for (var i = 0; i < cor.length; i++) { var c = cor[i], top = -41 - c[1], cx0 = c[0] + R((dy + 41) * 0.12 * c[2]);
        if (dy >= top && dy <= -38 && (dx === cx0 || dx === cx0 + 1)) return dy <= top + 1 ? C3 : dx === cx0 ? C2 : C1; if (dy === top + 3 && dx === cx0 + 2 * (c[2] || 1)) return C2; if (dy === top + 2 && dx === cx0 + 3 * (c[2] || 1)) return C3; }
      /* the pearl */ var pd = Math.hypot(dx + 0.5, dy + 33.5); if (pd < 3.6) { if (pd < 1.2 && dx < 0) return '#ffffff'; return dx < 1 && dy < -33 ? '#eee8f8' : pd > 2.8 ? '#ff9ac8' : '#c8c0d8'; }
      if (dy > -22 || dy < -43) return null; var ex = dx / 27.5, ey = (dy + 23) / 19; var inDome = ex * ex + ey * ey <= 1;
      var lip = dy >= -25 && dy <= -22 && Math.abs(dx) <= 27 && (dy < -23 || ((dx + 30) % 6 !== 0 && (dx + 30) % 6 !== 5)); if (!inDome && !lip) return null;
      for (var s = -1; s <= 1; s += 2) { var b = bandPx(dx, dy, s, glow); if (b) return b; }
      if (lip) return dy >= -23 ? SH0 : (dx < 0 ? SH3 : SH2);
      var an = Math.atan2(dx, -(dy + 21)), rib = (an + PI / 2) / (PI / 9), fr = frac(rib), ri = Math.floor(rib);
      if (fr < 0.14) return SH0; if (fr < 0.3) return ri < 5 ? SHL : SH3; if (ey < -0.75) return ri < 4 ? SH3 : SH2; return ri % 2 ? SH2 : SH1; });
    var beak = painter(80, 80, function (x, y) { var dx = x - 40, dy = y - 70;
      if (dy >= -12 && dy <= -10 && dx >= -1 && dx <= 0) return glow;   // the keyhole (the lock's light)
      if (dy >= -21 && dy <= -17 && dx >= 1 && dx <= 4) return dx === 4 || dy === -17 ? P1 : P2;   // the lower mandible
      if (dy < -31 || dy > -15) return null; var cxb = dy <= -25 ? 0 : -(dy + 25) * 0.18, hw = dy <= -25 ? 5 : Math.max(0.6, 5 - (dy + 25) * 0.55); if (dy >= -16) { if (dx === -2 || dx === -1) return dy === -15 ? K1 : K2; return null; }
      var rx = dx - cxb; if (rx < -hw - 0.5 || rx > hw + 0.5) return null; if (rx > hw - 0.9) return glow; if (rx < -hw + 0.9) return K2; if (dx === -3 && dy >= -30 && dy <= -27) return KH; if (dy === -31) return K2; return K1; });
    return (CPART[glow] = { body: outlined(body, INK), lid: outlined(lid, INK), beak: outlined(beak, INK) }); }
  /* o: col (the rarity light colour), lit 0..1 (the seam light), lid (px the lid rides up), lock 0..1 (the keyhole glow), dx (shake), flash (white outline 0..1) */
  var TC = cv(110, 140), TCX = TC.getContext('2d'), TT = cv(110, 140), TTX = TT.getContext('2d');
  function krakenChest(G, x, by, o) { o = o || {}; if ((!o.wash && !o.rim) || (o.lid || 0) > 40) return chestRaw(G, x, by, o);
    TCX.globalCompositeOperation = 'source-over'; TCX.clearRect(0, 0, 110, 140); chestRaw(TCX, 55, 120, o);
    if (o.wash > 0) { TCX.globalCompositeOperation = 'source-atop'; TCX.fillStyle = rgba(o.col || TEAL, o.wash); TCX.fillRect(0, 0, 110, 140); TCX.globalCompositeOperation = 'source-over'; }
    var gx = R(x) - 55, gy = R(by) - 120;
    if (o.rim) { TTX.globalCompositeOperation = 'source-over'; TTX.clearRect(0, 0, 110, 140); TTX.drawImage(TC, 0, 0); TTX.globalCompositeOperation = 'source-in'; TTX.fillStyle = o.rim; TTX.fillRect(0, 0, 110, 140);
      var n = o.rimW || 1; G.save(); G.globalAlpha = o.rimA === undefined ? 1 : o.rimA; for (var dy = -n; dy <= n; dy++) for (var dx = -n; dx <= n; dx++) if (Math.abs(dx) + Math.abs(dy) === n || (n > 1 && Math.abs(dx) + Math.abs(dy) === n - 1)) G.drawImage(TT, gx + dx, gy + dy); G.restore(); }
    G.drawImage(TC, gx, gy); }
  function chestRaw(G, x, by, o) { var col = o.col || TEAL, P = chestParts(o.band || col), x0 = R(x - 40 + (o.dx || 0)), y0 = R(by - 70), lid = R(o.lid || 0);
    if (o.flash) { var t = tinted(P.body, '#ffffff'), tl = tinted(P.lid, '#ffffff'); G.save(); G.globalAlpha = o.flash; [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]].forEach(function (d) { G.drawImage(t, x0 + d[0], y0 + d[1]); G.drawImage(tl, x0 + d[0], y0 + d[1] - lid); }); G.restore(); }
    G.drawImage(P.body, x0, y0);
    var lit = o.lit || 0; if (lit > 0 || lid > 0) { G.save(); G.globalAlpha = clamp(0.35 + lit * 0.65, 0, 1); var lg = Math.min(lid, 6); rect(G, x0 + 16, y0 + 45 - lg, 48, 2 + lg, col); if (lg > 1) rect(G, x0 + 22, y0 + 46 - lg, 36, lg, o.core || mix(col, '#ffffff', 0.6)); G.restore(); }
    G.drawImage(P.lid, x0, y0 - lid); G.drawImage(P.beak, x0, y0 - lid);
    if (o.lock) { glowSt(G, x0 + 40, y0 + 59, 7, 7, col, o.lock); } }
  var CHEST = window.KFILM_CHEST || krakenChest;

  /* ================================================================ THE WORLD */
  var SKYN = ['#020309', '#04060F', '#060918', '#080D20', '#0B1026', '#0E1430', '#121A3A'];
  function sky(G, red, t) { for (var k = 0; k < SKYN.length; k++) { var y0 = R(HZ * k / SKYN.length), y1 = R(HZ * (k + 1) / SKYN.length); rect(G, 0, y0, WW, y1 - y0, red ? mix(SKYN[k], '#3a0614', red * (0.3 + k * 0.08)) : SKYN[k]); }
    for (var i = 0; i < 70; i++) { var sx = hash(i, 3, 9) * WW, sy = hash(i, 4, 9) * (HZ - 20), tw = Math.sin(t / (400 + hash(i, 5, 9) * 900) + i) > 0.6; if (sy > 2) rect(G, sx, sy, 1, 1, tw ? '#C8D4F0' : (i % 5 ? '#3A4670' : '#8A9AC8')); } }
  function moon(G, x, y, r, red) { var col = red ? [mix('#3A5878', '#5A0A1E', red), mix('#9CC0CC', '#C8204A', red), mix('#D4ECEC', '#FF5A7A', red), mix('#F4FFFC', '#FFC0CC', red)] : ['#3A5878', '#9CC0CC', '#D4ECEC', '#F4FFFC'];
    glowSt(G, x, y, r * 3, r * 3, col[2], 0.5); disc(G, x, y, r + 1, INK); disc(G, x, y, r, col[1]); disc(G, x - r * 0.12, y - r * 0.12, r * 0.86, col[2]); disc(G, x - r * 0.3, y - r * 0.3, r * 0.35, col[3]);
    [[0.3, 0.2, 0.18], [-0.25, 0.35, 0.12], [0.1, -0.4, 0.1], [0.45, -0.15, 0.08]].forEach(function (k) { disc(G, x + k[0] * r, y + k[1] * r, k[2] * r, col[1]); }); }
  /* the sea: navy, glints drift with the wind; the moon's road shimmers with the wind (still when the wind dies); swell lifts the surface */
  function sea(G, t, wind, red, mx, swell) { var top = HZ - (swell || 0); rect(G, 0, top, WW, WH - top, red ? mix(NAVY, '#2a0612', red * 0.7) : NAVY); rect(G, 0, top, WW, 1, red ? mix('#22386A', '#7A0A28', red) : '#22386A');
    for (var i = 0; i < 46; i++) { var gy = top + 3 + Math.pow(hash(i, 8, 2), 1.4) * (RAIL - top), w = 3 + R(hash(i, 9, 2) * 9 * (gy - top) / 30), gx = frac(hash(i, 7, 2) + t * 0.00002 * wind * (1 + i % 3)) * (WW + 40) - 20;
      rect(G, gx, gy, Math.min(w, 18), 1, red ? (i % 4 ? '#5a1030' : '#8a1a40') : (i % 4 ? '#1A2A55' : '#22386A')); }
    var mc = red ? ['#5a1030', '#C8204A'] : ['#22386A', '#5A7898']; for (var k = 0; k < 9; k++) { var yy = top + 2 + k * 5 + (k > 4 ? 2 : 0), ww = 4 + R(6 * hash(k, 41, 1)) + (k % 3 === 0 ? 4 : 0), sh = R(Math.sin(t / 160 + k * 1.7) * 3 * wind + (hash(k, 42, 1) - 0.5) * 6); if (yy > RAIL) break; rect(G, mx - ww / 2 + sh, yy, ww, 1, k % 2 ? mc[0] : mc[1]); } }
  function deckL(G, dark, dy) { var k = 'd' + dark; if (!IMG[k]) { var c = cv(640, 360), g = c.getContext('2d'); g.drawImage(IMG.us, 0, 0); g.drawImage(IMG.deck, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(NAVY, dark); g.fillRect(0, 0, 640, 360); IMG[k] = c; } G.drawImage(IMG[k], 0, OY + (dy || 0)); }
  function pennant(G, t, wind, dy) { var mx = 60, my = 116 + (dy || 0); rect(G, mx - 1, my - 2, 2, 12, '#2a1a10');
    for (var i = 0; i < 16; i++) { var u = i / 15, lim = 1 - wind; var px = mx + 1 + i * (1 - lim) + 0, py = my + R(Math.sin(t / 90 - i * 0.6) * 1.6 * u * wind) + R(i * lim * 0.9); var px2 = mx + 1 + R(lerp(i, 1 + i * 0.12, lim)); var h = R(lerp(5, 2, u)); rect(G, px2, py + (lim > 0.5 ? 0 : 0), 1, h, i < 8 ? '#C8203A' : '#E8E0C8'); } }
  function capt(G, x, anim, tick, dy, flip) { try { PEOPLE.draw(G, me, x, FEET + (dy || 0), { size: 'stage', anim: anim || 'idle', tick: tick || 0, noWeapon: true, flip: flip }); } catch (e) { } }
  function mate(G, i, x, anim, tick, dy, flip) { try { PEOPLE.draw(G, crew[i], x, FEET + (dy || 0), { size: 'stage', anim: anim || 'idle', tick: tick || 0, flip: flip }); } catch (e) { } }
  function tickOf(anim, ms) { var n = Math.max(1, PEOPLE.len(me, anim)); return anim === 'idle' ? Math.floor(ms / 100) : Math.min(n - 1, Math.floor(ms / 100)); }

  /* the kraken's eye in the black water, and its arms */
  function seaEye(G, cx, cy, rx, open, col, look) { col = col || TEAL; var ry = rx * 0.4 * open; glowSt(G, cx, cy, rx * 2.4, rx * 1.0, col, 0.35 + open * 0.4);
    ell(G, cx, cy, rx + 3, Math.max(1, ry + 2), '#04060F'); if (ry < 1) { rect(G, cx - rx * 0.8, cy, rx * 1.6, 1, col); return; }
    ell(G, cx, cy, rx, ry, TEALD); ell(G, cx + (look || 0), cy, rx * 0.62, Math.min(ry, rx * 0.56), col); ell(G, cx + (look || 0), cy, rx * 0.4, Math.min(ry * 0.8, rx * 0.36), TEALL);
    ell(G, cx + (look || 0), cy, Math.max(1, rx * 0.08), Math.min(ry * 0.92, rx * 0.4), '#04060F'); rect(G, cx - rx * 0.3, cy - ry * 0.5, 2, 2, FOAM); }
  var FL = ['#1e0614', '#3e0e2a', '#6a1c44', '#9a3462', '#c8608a'];
  function arm(G, pts, w0, w1, sk, t, wave) { thick(G, pts, w0 + 2, INK, w1 + 2); thick(G, pts, w0, FL[1], w1); thick(G, pts.map(function (p) { return [p[0] - 1, p[1] - 1]; }), w0 * 0.55, FL[2], w1 * 0.5);
    thick(G, pts.map(function (p) { return [p[0] - 2, p[1] - 2]; }), w0 * 0.18, FL[3], w1 * 0.15);
    for (var i = 1; i < pts.length - 1; i += 1) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (pts.length - 1), w = lerp(w0, w1, u), nx = -dy / l, ny = dx / l;
      var sx = a[0] + nx * w * 0.3, sy = a[1] + ny * w * 0.3, r = Math.max(1, w * 0.15), on = wave === undefined ? 1 : clamp(1 - Math.abs(u - wave) * 4, 0.25, 1);
      disc(G, sx, sy, r + 1, FL[0]); disc(G, sx, sy, r, on > 0.6 ? (sk || TEAL) : mix('#3a2040', sk || TEAL, on)); if (on > 0.8 && r >= 2) rect(G, sx - 1, sy - 1, 1, 1, FOAM); } }
  function bez(p0, p1, p2, p3, n) { var o = []; for (var i = 0; i <= n; i++) { var u = i / n, v = 1 - u; o.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); } return o; }

  /* ---------------- the maelstrom + the water column, pre-baked (no per-frame pixel work) */
  var MAEL = [], MAELO = [0.3, 0.55, 0.8, 1], NPH = 12, MW = 680, MH = 180, COL = [];
  function maelBake(open, rot) { var rx = 330, ry = 74, cx = MW / 2, cy = MH / 2, g = 0.42 * open;
    return painter(MW, MH, function (x, y) { var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = Math.sqrt(nx * nx + ny * ny); if (r > 1.05) return null;
      var th = Math.atan2(ny, nx), s = frac(3 * th / TAU - 2.4 * Math.log(Math.max(r, 0.03)) + rot), arm2 = 0.16 + 0.12 * open;
      if (r > 1) return (s < arm2 * 0.8 && open > 0.4) ? '#22386A' : null;
      if (r < g * 0.16) return FOAM; if (r < g * 0.3) return TEALL; if (r < g * 0.5) return s < 0.5 ? TEAL : TEALL; if (r < g * 0.75) return s < arm2 * 1.6 ? TEAL : TEALM; if (r < g) return s < arm2 * 1.4 ? TEALM : TEALD;
      var deep = r < 0.55 ? (open > 0.5 ? TEALD : '#1A2A55') : r < 0.8 ? '#1A2A55' : '#111A3C';
      if (s < arm2) return open > 0.55 ? (r > 0.78 ? FOAM : r > 0.45 ? TEALL : TEAL) : (open > 0.25 ? '#22386A' : '#1A2A55'); if (s < arm2 + 0.07) return open > 0.55 ? TEAL : '#22386A'; return deep; }); }
  function colBake(rot) { var W0 = 26, W1 = 16, H = 230; return painter(70, H, function (x, y) { var u = y / H, w = lerp(W1, W0, u * u), c0 = 35 + Math.sin(y / 15 + rot * TAU) * 3 * u, dx = x + 0.5 - c0; if (Math.abs(dx) > w) return null;
      if (Math.abs(dx) > w - 2) return TEALD; var s = frac(dx / w * 0.55 + y / 13 + rot); return s < 0.14 ? TEALL : s < 0.38 ? TEAL : s < 0.75 ? TEALM : TEALD; }); }
  function bakeSea() { MAELO.forEach(function (o) { var row = []; for (var p = 0; p < NPH; p++) row.push(maelBake(o, p / NPH)); MAEL.push(row); }); for (var p = 0; p < NPH; p++) COL.push(colBake(p / NPH)); }
  function maelDraw(G, cx, cy, open, t, w) { var i = 0; while (i < MAELO.length - 1 && MAELO[i + 1] <= open) i++; var ph = Math.floor(t / 70) % NPH, s = w || 1;
    var c = MAEL[i][(NPH - ph) % NPH], ww = R(MW * s), hh = R(MH * s); G.drawImage(c, R(cx - ww / 2), R(cy - hh / 2), ww, hh); }
  /* the shear that heels the whole world (whole-px columns) */
  function heel(tilt) { if (Math.abs(tilt) < 0.002) return; XB.clearRect(0, 0, WW, WH); XB.drawImage(A, 0, 0); X.fillStyle = '#020309'; X.fillRect(0, 0, WW, WH); for (var x = 0; x < WW; x++) { var dy = R((x - 320) * tilt); X.drawImage(B, x, 0, 1, WH, x, dy, 1, WH); } }

  /* ---------------- the camera: crop the world at whole zoom k centred on (cx, cy) in art px */
  var CAM = { k: 2, sx: 0, sy: 0 };
  function cam(k, cx, cy) { var w = SW / k, h = SH / k, sx = clamp(R(cx - w / 2), 0, WW - w), sy = clamp(R(cy - h / 2), 0, WH - h);
    V.imageSmoothingEnabled = false; V.drawImage(A, sx, sy, w, h, 0, 0, SW, SH); CAM = { k: k, sx: sx, sy: sy }; return CAM; }
  function at(ax, ay) { return [(ax - CAM.sx) * CAM.k, (ay - CAM.sy) * CAM.k]; }

  /* ---------------- screen words */
  function word(s, x, y, size, fill, o) { o = o || {}; if (o.alpha !== undefined && o.alpha <= 0) return; V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = o.align || 'center'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round';
    if (o.alpha !== undefined) V.globalAlpha = clamp(o.alpha, 0, 1); if (o.sc && o.sc !== 1) { V.translate(x, y); V.scale(o.sc, o.sc); x = 0; y = 0; }
    V.strokeStyle = o.ink || INK; V.lineWidth = o.edge ? Math.max(14, size / 6) : (o.lw || Math.max(7, size / 8)); V.strokeText(s, x, y + (o.drop || Math.max(4, R(size / 16)))); V.strokeText(s, x, y);
    if (o.edge) { V.strokeStyle = o.edge; V.lineWidth = Math.max(6, size / 14); V.strokeText(s, x, y); }
    V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }
  /* a word that punches in: big -> settle with an overshoot, after its colour (never inside the flash) */
  function punch(s, x, y, size, fill, lt, o) { if (lt < 0) return; o = o || {}; var u = seg(lt, 0, 160); var sc = lt < 160 ? lerp(1.6, 1, back(u)) : 1; o.sc = sc; o.alpha = (o.alpha === undefined ? 1 : o.alpha) * clamp(lt / 60, 0, 1); word(s, x, y, size, fill, o); }
  function letterbox(h) { if (h <= 0) return; V.fillStyle = '#000'; V.fillRect(0, 0, SW, R(h)); V.fillRect(0, SH - R(h), SW, R(h)); }
  function dimAll(a, col) { if (a <= 0) return; V.fillStyle = rgba(col || '#000000', a); V.fillRect(0, 0, SW, SH); }
  /* the rung gems up the right edge: lit ones in their colour, the current one big */
  function gems(cur, o) { o = o || {}; var x = 1212, y0 = 600, st = 64; for (var t = 0; t < 7; t++) { var y = y0 - t * st, L2 = RUNG[t], r = t === cur ? 22 : 13;
      V.fillStyle = INK; V.beginPath(); V.moveTo(x, y - r - 5); V.lineTo(x + r * 0.8 + 5, y); V.lineTo(x, y + r + 5); V.lineTo(x - r * 0.8 - 5, y); V.fill();
      V.fillStyle = t <= cur ? L2.c : (t === cur + 1 && o.next ? (Math.floor(o.next / 120) % 2 ? '#2a2440' : L2.d) : '#18142a'); V.beginPath(); V.moveTo(x, y - r); V.lineTo(x + r * 0.8, y); V.lineTo(x, y + r); V.lineTo(x - r * 0.8, y); V.fill();
      if (t <= cur) { V.fillStyle = t === 6 ? FOAM : 'rgba(255,255,255,0.75)'; V.fillRect(x - R(r * 0.4), y - R(r * 0.6), 4, 4); } } }
  function oddsLine(rk, y, a, lt) { if (a <= 0) return; var cert = rk <= 4; word('NEXT: ' + RUNG[rk].n, 640, y, 44, RUNG[rk].c, { alpha: a, lw: 8 });
    word(KODDS[rk], 640, y + 46, cert ? 40 : 52, cert ? FOAM : RUNG[rk].c, { alpha: a, lw: 8, sc: cert ? 1 : 1 + 0.04 * Math.sin((lt || 0) / 90) }); }
  function regLine(rk, y, a) { if (a <= 0) return; V.fillStyle = rgba('#05030A', 0.6 * a); V.fillRect(330, y - 30, 620, 40); word('a REGULAR chest gets here 1 time in ' + REG[rk].replace('1 in ', ''), 640, y, 28, '#8A94A8', { alpha: a, lw: 6, drop: 3 }); }

  /* ================================================================ THE SHOTS */
  var SHOTS = [], DUR = 0;
  function shot(len, name, serves, fn) { SHOTS.push({ t0: DUR, t1: DUR + len, name: name, serves: serves, fn: fn }); DUR += len; }

  /* 1-2  ESTABLISHING + THE TELL (one wide shot, the camera tilts down from the moon to the deck) */
  shot(4200, '1-2 ESTABLISHING + THE TELL (wide, tilt down; the eye opens)', 'STILLNESS, then THE TELL: one teal eye', function (t) {
    var wind = 1 - eio(seg(t, 200, 1600)); sky(X, 0, t); moon(X, 470, 112, 20); sea(X, t, wind, 0, 470, 0);
    /* bubbles, then suckers lighting under the surface one by one, then the eye */
    for (var i = 0; i < 10; i++) { var bt = t - 2100 - i * 90; if (bt > 0 && bt < 700) { var bx = 420 + (hash(i, 1, 1) - 0.5) * 70, by = RAIL - 4 - bt / 40; if (by > HZ + 2) rect(X, bx, by, 2, 2, i % 2 ? TEALL : '#4a6a9a'); } }
    for (var j = 0; j < 9; j++) { var on = seg(t, 2500 + j * 80, 2620 + j * 80); if (on <= 0) continue; var u = j / 8, sx = 300 + u * 270, sy = HZ + 34 - Math.sin(u * PI) * 12; glowSt(X, sx, sy, 7, 4, TEAL, on * 0.7); disc(X, sx, sy, 2, mix(TEALD, TEAL, on)); }
    for (var rp = 0; rp < 5; rp++) { var ra = t - 2150 - rp * 420; if (ra > 0 && ra < 1100) { var ru = ra / 1100; ringE(X, 436, 254, 10 + ru * 110, 3 + ru * 16, 1, rgba(rp % 2 ? TEAL : '#4a6a9a', (1 - ru) * 0.9)); } }
    var op = eio(seg(t, 3050, 3700)); if (t > 2900) seaEye(X, 436, 252, 34, op, TEAL, R(Math.sin(t / 700) * 2));
    deckL(X, 0.5); pennant(X, t, wind); var stag = t > 3350; capt(X, CAPX - R(6 * eo(seg(t, 3350, 3700))), stag ? 'stagger' : 'idle', stag ? tickOf('stagger', t - 3350) : tickOf('idle', t));
    cam(2, 320, lerp(180, 260, 0.8 * seg(t, 0, 4200) + 0.2 * eio(seg(t, 0, 4200)))); letterbox(lerp(0, 40, eo(seg(t, 0, 700))));
  });

  /* 3  THE STAKES: the six chests; every chest starts at COMMON; a regular one struggles, the kraken's blasts to LEGENDARY */
  var LADX = [62, 165, 268, 371, 474, 577], LTYPE = ['regular', 'gold', 'diamond', 'ruby', 'deepsea', 'kraken'], LNAME = ['REGULAR', 'GOLD', 'DIAMOND', 'RUBY', 'DEEP-SEA', "KRAKEN'S"], LCERT = [0, 0, 1, 2, 3, 4];
  var LCOL = ['#C8D0DC', '#FFD23C', '#8CC2F8', '#FF2E63', '#86F2E0', TEAL], LFY = 300;
  function lchest(i, x, fy, t, dx) { if (i === 5) { CHEST(XL, x + (dx || 0), fy, { col: TEAL, t: t }); return; } try { CHESTS.draw(XL, LTYPE[i], CHESTS.pick[LTYPE[i]], x + (dx || 0), fy, 36 / 220, t, 'closed'); } catch (e) { ERR.push('ladder ' + e.message); } }
  shot(3400, '3 THE STAKES (insert): six chests, every one starts at COMMON', 'see how much better the chest is than a regular one', function (t) {
    var G = XL; G.setTransform(1, 0, 0, 1, 0, 0); rect(G, 0, 0, 640, 360, '#05060F'); for (var k = 0; k < 6; k++) rect(G, 0, 230 + k * 14, 640, 14, ['#070914', '#080b18', '#0a0d1c', '#0b0f20', '#0c1124', '#0d1228'][k]);
    var dol = R(lerp(14, -14, seg(t, 0, 3400))); G.setTransform(1, 0, 0, 1, dol, 0);
    for (var mo = 0; mo < 70; mo++) { var mx = hash(mo, 61, 1) * 660 - 10, my = 340 - frac(t / (2600 + hash(mo, 61, 2) * 2000) + hash(mo, 61, 3)) * 330, near5 = Math.abs(mx - LADX[5]) < 70 && t > 2050; rect(G, mx, my, near5 ? 2 : 1, near5 ? 2 : 1, near5 ? (mo % 2 ? TEAL : FOAM) : (mo % 3 ? '#1a2440' : '#2a3a60')); }
    var kOn = seg(t, 2050, 2350); glowSt(G, LADX[5], 220, 160 * (0.6 + kOn * 0.6), 150, TEAL, 0.25 + kOn * 0.5);
    var cur = t < 1150 ? 0 : t < 2050 ? 1 + Math.min(3, Math.floor((t - 1150) / 225)) : 5;
    for (var i = 0; i < 6; i++) { var x = LADX[i], lit = i === cur, done = i < cur, dx = 0, hop = 0;
      if (i === 0 && t > 300 && t < 1000) { dx = (Math.floor(t / 70) % 2 ? 2 : -2) * (t < 900 ? 1 : 0); hop = t > 600 && t < 820 && Math.floor(t / 110) % 2 ? -2 : 0; }
      if (i === 5) hop = -R(6 * Math.sin(PI * seg(t, 2050, 2250))) - (t > 2400 ? R(1 + Math.sin(t / 220)) : 0);
      if (lit) glowSt(G, x, LFY - 30, 46, 40, LCOL[i], 0.8);
      /* the climb column above it: pips UNCOMMON..CALAMITY, certain ones filled */
      for (var j = 1; j <= 6; j++) { var py = 226 - (j - 1) * 24, fillT = i === 5 ? 2120 + (j - 1) * 90 : 1150 + (i - 1) * 225 + (j - 1) * 55, certain = j <= LCERT[i], filled = certain && (i < cur || (i === cur && t > fillT)) || (i < cur && certain);
        rect(G, x - 21, py - 7, 42, 14, INK); rect(G, x - 20, py - 6, 40, 12, filled ? RUNG[j].d : '#100d1c');
        if (filled) { rect(G, x - 20, py - 6, 40, 9, RUNG[j].c); rect(G, x - 20, py - 6, 40, 2, RUNG[j].l); if (i === cur && t - fillT < 120) glowSt(G, x, py, 30, 14, RUNG[j].c, 1 - (t - fillT) / 120); }
        else if ((i === 0 && j === 1) || (i === 5 && j >= 5)) { var pul = i === 5 ? 0.5 + 0.5 * Math.sin(t / 110 + j) : 0; rect(G, x - 20, py - 6, 40, 1, RUNG[j].c); rect(G, x - 20, py + 5, 40, 1, RUNG[j].c); rect(G, x - 20, py - 6, 1, 12, RUNG[j].c); rect(G, x + 19, py - 6, 1, 12, RUNG[j].c); if (i === 5 && t > 2500) glowSt(G, x, py, 26, 10, RUNG[j].c, 0.25 + pul * 0.3); } }
      /* the regular chest's try: its UNCOMMON pip charges green and gives out */
      if (i === 0 && t > 300 && t < 1000) { var ch = seg(t, 300, 820), fl = t < 820 ? ch : 1 - seg(t, 820, 1000); rect(G, x - 20, 220 - 6 + 1, R(40 * ch * (t < 820 ? 1 : fl)), 10, mix('#1E7A34', '#5CE06A', fl * (Math.floor(t / 60) % 2 ? 1 : 0.5))); }
      if (i === 0 && t > 820 && t < 1300) { var pu = seg(t, 820, 1300); for (var q = 0; q < 8; q++) { var an = -PI / 2 + (hash(q, 4, 4) - 0.5) * 2.4, d = 4 + pu * 18; blk(G, x + Math.cos(an) * d, LFY - 40 + Math.sin(an) * d * 0.7 - pu * 6, 2, pu < 0.6 ? '#8A94A8' : '#4A5468'); } }
      lchest(i, x, LFY + hop, t, dx);
      if (!lit && !done && i !== 5) { G.save(); G.globalAlpha = 0.5; rect(G, x - 34, LFY - 66, 68, 68, '#05060F'); G.restore(); } }
    G.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.drawImage(L, 0, 0, 640, 360, 0, 0, SW, SH); V.save(); V.translate(dol * 2, 0);
    for (var n = 0; n < 6; n++) { var on2 = n === cur; word(LNAME[n], LADX[n] * 2, 660, on2 ? 34 : 26, on2 || n < cur ? LCOL[n] : '#4a4466', { lw: 6, drop: 3 }); }
    word('1 in 2', LADX[0] * 2, 226 * 2 - 6 - 48 + 8, 22, '#5CE06A', { lw: 5, drop: 2, alpha: t < 1150 ? 1 : 0.6 }); if (t > 820 && t < 1500) word('COMMON. it did not climb', LADX[0] * 2 + 60, 120, 30, '#C8D0DC', { lw: 6, alpha: seg(t, 820, 900) * (1 - seg(t, 1350, 1500)) });
    if (t > 2500) { word('1 in 2', LADX[5] * 2 - 104, (226 - 4 * 24) * 2 + 10, 24, RUNG[5].c, { lw: 5, align: 'right' }); word('1 in 10', LADX[5] * 2 - 104, (226 - 5 * 24) * 2 + 10, 24, TEAL, { lw: 5, align: 'right' }); }
    if (t > 2250) { punch('CERTAIN TO LEGENDARY', 980, 150, 38, FOAM, t - 2250, { align: 'center' }); }
    V.restore(); word('EVERY CHEST STARTS AT COMMON', 640, 74, 42, '#F4ECD8', { lw: 8, alpha: seg(t, 100, 300) });
    dimAll(1 - seg(t, 0, 250)); letterbox(40);
  });

  /* 4  THE GIFT: an arm rises out of the sea with the chest in its curl, holds it up to the moon, lowers it to the deck */
  function giftChest(t) { /* returns the chest bottom-centre (art px) along the gift path */
    if (t < 300) return [548, 290]; if (t < 1400) { var u = eo(seg(t, 300, 1400)); return [lerp(548, 462, u), lerp(290, 150, u)]; }
    if (t < 2000) return [462 + R(Math.sin((t - 1400) / 300) * 1), 150 + R(Math.sin((t - 1400) / 260) * 2)];
    var v = eio(seg(t, 2000, 3400)); return [lerp(462, CHX + 8, v), lerp(150, CHY - 40, v) - Math.sin(PI * v) * 14]; }
  function giftArm(G, cx, by, rootX, rootY, t, layer, wave) {
    var tip = [cx + 8, by + 3], c1 = [rootX + 6, rootY - 60], c2 = [cx + 60, Math.min(by, rootY) - 20], body = bez([rootX, rootY], c1, c2, tip, 14);
    var curl = [tip, [cx - 4, by + 4], [cx - 20, by + 1], [cx - 27, by - 8], [cx - 24, by - 16]];
    if (layer === 0) { arm(G, body, 22, 11, TEAL, t, wave); arm(G, curl.slice(0, 3), 11, 8, TEAL, t, wave); } else arm(G, curl.slice(2), 8, 4, TEAL, t, wave); }
  function pourWater(G, x0, x1, ytop, ybot, t, n, sd) { for (var i = 0; i < n; i++) { var x = lerp(x0, x1, hash(i, sd, 1)), ph = frac(t / (500 + hash(i, sd, 2) * 300) + hash(i, sd, 3)), y = ytop + ph * (ybot - ytop); if (y > ybot) continue; rect(G, x, y, 1, 3 + R(hash(i, sd, 4) * 4), i % 3 ? TEALL : FOAM); } }
  function armClip(G, fn) { G.save(); G.beginPath(); G.rect(0, 0, WW, RAIL - 1); G.rect(230, RAIL - 1, 230, WH); G.clip(); fn(); G.restore(); }
  shot(3400, '4 THE GIFT (wide, the camera tilts up with the arm and down again)', 'the kraken must feel like a GIFT; the reward is the character', function (t) {
    sky(X, 0, t); moon(X, 470, 112, 20); sea(X, t, 0, 0, 470, 0);
    seaEye(X, 400, 254, 30, lerp(0.85, 0.55, seg(t, 1400, 2200)), TEAL, R(lerp(4, -4, seg(t, 300, 3400))));
    var p = giftChest(t), wave = frac(t / 900), rise = seg(t, 0, 500); deckL(X, 0.5); pennant(X, t, 0);
    var cp = 'idle', ct = tickOf('idle', t); if (t > 900 && t < 2600) { cp = 'hit'; ct = 3; } else if (t >= 2600) { cp = 'crouch'; ct = tickOf('crouch', t - 2600); } capt(X, CAPX - 6, cp, ct);
    armClip(X, function () { giftArm(X, p[0], p[1], 556, RAIL - 4 + R(30 * (1 - eo(rise))), t, 0, wave); });
    /* the foam where the arm leaves the water */ for (var f = 0; f < 12; f++) { var fx = 540 + (f - 6) * 4 + R(Math.sin(t / 90 + f) * 1.5); rect(X, fx, RAIL - 4 - (f % 3), 3, 2, f % 2 ? FOAM : TEALL); }
    CHEST(X, R(p[0]), R(p[1]), { col: TEAL, t: t }); armClip(X, function () { giftArm(X, p[0], p[1], 556, RAIL - 4, t, 1, wave); });
    pourWater(X, p[0] - 24, p[0] + 24, p[1] + 2, Math.min(RAIL + 40, p[1] + 90), t, 18, 3); if (t > 300 && t < 1600) pourWater(X, 530, 580, 180, RAIL - 2, t, 14, 5);
    if (t > 1300 && t < 2300) { var mb = seg(t, 1300, 1500) * (1 - seg(t, 2000, 2300)); glowSt(X, 466, 128, 60, 50, '#D4ECEC', mb * 0.5); }
    var cy = t < 1400 ? lerp(260, 200, eio(seg(t, 0, 1400))) : lerp(200, 260, eio(seg(t, 2000, 3200))); cam(2, 320, cy); letterbox(40);
  });

  /* 5  CLOSE-UP: set down gently on the deck; the water runs off; the arm lets go and slides away */
  shot(1900, '5 CLOSE-UP: the arm sets it down gently', 'a landing held; the subject fills the frame', function (t) {
    sky(X, 0, t); moon(X, 470, 112, 20); sea(X, t, 0, 0, 470, 0); var dip = t > 700 && t < 820 ? 1 : 0; deckL(X, 0.5, dip);
    var u = eo(seg(t, 0, 760)), by = R(lerp(CHY - 40, CHY, u)), cx = CHX + R(lerp(8, 0, u)), rel = eio(seg(t, 950, 1500));
    /* the water ring spreading on the deck */ if (t > 720) { var w = seg(t, 720, 1600); for (var q = 0; q < 40; q++) { var an = q / 40 * TAU, rr = 30 + w * 70; if (Math.sin(an) < -0.2) continue; rect(X, cx + Math.cos(an) * rr, CHY + 2 + Math.sin(an) * rr * 0.18, 2, 1, q % 3 ? rgba(TEALL, 1 - w) : rgba(FOAM, 1 - w)); } }
    glowSt(X, cx, by - 24, 60, 40, TEAL, 0.3 + 0.1 * Math.sin(t / 200));
    var rx = lerp(556, 640, rel), ry = lerp(RAIL - 4, 200, rel); X.save(); X.beginPath(); X.rect(0, 0, WW, WH); X.clip();
    if (rel < 1) { var tip = [lerp(cx + 8, cx + 40, rel), lerp(by + 3, by - 60, rel)], body = bez([rx, ry], [rx - 20, ry - 90], [tip[0] + 70, tip[1] - 70], tip, 14); arm(X, body, 22, 10, TEAL, t, frac(t / 900)); if (rel < 0.3) arm(X, [tip, [cx - 4, by + 4], [cx - 20, by + 1]], 10, 8, TEAL, t); }
    X.restore(); CHEST(X, cx, by, { col: TEAL, t: t, lit: 0.15 }); if (rel < 0.3) arm(X, [[cx - 20, by + 1], [cx - 27, by - 8], [cx - 24, by - 16]], 8, 4, TEAL, t);
    pourWater(X, cx - 24, cx + 24, by - 30, CHY + 2, t, 12, 9);
    cam(4, CHX, 300); letterbox(40);
    punch("KRAKEN'S CHEST", 640, 140, 92, TEAL, t - 1050, { edge: FOAM, ink: NAVY }); punch('6 / 6  the top of the ladder', 640, 196, 38, FOAM, t - 1250, { lw: 7 });
  });

  /* 6  REACTION x3 (cut-in panels slam in over the breathing chest; one pixel size: the busts are drawn at the same k = 6) */
  function bustPanel(x, y, w, h, who, rim, bg, lt, from) { if (lt < 0) return; var u = seg(lt, 0, 150), o = 1 - back(u), dx = from[0] * o * 400, dy = from[1] * o * 400, x2 = R(x + dx), y2 = R(y + dy), sl = 36;
    function path(p) { V.beginPath(); V.moveTo(x2 + sl - p, y2 - p); V.lineTo(x2 + w + p, y2 - p); V.lineTo(x2 + w - sl + p, y2 + h + p); V.lineTo(x2 - p, y2 + h + p); V.closePath(); }
    V.save(); path(10); V.fillStyle = INK; V.fill(); path(6); V.fillStyle = rim; V.fill(); path(0); V.fillStyle = bg; V.fill(); V.clip();
    V.fillStyle = rgba(rim, 0.16); for (var i = 0; i < 16; i++) { var an = i / 16 * TAU + lt / 900, cx = x2 + w / 2, cy = y2 + h / 2; V.beginPath(); V.moveTo(cx + Math.cos(an) * 40, cy + Math.sin(an) * 40); V.lineTo(cx + Math.cos(an - 0.09) * 500, cy + Math.sin(an - 0.09) * 500); V.lineTo(cx + Math.cos(an + 0.09) * 500, cy + Math.sin(an + 0.09) * 500); V.fill(); }
    var jolt = lt > 150 && lt < 260 ? -6 : 0; try { PEOPLE.draw(V, who, x2 + w / 2 - 14 * 6, y2 + h / 2 - 15 * 6 + 6 + jolt, { size: 'bust', k: 6 }); } catch (e) { }
    V.restore(); }
  shot(1500, '6 REACTION x3 (cut-in panels)', 'the crew reacts', function (t) {
    sky(X, 0, t); sea(X, t, 0, 0, 470, 0); deckL(X, 0.6); var br = 0.5 + 0.5 * Math.sin(t / 170); glowSt(X, CHX, CHY - 26, 50, 36, TEAL, 0.3 + br * 0.25); CHEST(X, CHX, CHY, { col: mix(TEALD, TEAL, br), band: TEAL, t: t, lit: 0.1 + br * 0.2, lock: br * 0.5 });
    cam(6, CHX, CHY - 30); dimAll(0.45);
    bustPanel(60, 80, 360, 260, crew[0], TEAL, '#0B1026', t - 0, [-1, 0]); bustPanel(860, 80, 360, 260, crew[1], TEAL, '#0B1026', t - 280, [1, 0]); bustPanel(440, 400, 400, 280, me, FOAM, '#0B2A3A', t - 560, [0, 1]);
    letterbox(40);
  });

  /* 7  THE HELD BREATH: extreme close-up on the beak lock; pulses ramp 520 -> 120 ms; pale COMMON light breathes in the seam */
  var BEATS = [0, 520, 960, 1320, 1600, 1820, 1990, 2120, 2220, 2300];
  shot(2400, '7 THE HELD BREATH (extreme close-up, the beak lock)', 'anticipation: a delay ramp; every chest starts at COMMON', function (t) {
    sky(X, 0, t); sea(X, t, 0, 0, 470, 0); deckL(X, 0.6);
    var lb = 0; BEATS.forEach(function (b) { if (t >= b) lb = b; }); var since = t - lb, pulse = Math.max(0, 1 - since / 260), trem = since < 70 ? (Math.floor(t / 35) % 2 ? 1 : -1) : 0;
    glowSt(X, CHX, CHY - 24, 40, 20, RUNG[0].c, 0.2 + pulse * 0.4);
    CHEST(X, CHX, CHY, { col: RUNG[0].c, band: mix(TEALD, RUNG[0].c, 0.3 + 0.7 * pulse), t: t, lit: 0.2 + pulse * 0.8, lock: pulse, dx: trem });
    BEATS.forEach(function (b, i) { var a = t - b; if (a < 0 || a > 420) return; var u = a / 420; ringE(X, CHX, CHY - 12, 8 + u * 60, 6 + u * 45, 2, rgba(RUNG[0].l, (1 - u) * 0.8)); });
    for (var d = 0; d < 5; d++) { var dx = CHX - 22 + d * 11, ph = frac(t / 2600 + d * 0.23), dy = CHY - 23 + ph * 30; rect(X, dx, dy, 1, 2, TEALL); rect(X, dx, dy, 1, 1, FOAM); }
    cam(8, CHX + R(lerp(-2, 1, seg(t, 0, 2400))), CHY - 22 + R(lerp(2, 0, seg(t, 0, 2400)))); letterbox(lerp(40, 70, seg(t, 0, 2400)));
    punch('COMMON', 640, 610, 56, RUNG[0].c, t - 250, { lw: 9 }); if (t > 1100) { word('NEXT: UNCOMMON', 640, 120, 40, RUNG[1].c, { alpha: seg(t, 1100, 1200), lw: 8 }); punch('CERTAIN', 640, 170, 40, FOAM, t - 1500, { lw: 8 }); }
  });

  /* 8  THE CLIMB: COMMON -> UNCOMMON -> RARE -> EPIC -> LEGENDARY, CERTAIN, one continuous shot. Each rung: CHARGE (the kraken's touch
     climbs its tentacle bands sucker by sucker in the next colour, light is drawn INTO the seams) -> PULSE (the beak clacks, hit-stop, white outline)
     -> BURST (the colour floods out, stepped rings, 3-tone rays) -> NAME (after the colour) -> SETTLE; each rung keeps the last one's layers and adds one */
  var RS = [{ r: 1, c0: 0, p: 520, hs: 70 }, { r: 2, c0: 1240, p: 1700, hs: 70 }, { r: 3, c0: 2420, p: 2830, hs: 80 }, { r: 4, c0: 3560, p: 4260, hs: 140 }];
  function climbState(t) { var cur = 0, step = null; RS.forEach(function (s) { if (t >= s.p) cur = s.r; if (t >= s.c0) step = s; }); return { cur: cur, step: step }; }
  function motesIn(G, cx, cy, col, t, t0, t1, n, rad, sd) { if (t < t0 || t > t1) return; for (var i = 0; i < n; i++) { var st = t0 + hash(i, sd, 1) * (t1 - t0) * 0.6, u = seg(t, st, st + 380); if (u <= 0 || u >= 1) continue; var an = hash(i, sd, 2) * TAU, d = rad * (1 - ei(u)), x = cx + Math.cos(an) * d, y = cy + Math.sin(an) * d * 0.7;
      var x2 = cx + Math.cos(an) * (d + 6), y2 = cy + Math.sin(an) * (d + 6) * 0.7; thick(G, [[x2, y2], [x, y]], 1.2, col); rect(G, x, y, 2, 2, i % 3 ? col : '#ffffff'); } }
  function sparks(G, cx, cy, col, lt, n, sp, sd, grav) { if (lt < 0 || lt > 1200) return; for (var i = 0; i < n; i++) { var an = hash(i, sd, 1) * TAU, v = sp * (0.4 + 0.6 * hash(i, sd, 2)), s = lt / 1000, x = cx + Math.cos(an) * v * s, y = cy + Math.sin(an) * v * s * 0.8 + (grav || 60) * s * s; if (hash(i, sd, 3) * 1200 < lt) continue; rect(G, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, i % 2 ? col : '#ffffff'); } }
  function climbScene(t, o) { o = o || {}; var cs = climbState(t), cur = cs.cur, s = cs.step, rc = RUNG[cur];
    var hov = R(10 * eo(seg(t, 2900, 3300)) + (t > 3300 ? Math.sin((t - 3300) / 260) * 1.5 : 0)), ln = 0;
    sky(X, 0, t); moon(X, 470, 112, 20); sea(X, t, 0.2, 0, 470, 0); deckL(X, 0.55 + 0.25 * seg(t, 2830, 3100));
    var by = CHY - hov, cx = CHX, mid = by - 24;
    if (cur >= 2) rays3(X, cx, mid - 4, 10 + cur * 2, 20, 46 + cur * 14, t / (cur >= 3 ? 1400 : 3000), [rc.d, rc.c, rc.l], 0.07, 0.3 + 0.08 * cur, cur);
    capt(X, CAPX - 6, 'idle', tickOf('idle', t)); mate(X, 1, 228, cur >= 4 ? 'hit' : 'idle', cur >= 4 ? 3 : tickOf('idle', t), 0, cur >= 4 ? false : true);
    /* floor light in the colour reached */ ell(X, cx, CHY + 2, 44 + cur * 6, 6 + cur, rgba(rc.c, 0.18 + cur * 0.04)); if (hov > 0) ell(X, cx, CHY + 1, 24 - hov * 0.8, 3, 'rgba(5,3,10,0.6)');
    /* the aura grows rung by rung */ glowSt(X, cx, mid, 30 + cur * 14, 24 + cur * 11, rc.c, 0.35 + cur * 0.08 + 0.08 * Math.sin(t / 160));
    var band = rc.c, flood = 0, lit = 0.4 + cur * 0.1, lid = cur >= 2 ? 1 + (cur >= 3 ? 1 : 0) : 0, dx = 0, flash = 0, lock = 0.5 + 0.1 * cur;
    if (cur >= 2 && Math.floor(t / 90) % 7 === 0) lid += 1;   // the lid rattles (RARE adds it)
    if (s) { var nc = RUNG[s.r], lt = t - s.c0, charge = seg(t, s.c0, s.p), after = t - s.p;
      if (t < s.p) { /* CHARGE */ motesIn(X, cx, mid, nc.c, t, s.c0, s.p, 26 + s.r * 6, 90 + s.r * 10, s.r * 7); glowSt(X, cx, mid, 20 + charge * 30, 16 + charge * 20, nc.c, charge * 0.6);
        dx = charge > 0.5 ? (Math.floor(t / 40) % 2 ? 1 : -1) : 0; lock = 0.4 + charge; o.wave = charge; o.next = nc.c; }
      else if (after < s.hs) { flash = 1; dx = 0; }
      else { /* BURST */ var bu = after - s.hs; if (bu < 520) { var w = bu / 520; ringE(X, cx, mid, 16 + w * (90 + s.r * 20), 12 + w * (66 + s.r * 14), 3, rgba(nc.l, 1 - w)); ringE(X, cx, mid, 10 + w * (60 + s.r * 12), 8 + w * 44, 2, rgba(nc.c, 1 - w)); glowSt(X, cx, mid, 70 * (1 - w) + 30, 50 * (1 - w) + 24, nc.c, 0.9 * (1 - w)); }
        flood = 1 - seg(bu, 0, 600); sparks(X, cx, mid - 6, nc.c, bu, 30 + s.r * 8, 120 + s.r * 20, s.r * 3, 120); if (s.r === 4) coins(X, cx, by - 30, bu); lit = 1 - 0.4 * seg(bu, 0, 700) + 0.4 * 0 + 0.1 * cur; } }
    o.cur = cur; o.cx = cx; o.by = by;
    /* the touch travelling up the bands */ var sk = band; if (o.wave !== undefined && o.wave > 0) { sk = mix(band, o.next, clamp(o.wave * 1.4 - 0.2, 0, 1)); }
    CHEST(X, cx, by, { col: rc.c, band: sk, t: t, lit: clamp(lit, 0, 1), lid: lid, lock: lock, dx: dx, flash: flash, wash: cur ? 0.06 + 0.03 * cur + 0.45 * flood : 0, rim: cur ? rc.c : null, rimW: cur >= 4 ? 2 : 1, rimA: 0.75 + 0.25 * Math.sin(t / 140) });
    if (flash) { ringE(X, cx, mid, 40, 34, 2, '#ffffff'); }
    return cs; }
  function coins(G, cx, cy, lt) { if (lt < 0 || lt > 1400) return; for (var i = 0; i < 26; i++) { var an = -PI / 2 + (hash(i, 31, 1) - 0.5) * 1.6, v = 150 + 110 * hash(i, 31, 2), s = lt / 1000, x = cx + Math.cos(an) * v * s * 0.6, y = cy + Math.sin(an) * v * s + 260 * s * s; if (y > CHY) continue;
      var flip = Math.floor(lt / 60 + i) % 3; rect(G, x - 2, y - 2, flip === 1 ? 2 : 4, 4, INK); rect(G, x - 1, y - 1, flip === 1 ? 1 : 2, 2, i % 3 ? '#FFD23C' : '#FFF2A8'); } }
  shot(5500, '8 THE CLIMB: COMMON -> LEGENDARY, all CERTAIN (one continuous shot)', 'we could really see it going up; each rung adds to the same chest', function (t) {
    var o = {}, cs = climbScene(t, o), cur = cs.cur, s = cs.step;
    var camY = 296 - R(8 * eo(seg(t, 2900, 3300))), k = 4; cam(k, CHX, camY);
    var lb = 40 + 40 * eo(seg(t, 3600, 4100)); /* LEGENDARY slides the bars in */
    gems(cur, { next: s && t < s.p ? t : 0 });
    if (s) { var after = t - s.p - s.hs; if (t < s.p) { oddsLine(s.r, 128, seg(t, s.c0, s.c0 + 120), t); } if (after > 40) { var big = s.r === 4; punch(RUNG[s.r].n, 640, big ? 566 : 590, big ? 112 : 84, RUNG[s.r].c, after - 40, big ? { edge: '#FFF2A8', ink: '#3a1a00' } : { lw: 12 }); regLine(s.r, big ? 616 : 636, seg(after, 260, 400)); } }
    else { word('COMMON', 640, 590, 64, RUNG[0].c, { lw: 10 }); }
    letterbox(lb);
  });

  /* 9  MYTHICAL 1 in 2: the world answers (wide): the kraken's arms rise around the ship and lend it their light, the sea swells, the moon reddens; a strike */
  shot(3800, '9 MYTHICAL 1 in 2 (wide): the kraken lends its arms; the sea and the moon answer', 'the slowdown for the real gamble; the world reacts', function (t) {
    var P = 2300, ch = seg(t, 300, P), red = t < P ? ch * 0.35 : 0.35 + 0.65 * eo(seg(t, P, P + 500)), swell = R(ch * 8 + (t > P ? 10 * Math.sin(PI * seg(t, P, P + 1400)) : 0));
    var wind = ch; sky(X, red, t); moon(X, 470, 112, 20 + R(red * 3), red); sea(X, t, 0.6 + wind, red, 470, swell);
    /* the arms: two rise from the sea on both sides, arch over, tips reach the chest */
    var hov = 10 + R(Math.sin(t / 260) * 1.5), cby = CHY - hov, mid = cby - 24, reach = eio(seg(t, 300, 1700)), tipsY = mid - 30;
    [[-1, 250], [1, 560]].forEach(function (sd) { var s0 = sd[0], root = [sd[1], RAIL + 6], hi = lerp(RAIL, 70, reach), tip = [CHX + s0 * lerp(140, 46, reach), lerp(RAIL - 6, tipsY, reach)];
      var pts = bez(root, [root[0] + s0 * 30, hi], [tip[0] + s0 * 70, hi - 20], tip, 18); armClip(X, function () { arm(X, pts, 30, 7, t > P ? RUNG[5].c : RUNG[4].c, t, frac(t / 600)); }); });
    deckL(X, 0.55 + red * 0.2); pennant(X, t, wind);
    var cp = t > P ? 'stagger' : 'idle'; capt(X, CAPX - 6, cp, t > P ? tickOf('stagger', t - P) : tickOf('idle', t)); mate(X, 0, 86, t > P ? 'crouch' : 'idle', t > P ? tickOf('crouch', t - P) : tickOf('idle', t)); mate(X, 1, 228, 'hit', 3, 0, false);
    /* spray over the rail when the sea swells */ if (t > 900) for (var i = 0; i < 30; i++) { var ph = frac(t / 700 + hash(i, 2, 2)), sx = hash(i, 3, 3) * WW, sy = RAIL - ph * 30 * (0.5 + hash(i, 4, 4)) + ph * ph * 30; rect(X, sx, sy, 2, 2, red > 0.5 ? (i % 2 ? '#FFC0CC' : FOAM) : (i % 2 ? TEALL : FOAM)); }
    var rc = t > P ? RUNG[5] : RUNG[4]; glowSt(X, CHX, mid, 80 + (t > P ? 40 : ch * 20), 60, rc.c, 0.5 + ch * 0.3); rays3(X, CHX, mid, 16, 24, 110 + (t > P ? 60 : 0), t / 1200, [rc.d, rc.c, rc.l], 0.07, 0.5, 4);
    if (t < P) { motesIn(X, CHX, mid, RUNG[5].c, t, 900, P, 60, 140, 51); for (var s2 = -1; s2 <= 1; s2 += 2) { var tx = CHX + s2 * lerp(140, 46, reach); if (reach > 0.95) for (var q = 0; q < 6; q++) { var u = frac(t / 400 + q / 6); rect(X, lerp(tx, CHX, u), lerp(tipsY, mid, u), 2, 2, q % 2 ? RUNG[5].c : RUNG[5].l); } } }
    var dxs = t < P && ch > 0.6 ? (Math.floor(t / 35) % 2 ? 1 : -1) : 0, fl = t >= P && t < P + 120;
    /* the strike: a bolt from the red sky into the chest */ if (t >= P - 60 && t < P + 260) { var bx = CHX, pts2 = [[bx + 30, 0]]; for (var b = 1; b <= 8; b++) pts2.push([bx + 30 - b * 3 + (hash(b, 7, 7) - 0.5) * 26, b * (mid - 8) / 8]); thick(X, pts2, 6, '#7A0A28'); thick(X, pts2, 3, RUNG[5].c); thick(X, pts2, 1.2, '#FFE0E8'); }
    if (t >= P + 120) { var bu = t - P - 120; if (bu < 700) { var w = bu / 700; ringE(X, CHX, mid, 20 + w * 200, 16 + w * 90, 3, rgba(RUNG[5].l, 1 - w)); ringE(X, CHX, mid, 14 + w * 140, 10 + w * 60, 2, rgba(RUNG[5].c, 1 - w)); } sparks(X, CHX, mid, RUNG[5].c, bu, 70, 200, 9, 140); }
    CHEST(X, CHX, cby, { col: rc.c, band: t < P ? mix(RUNG[4].c, RUNG[5].c, ch) : RUNG[5].c, t: t, lit: 0.8, lid: 2 + (Math.floor(t / 80) % 5 === 0 ? 1 : 0), lock: 0.8, dx: dxs, flash: fl ? 1 : 0, wash: 0.18 + (t > P ? 0.4 * (1 - seg(t, P + 120, P + 800)) : 0), rim: rc.c, rimW: 2, rimA: 0.9 });
    if (red > 0) { X.save(); X.globalCompositeOperation = 'source-atop'; X.fillStyle = rgba('#FF2E63', red * 0.08); X.fillRect(0, 0, WW, WH); X.restore(); }
    cam(2, 320, 260 - R(ch * 14)); gems(t >= P ? 5 : 4, { next: t < P ? t : 0 }); letterbox(80);
    if (t < P) { oddsLine(5, 150, seg(t, 150, 300), t); regLine(5, 250, seg(t, 600, 800)); }
    else { punch('MYTHICAL', 640, 610, 128, RUNG[5].c, t - P - 230, { edge: '#FFC0CC', ink: '#2a0010' }); }
  });

  /* 10-11  THE LONGEST BREATH (CALAMITY 1 in 10, close, everything slows, teal cracks in the crimson) -> the two-tone impact (the scale step
     happens under it) -> CALAMITY: the sea breaks (wide): a maelstrom opens, the world heels, a column of water lifts the chest */
  var SBEATS = [0, 700, 1320, 1860, 2320, 2700, 3000, 3230, 3400, 3510, 3580];
  var BRK = 3700;
  shot(8400, '10-11 THE LONGEST BREATH (CALAMITY 1 in 10) -> CALAMITY: the sea breaks (one shot; the zoom step is under the impact frame)', 'the longest held breath; CALAMITY = the sea breaking', function (t) {
    if (t < BRK) { /* ---- the breath, close at k = 6 */
      var drain = seg(t, 2300, BRK), slow = 1 - 0.75 * seg(t, 0, 2400), tt = 2300 * (1 - Math.pow(1 - clamp(t / 3700, 0, 1), 2)) * 1.4;   // world time slows down
      sky(X, 1 - drain * 0.6, tt); moon(X, 470, 112, 23, 1 - drain * 0.5); sea(X, tt, 0.3 * slow, 1 - drain * 0.5, 470, 4); deckL(X, 0.7 + drain * 0.2);
      var lb = 0; SBEATS.forEach(function (b) { if (t >= b) lb = b; }); var pulse = Math.max(0, 1 - (t - lb) / 300), cby = CHY - 10 - R(Math.sin(tt / 260) * 1.5), mid = cby - 24;
      var crim = mix(RUNG[5].c, NAVY, drain * 0.7); glowSt(X, CHX, mid, 70, 54, crim, 0.5 + pulse * 0.35); rays3(X, CHX, mid, 16, 24, 120, tt / 1400, [mix(RUNG[5].d, NAVY, drain), crim, mix(RUNG[5].l, TEALL, drain)], 0.07, 0.45, 4);
      /* teal cracks in the crimson light: one more per beat */ var nb = SBEATS.filter(function (b) { return t >= b; }).length;
      for (var c = 0; c < Math.max(0, nb - 3); c++) { var an = hash(c, 11, 1) * TAU, pts = [[CHX + Math.cos(an) * 28, mid + Math.sin(an) * 22]], len = 6 + Math.min(1, (t - SBEATS[c + 3]) / 260) * (14 + hash(c, 11, 2) * 22);
        for (var k2 = 1; k2 <= 4; k2++) { var d = 28 + len * k2 / 4; pts.push([CHX + Math.cos(an + (hash(c, k2, 3) - 0.5) * 0.3) * d, mid + Math.sin(an + (hash(c, k2, 3) - 0.5) * 0.3) * d * 0.8]); }
        thick(X, pts, 3, TEALD); thick(X, pts, 1.5, TEAL); if (c % 2 === 0) rect(X, pts[4][0], pts[4][1], 1, 1, FOAM); }
      for (var m = 0; m < 30; m++) { var ph = frac(tt / 3000 + hash(m, 5, 5)), mx = CHX + (hash(m, 6, 6) - 0.5) * 200, my = mid + 40 - ph * 90; rect(X, mx, my, 1, 1, m % 3 ? crim : TEALL); }
      var trem = (t > 1800 ? (Math.floor(t / (t > 3000 ? 30 : 60)) % 2 ? 1 : -1) : 0);
      CHEST(X, CHX, cby, { col: crim, band: nb > 6 ? mix(RUNG[5].c, TEAL, seg(t, 3000, BRK)) : RUNG[5].c, t: tt, lit: 0.7 + pulse * 0.3, lid: 2, lock: 0.6 + pulse * 0.4, dx: trem, wash: 0.2 + 0.15 * pulse, rim: nb > 7 && Math.floor(t / 60) % 2 ? TEAL : crim, rimW: 2, rimA: 0.8 });
      SBEATS.forEach(function (b) { var a = t - b; if (a < 0 || a > 500) return; var u = a / 500; ringE(X, CHX, mid, 30 + u * 70, 24 + u * 50, 2, rgba(t > 2700 ? TEALL : '#FFC0CC', (1 - u) * 0.8)); });
      cam(6, CHX + R(lerp(-8, -6, seg(t, 0, BRK))), CHY - 40); dimAll(drain * 0.25, NAVY);
      bustPanel(40, 330, 380, 300, me, RUNG[5].c, '#2A0A12', t - 1300, [-1, 0]);
      if (t > 1300) { var sw = seg(t - 1300, 300, 1500); V.fillStyle = '#BFE8FF'; V.fillRect(330, R(420 + sw * 60), 12, 18); V.fillStyle = '#FFFFFF'; V.fillRect(330, R(420 + sw * 60), 6, 6); }
      gems(5, { next: t }); letterbox(lerp(80, 110, seg(t, 0, BRK)));
      word('NEXT:', 1010, 300, 40, FOAM, { alpha: seg(t, 100, 250), lw: 8 }); word('CALAMITY', 1010, 352, 56, TEAL, { alpha: seg(t, 100, 250), edge: FOAM, ink: NAVY }); word('1 in 10', 1010, 420, 64, TEAL, { alpha: seg(t, 300, 450), lw: 10, sc: 1 + 0.06 * pulse });
      word('a REGULAR chest:', 1010, 470, 28, '#8A94A8', { alpha: seg(t, 700, 900), lw: 6 }); word('1 in 206,500', 1010, 502, 28, '#8A94A8', { alpha: seg(t, 700, 900), lw: 6 });
      return; }
    var lt = t - BRK;
    if (lt < 100) { /* ---- the impact: two-tone (navy + teal), never white; the camera steps k 6 -> 2 under it */
      V.fillStyle = NAVY; V.fillRect(0, 0, SW, SH); var big = lt < 50, k = big ? 6 : 2, cx = big ? 640 : 640, cy = big ? 360 + 34 * 6 - 60 : 360 + (CHY - 10 - 240) * 2 - 20;
      var P = chestParts(TEAL), sil = tinted(P.body, TEAL), sl = tinted(P.lid, TEAL); V.imageSmoothingEnabled = false; V.drawImage(sil, cx - 40 * k, cy - 70 * k, 80 * k, 80 * k); V.drawImage(sl, cx - 40 * k, cy - 70 * k - 2 * k, 80 * k, 80 * k);
      V.strokeStyle = FOAM; V.lineWidth = 12; V.beginPath(); V.ellipse(cx, cy - 24 * k, 80 + lt * 9, 60 + lt * 6, 0, 0, TAU); V.stroke(); V.fillStyle = TEAL; for (var i = 0; i < 18; i++) { var an = i / 18 * TAU; V.beginPath(); V.moveTo(cx + Math.cos(an - 0.04) * 200, cy - 24 * k + Math.sin(an - 0.04) * 150); V.lineTo(cx + Math.cos(an) * 900, cy + Math.sin(an) * 700); V.lineTo(cx + Math.cos(an + 0.04) * 200, cy - 24 * k + Math.sin(an + 0.04) * 150); V.fill(); }
      letterbox(110); return; }
    /* ---- the sea breaks (wide, k = 2) */
    var open = eo(seg(lt, 100, 1200)), tilt = 0.035 * eio(seg(lt, 100, 1300)) + 0.006 * Math.sin(lt / 500) * seg(lt, 1300, 2000), drop = R(40 * eio(seg(lt, 100, 1500))), rise = eo(seg(lt, 300, 2200));
    sky(X, 0, t); X.save(); X.fillStyle = rgba(TEAL, 0.06 + open * 0.05); X.fillRect(0, 0, WW, HZ); X.restore(); moon(X, 470, 100, 20);
    rect(X, 0, HZ, WW, WH - HZ, NAVY); X.save(); X.beginPath(); X.rect(0, HZ + 1, WW, WH); X.clip(); maelDraw(X, 330, HZ + 58, open, lt, 1); X.restore();
    glowSt(X, 330, HZ + 58, 120 * open + 20, 40 * open + 8, TEAL, 0.6 * open);
    var cby = R(lerp(CHY - 10, 196, rise)) + R(Math.sin(lt / 300) * 2 * rise), mid = cby - 24;
    /* the column of water from the eye up to the chest */ if (rise > 0) { var ch2 = COL[Math.floor(lt / 70) % NPH], top = cby - 4, bot = HZ + 58, hh = bot - top; if (hh > 4) X.drawImage(ch2, 0, ch2.height - hh, 70, hh, 330 - 35, top, 70, hh); }
    deckL(X, 0.55, drop); pennant(X, t, 1, drop);
    capt(X, CAPX - 6, 'stagger', tickOf('stagger', lt), drop); mate(X, 0, 86, 'crouch', tickOf('crouch', lt), drop); mate(X, 1, 228, 'stagger', tickOf('stagger', lt), drop);
    for (var s3 = 0; s3 < 60; s3++) { var a3 = hash(s3, 9, 1) * TAU, ph3 = frac(lt / (900 + hash(s3, 9, 2) * 700) + hash(s3, 9, 3)), r3 = 20 + ph3 * 120 * open; rect(X, 330 + Math.cos(a3) * r3 * 2, HZ + 58 + Math.sin(a3) * r3 * 0.4 - ph3 * 50 + ph3 * ph3 * 40, 2, 2, s3 % 3 ? TEALL : FOAM); }
    glowSt(X, CHX, mid, 90, 70, TEAL, 0.6); rays3(X, CHX, mid, 18, 26, 180, lt / 900, [NAVY, TEAL, FOAM], 0.06, 0.55 * rise + 0.2, 6);
    if (lt < 900) { var w = (lt - 100) / 800; ringE(X, CHX, mid, 30 + w * 300, 20 + w * 120, 3, rgba(FOAM, 1 - w)); }
    CHEST(X, CHX, cby, { col: TEAL, band: TEAL, t: t, lit: 1, lid: 2 + (Math.floor(lt / 70) % 4 === 0 ? 1 : 0), lock: 1, core: FOAM });
    for (var gz = 0; gz < 90; gz++) { var gt = lt - 100 - hash(gz, 71, 1) * 500; if (gt < 0 || gt > 1400) continue; var gs = gt / 1000, gx = hash(gz, 71, 2) * WW, vy = 160 + 140 * hash(gz, 71, 3), gy = RAIL + drop - vy * gs + 220 * gs * gs; if (gy > RAIL + drop + 4) continue; rect(X, gx + (hash(gz, 71, 4) - 0.5) * 40 * gs, gy, gz % 4 ? 2 : 3, gz % 4 ? 3 : 4, gz % 3 ? TEALL : FOAM); }
    heel(tilt);
    var shk = lt < 700 ? R((hash(Math.floor(lt / 33), 5, 5) - 0.5) * 10 * (1 - lt / 700)) : 0;
    cam(2, 320 + shk, 240 - R(30 * rise) + R(shk * 0.6)); letterbox(110 - 26 * seg(lt, 2600, 3400));
    punch('CALAMITY', 640, 600, 150, TEAL, lt - 1350, { edge: FOAM, ink: NAVY }); word('1 in 20 from a KRAKEN\'S CHEST', 640, 150, 40, FOAM, { alpha: seg(lt, 2100, 2300), lw: 8 }); word('a REGULAR chest: 1 in 206,500', 640, 196, 30, '#8A94A8', { alpha: seg(lt, 2700, 2900), lw: 6 });
  });

  /* 12  THE LID BURSTS: close (k = 4) on the chest in the column; the bands let go like opening arms; the weapon's light rises (hold) */
  function anchorSil(G, x, y, s, col, rim) { var parts = function (c, g) { thick(G, [[x, y - 34 * s], [x, y + 18 * s]], 5 * s + g, c); thick(G, [[x - 14 * s, y - 24 * s], [x + 14 * s, y - 24 * s]], 4 * s + g, c); ringE(G, x, y - 40 * s, 6 * s + g / 2, 6 * s + g / 2, 3 * s + g, c);
      thick(G, [[x - 22 * s, y + 4 * s], [x - 14 * s, y + 16 * s], [x, y + 20 * s], [x + 14 * s, y + 16 * s], [x + 22 * s, y + 4 * s]], 4 * s + g, c); fillPoly(G, [[x - 26 * s, y], [x - 18 * s, y + 4 * s], [x - 24 * s, y + 10 * s]], c); fillPoly(G, [[x + 26 * s, y], [x + 18 * s, y + 4 * s], [x + 24 * s, y + 10 * s]], c); };
    parts(rim, 2); parts(col, 0); }
  shot(3600, '12 THE LID BURSTS OPEN: the weapon\'s light rises (hold)', 'the end of the climb is the lid opening; hold on the light', function (t) {
    var BU = 1000, lidUp = eo(seg(t, BU + 80, BU + 600)), cby = 196 + R(Math.sin(t / 300) * 2), mid = cby - 24, ph = t + 5000;
    sky(X, 0, ph); X.fillStyle = rgba(TEAL, 0.11); X.fillRect(0, 0, WW, HZ); rect(X, 0, HZ, WW, WH - HZ, NAVY); X.save(); X.beginPath(); X.rect(0, HZ + 1, WW, WH); X.clip(); maelDraw(X, 330, HZ + 58, 1, ph, 1); X.restore();
    var c2 = COL[Math.floor(ph / 70) % NPH], hh = HZ + 58 - cby + 4; X.drawImage(c2, 0, c2.height - hh, 70, hh, 295, cby - 4, 70, hh);
    if (t < BU) { var ch = seg(t, 0, BU); glowSt(X, CHX, mid, 50 + ch * 30, 40 + ch * 20, TEAL, 0.5 + ch * 0.4); motesIn(X, CHX, mid, FOAM, t, 0, BU, 50, 110, 77); }
    if (t >= BU + 80) { /* the pillar of light: stepped bands, a solid core */ var pw = R(lerp(10, 34, eo(seg(t, BU + 80, BU + 500)))), sh = R(Math.sin(t / 60) * 1);
      [[pw + 10, rgba(TEAL, 0.18)], [pw, rgba(TEAL, 0.32)], [R(pw * 0.55), rgba(TEALL, 0.45)], [2, rgba(FOAM, 0.85)]].forEach(function (b, bi) { X.fillStyle = b[1]; for (var yy = 0; yy < mid - 4; yy += 4) { var wob = bi < 3 ? R(Math.sin(yy / 9 - t / 90 + bi) * (bi + 1)) : 0; X.fillRect(CHX - b[0] - wob + sh, yy, b[0] * 2 + wob * 2, 4); } });
      for (var q = 0; q < 40; q++) { var qy = frac(-t / 1200 + hash(q, 2, 1)) * (mid - 10), qx = CHX + (hash(q, 3, 1) - 0.5) * (pw * 2 + 30); rect(X, qx, qy, q % 4 ? 1 : 2, q % 4 ? 2 : 3, q % 2 ? FOAM : TEALL); }
      rays3(X, CHX, mid - 10, 20, 30, 200, t / 1600, [NAVY, TEAL, FOAM], 0.05, 0.5, 12); }
    if (t >= BU + 80 && t < BU + 700) { var w = (t - BU - 80) / 620; ringE(X, CHX, mid, 30 + w * 200, 20 + w * 90, 3, rgba(FOAM, 1 - w)); }
    /* the bands let go and rise like opening arms */ var rel = eo(seg(t, BU + 80, BU + 700)); if (rel > 0) [-1, 1].forEach(function (s) { var bx = CHX + s * 21, pts = bez([bx, cby - 4], [bx + s * 10, cby - 20], [bx + s * (16 + 20 * rel), cby - 30 - 30 * rel], [bx + s * (10 + 34 * rel), cby - 40 - 50 * rel], 10); arm(X, pts, 7, 3, TEAL, t); });
    /* the weapon's light rises: an anchor of light, black-cored, foam-rimmed */ if (t > BU + 400) { var ru = eo(seg(t, BU + 400, BU + 2300)), ay = R(lerp(mid + 10, mid - 58, ru)); glowSt(X, CHX, ay - 10, 50, 60, FOAM, 0.4 * ru); anchorSil(X, CHX, ay, 1, '#04060F', FOAM); }
    var shk = t < BU ? (t > 500 ? (Math.floor(t / 40) % 2 ? 1 : -1) : 0) : 0; CHEST(X, CHX, cby, { col: TEAL, band: TEAL, t: t, lit: 1, lid: t < BU ? 1 + R(2 * seg(t, 300, BU)) * (Math.floor(t / 70) % 2) : R(lidUp * 160), lock: 1, dx: shk, core: FOAM, flash: t >= BU && t < BU + 80 ? 1 : 0 });
    cam(4, CHX, lerp(170, 146, eio(seg(t, BU, BU + 2000)))); letterbox(84);
    word('CALAMITY', 640, 140, 64, TEAL, { edge: FOAM, ink: NAVY, alpha: 1 - seg(t, 700, 1000) });
    dimAll(seg(t, 3300, 3600));
  });

  /* ================================================================ playback */
  var now = 0, playing = true, last = 0, ready = false;
  function render(ms) { ms = ((ms % DUR) + DUR) % DUR; now = ms; var s = SHOTS[0]; for (var i = 0; i < SHOTS.length; i++) if (ms >= SHOTS[i].t0) s = SHOTS[i];
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.clearRect(0, 0, WW, WH); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.fillStyle = '#000'; V.fillRect(0, 0, SW, SH);
    try { s.fn(ms - s.t0); } catch (e) { if (ERR.length < 40) ERR.push(s.name + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } }
  function loop(ts) { if (playing) { if (last) now += Math.min(100, ts - last); last = ts; render(now); } else last = 0; requestAnimationFrame(loop); }
  var KF = window.KFILM = { ready: false, dur: 0, t: function () { return now; }, seek: function (ms) { now = ms; render(ms); return now; }, shots: function () { return SHOTS.map(function (s, i) { return { i: i + 1, t0: s.t0, t1: s.t1, name: s.name, serves: s.serves }; }); },
    setChest: function (fn) { CHEST = fn || krakenChest; }, pause: function (on) { playing = !on; }, errors: function () { return ERR.slice().concat(window.PEOPLE && PEOPLE.errors ? PEOPLE.errors : []); } };
  function boot() { var ks = { us: '../../chest/deck-us.png', deck: '../../chest/deck-deck.png' }, n = 0, N = Object.keys(ks).length;
    Object.keys(ks).forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (++n === N) go(); }; im.src = ks[k]; IMG[k] = im; }); }
  function go() { PEOPLE.ready(function () { me = PEOPLE.avatar(); crew = [PEOPLE.crewmate('brakka'), PEOPLE.crewmate('tide')]; bakeSea(); [TEAL].concat(RUNG.map(function (r) { return r.c; })).forEach(function (c) { chestParts(c); });
    document.fonts.load('40px "Jersey 25"').then(function () { KF.ready = true; KF.dur = DUR; var q = location.search, mt = /[?&]t=(\d+)/.exec(q); if (mt) now = +mt[1]; if (/[?&]pause=1/.test(q)) playing = false; render(now); requestAnimationFrame(loop); }); }); }
  boot();
})();
