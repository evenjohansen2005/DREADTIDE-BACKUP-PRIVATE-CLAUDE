/* K4 THE WORLD REACTS (brief 134, kraken film round 1). Opus 5.5 director K4, 2026-12-16.
   The story KRAKEN'S -> CALAMITY told through SCALE: sky, moon, far sea, the ship, the deck, the chest; every rung of the climb is answered by
   the world (lanterns, wind, sail, clouds, the moon, the sea, the kraken's arms), and CALAMITY is the sea itself breaking into a maelstrom.
   Every frame is a pure function of t (ms). One pixel size per frame: each shot renders into ONE low-res buffer (z = 2, 4 or 5 screen px per
   art px) that is blitted with nearest scaling; the UI (words) is drawn into a second buffer of the SAME size.
   THE CHEST IS SWAPPABLE: window.K4CHEST = { draw(g, bx, by, t, s), sil(colour) } (bx, by = bottom-centre in buffer px; s = { col, rim, lid,
   seam, suck, glint }); replace K4CHEST before KFILM.ready to drop in new art (about 80 x 84 art px).
   window.KFILM = { ready, dur, t(), seek(ms), shots(), pause(), play(), frame(ms) }. ?t=<ms> seeks, &pause=1 holds. */
(function () {
  'use strict';
  var SW = 1280, SH = 720, R = Math.round, PI = Math.PI, DUR = 39600;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hx(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(h, a) { var c = hx(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(a, b, u) { var A = hx(a), B = hx(b); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { var v = R(lerp(A[i], B[i], u)); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }

  var C = { COMMON: '#C8D0DC', UNCOMMON: '#5CE06A', RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63', NAVY: '#0B1026', TEAL: '#19D3C5', FOAM: '#E8FFF9', DTEAL: '#0E4A57', INK: '#05020A' };
  /* ------------------------------------------------ THE STORY CLOCK */
  var RUNGS = [
    { n: 'COMMON', c: C.COMMON, t: 15500 }, { n: 'UNCOMMON', c: C.UNCOMMON, t: 17300 }, { n: 'RARE', c: C.RARE, t: 18200 }, { n: 'EPIC', c: C.EPIC, t: 19100 },
    { n: 'LEGENDARY', c: C.LEGENDARY, t: 20150 }, { n: 'MYTHICAL', c: C.MYTHICAL, t: 24900 }, { n: 'CALAMITY', c: C.TEAL, t: 30900 }];
  var CHARGE = [[14300, 15500], [16850, 17300], [17800, 18200], [18680, 19100], [19560, 20030], [22000, 24780], [27200, 30800]];
  var STOPS = [[20030, 20150], [24780, 24900], [30800, 30900], [36050, 36150]];   // hit-stops (the ambient clock freezes)
  var IMPACT = [[24900, 24960, C.MYTHICAL, '#16040C'], [30900, 30960, C.TEAL, C.NAVY], [36150, 36210, C.TEAL, C.NAVY]];   // 2-frame two-tone frames
  function lv(t) { var k = -1; for (var i = 0; i < RUNGS.length; i++) if (t >= RUNGS[i].t) k = i; return k; }
  function rcol(k) { return k < 0 ? C.TEAL : RUNGS[k].c; }
  /* the ambient clock: 1 normally, 0 in a hit-stop, slow motion in the held breath before CALAMITY */
  function speed(t) { for (var i = 0; i < STOPS.length; i++) if (t >= STOPS[i][0] && t < STOPS[i][1]) return 0;
    if (t >= 26700 && t < 30800) return lerp(1, 0.16, eo(seg(t, 26700, 27300)));
    return 1; }
  var AT = new Float32Array(DUR + 2); (function () { var a = 0; for (var i = 0; i <= DUR + 1; i++) { AT[i] = a; a += speed(i); } })();
  function AC(t) { return AT[clamp(R(t), 0, DUR + 1)]; }

  /* world geometry (world px; the wide shot is x 0..640, y 0..360) */
  var HOR = 190, RAIL = 236, DECK = 252, CHX = 330, CHY = 322, MASTX = 62;
  /* ------------------------------------------------ buffers */
  var BUF = {}; [2, 4, 5].forEach(function (z) { BUF[z] = { c: cv(SW / z, SH / z), u: cv(SW / z, SH / z), m: cv(SW / z, SH / z) }; BUF[z].g = BUF[z].c.getContext('2d'); BUF[z].ug = BUF[z].u.getContext('2d'); BUF[z].mg = BUF[z].m.getContext('2d'); });
  var G, U, VW, VH, CX, CY, Z;
  function fr(x, y, w, h, c) { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(cx, cy, rx, ry, c, g) { g = g || G; if (rx < 0.5 || ry < 0.5) return; g.fillStyle = c; var n = R(ry), x0 = R(cx), y0 = R(cy); for (var dy = -n; dy <= n; dy++) { var w = rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))); var iw = R(w); if (iw > 0) g.fillRect(x0 - iw, y0 + dy, 2 * iw, 1); } }
  function ring(cx, cy, rx, ry, th, c) { if (rx < 1 || ry < 1) return; G.fillStyle = c; var n = R(ry), x0 = R(cx), y0 = R(cy), ri = ry - th, rxi = rx - th;
    for (var dy = -n; dy <= n; dy++) { var wo = R(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry)))); if (wo <= 0) continue;
      if (ri <= 0 || Math.abs(dy) >= ri) { G.fillRect(x0 - wo, y0 + dy, 2 * wo, 1); continue; }
      var wi = R(rxi * Math.sqrt(Math.max(0, 1 - dy * dy / (ri * ri)))); if (wo > wi) { G.fillRect(x0 - wo, y0 + dy, wo - wi, 1); G.fillRect(x0 + wi, y0 + dy, wo - wi, 1); } } }
  function poly(P, c) { G.fillStyle = c; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < P.length; i++) { if (P[i][1] < y0) y0 = P[i][1]; if (P[i][1] > y1) y1 = P[i][1]; }
    y0 = Math.max(Math.floor(y0), -2); y1 = Math.min(Math.ceil(y1), VH + 2);
    for (var y = y0; y <= y1; y++) { var yc = y + 0.5, xs = []; for (i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) G.fillRect(xa, y, xb - xa, 1); } } }
  /* a 3-tone ray wedge (glows are stepped, never gradients) */
  function ray(cx, cy, a, h, L, c, al) { [[1, 0.16], [0.55, 0.28], [0.2, 0.5]].forEach(function (s) { var hh = h * s[0]; poly([[cx, cy], [cx + Math.cos(a - hh) * L, cy + Math.sin(a - hh) * L], [cx + Math.cos(a + hh) * L, cy + Math.sin(a + hh) * L]], rgba(c, s[1] * al)); }); }
  function glow(cx, cy, rx, ry, n, c, al) { G.globalCompositeOperation = 'lighter'; for (var i = n - 1; i >= 0; i--) ell(cx, cy, rx * (i + 1) / n, ry * (i + 1) / n, rgba(c, al)); G.globalCompositeOperation = 'source-over'; }
  function line(x0, y0, x1, y1, th, c) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; G.fillStyle = c; for (var i = 0; i <= n; i++) { var u = n ? i / n : 0; G.fillRect(R(lerp(x0, x1, u) - th / 2), R(lerp(y0, y1, u) - th / 2), th, th); } }
  function wx(x) { return x - CX; } function wy(y) { return y - CY; }

  /* ------------------------------------------------ text: baked once per (string, size, colours), thresholded = hard pixels */
  var TX = {}, fontOK = false;
  function tImg(s, size, fill, ol, edge) {
    var key = s + '|' + size + '|' + fill + '|' + ol + '|' + edge; if (TX[key]) return TX[key];
    var f = size + "px 'Jersey 25'", c = cv(10, 10), g = c.getContext('2d'); g.font = f; var w = Math.ceil(g.measureText(s).width) + 8, h = Math.ceil(size * 1.15) + 8;
    c.width = w; c.height = h; g = c.getContext('2d'); g.font = f; g.textBaseline = 'top'; g.fillStyle = '#000'; g.fillText(s, 4, 3);
    var d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h), i, x, y; for (i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] > 120 ? 1 : 0;
    var o = cv(w, h), og = o.getContext('2d'), id = og.createImageData(w, h), od = id.data, F = hx(fill), O = hx(ol || C.INK), E = edge ? hx(edge) : null, th = size >= 18 ? 2 : 1;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var p = y * w + x, q = p * 4;
      if (m[p]) { var top = E && (y < 1 || !m[p - w] || (y > 1 && !m[p - 2 * w] && size >= 18)); var col = top ? E : F; od[q] = col[0]; od[q + 1] = col[1]; od[q + 2] = col[2]; od[q + 3] = 255; continue; }
      var near = false; for (var dy = -th; dy <= th && !near; dy++) for (var dx = -th; dx <= th; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) { near = true; break; } }
      if (near) { od[q] = O[0]; od[q + 1] = O[1]; od[q + 2] = O[2]; od[q + 3] = 255; } }
    og.putImageData(id, 0, 0); var b = { c: o, w: w, h: h }; TX[key] = b; return b; }
  function text(s, x, y, size, fill, ol, edge, al) { var b = tImg(s, size, fill, ol, edge); if (al !== undefined && al <= 0) return b; U.globalAlpha = al === undefined ? 1 : clamp(al, 0, 1); U.drawImage(b.c, R(x - b.w / 2), R(y)); U.globalAlpha = 1; return b; }

  /* ================================================ THE CHEST (swappable). A flat-2D pixel KRAKEN'S CHEST: black pearl-shell barrel, a scallop lid,
     two plum tentacle bands whose suckers glow in the CURRENT RARITY, a hooked beak lock (pattern from chest/kraken.js, brief 101), a pearl in a
     nacre rosette, a coral crown. 3 tones per material + 1 highlight, 1-art-px dark outline. Baked once; per frame only blits + coloured layers. */
  var BEAK = ['....oooooo......', '..oohhhlllooo...', '.ohhllllllmmmo..', 'ohllllllmmmmmdo.', 'olllllmmmmmmmddo', 'ollmmmmmmmmmmddo', 'olmmmmmmmmmmdddo', 'oommmmmmmmmmddro', '.ooooooooommddro', '.oNNNNNNooommdro', '.onnnnnnoo.omdro', '..onnnnoo..odrro', '...oooo...odrro.', '..........odro..', '.........odro...', '.........oro....', '.........oo.....'];
  var BEAKC = { o: '#000000', h: '#F4EEFF', l: '#4A3A68', m: '#22163A', d: '#0C0614', n: '#5A2A54', N: '#8A4A7A', r: '#5CF0D4' };
  var SH_D = '#0C0818', SH_M = '#1E1434', SH_L = '#3A2A5C', SH_H = '#E8B8E0', PL_D = '#4A1640', PL_M = '#7E2A52', PL_L = '#B04A60';
  var CK = null;
  function bakeChest() {
    var body = cv(100, 50), lid = cv(100, 62), bg = body.getContext('2d'), lg = lid.getContext('2d');
    var BO = 49, LO = 88;   // canvas row of local y = 0 (bottom of the chest): body rows = y + 49, lid rows = y + 88
    function B(x, y, w, h, c) { bg.fillStyle = c; bg.fillRect(x + 50, y + BO, w, h); }
    function L(x, y, w, h, c) { lg.fillStyle = c; lg.fillRect(x + 50, y + LO, w, h); }
    var y, x;
    for (y = -40; y <= -1; y++) { var u = (y + 40) / 39, hw = 34 + R(3 * Math.sin(PI * u)), line = (y + 40) % 9 === 8;
      B(-hw, y, 2 * hw, 1, line ? SH_D : SH_M); B(-hw, y, 4, 1, line ? SH_M : SH_L); B(hw - 6, y, 6, 1, SH_D);
      if (y >= -3) B(-hw, y, 2 * hw, 1, SH_D); }
    B(-35, -40, 62, 1, SH_L); B(-31, -37, 8, 1, SH_H); B(-34, -33, 1, 6, SH_H);
    [[-30, -6], [-26, -4], [29, -8], [32, -12], [-33, -13], [25, -4]].forEach(function (b) { B(b[0], b[1], 3, 2, '#6E6A76'); B(b[0], b[1], 1, 1, '#B8B2B0'); B(b[0] + 2, b[1] + 1, 1, 1, '#34303E'); });
    /* rosette + pearl */
    function E(g, ox, oy, cx, cy, r, c) { g.fillStyle = c; for (var dy = -R(r); dy <= R(r); dy++) { var w = R(r * Math.sqrt(Math.max(0, 1 - dy * dy / (r * r)))); if (w > 0) g.fillRect(cx + 50 - w, cy + oy + dy, 2 * w, 1); } }
    for (var p = 0; p < 9; p++) { var an = p / 9 * PI * 2 - PI / 2; E(bg, 0, BO, R(Math.cos(an) * 10), R(-19 + Math.sin(an) * 10), 3.4, '#2E3450'); E(bg, 0, BO, R(Math.cos(an) * 10) - 1, R(-19 + Math.sin(an) * 10) - 1, 2.2, '#5A7486'); B(R(Math.cos(an) * 10) - 2, R(-19 + Math.sin(an) * 10) - 2, 1, 1, '#A8C0C8'); }
    E(bg, 0, BO, 0, -19, 8, '#2E3450'); E(bg, 0, BO, 0, -19, 7, '#8E98B4'); E(bg, 0, BO, -1, -20, 5.4, '#D2CAD2'); E(bg, 0, BO, -2, -21, 2.6, '#FFF2EC');
    B(3, -14, 3, 1, '#F08CB8'); B(5, -16, 1, 2, '#F08CB8'); B(-6, -24, 2, 1, '#5CD4CC'); B(-6, -23, 1, 2, '#5CD4CC');
    /* the tentacle bands on the body, curling into the feet */
    function band(g, F, y0, y1) { [-24, 24].forEach(function (bx) { for (var yy = y0; yy <= y1; yy++) { var wob = R(Math.sin(yy * 0.45) * 0.6); F(bx - 4 + wob, yy, 2, 1, PL_L); F(bx - 2 + wob, yy, 4, 1, PL_M); F(bx + 2 + wob, yy, 3, 1, PL_D); } }); }
    band(bg, B, -40, -11);
    [-24, 24].forEach(function (bx) { var sd = bx < 0 ? -1 : 1, cx0 = bx + sd * 7, cy0 = -7;
      for (var i = 0; i <= 26; i++) { var uu = i / 26, a = -PI / 2 - sd * PI / 2 + sd * uu * 5.2, rr = 7 * (1 - uu * 0.6), xx = cx0 + Math.cos(a + PI) * rr * sd, yy2 = cy0 + Math.sin(a) * rr * 0.9, r2 = lerp(4.4, 1.4, uu);
        E(bg, 0, BO, R(xx) + 1, R(yy2) + 1, r2, PL_D); E(bg, 0, BO, R(xx), R(yy2), r2 * 0.8, PL_M); if (r2 > 2.5) B(R(xx - r2 * 0.4), R(yy2 - r2 * 0.4), 2, 1, PL_L); } });
    /* the lid: a scallop dome on the seam (y = -40), ribs fanning from the hinge */
    for (y = -65; y <= -41; y++) { var dy0 = (y + 40) / 25, w0 = 39 * Math.sqrt(Math.max(0, 1 - dy0 * dy0));
      for (x = -R(w0); x < R(w0); x++) { var a2 = Math.atan2(x, -(y + 40) * 1.6), rib = Math.floor((a2 + PI / 2) / (PI / 12)) % 2 === 0, c2 = rib ? SH_M : SH_L;
        if (x > w0 - 6) c2 = SH_D; if (y < -61 && x < 8) c2 = SH_L; if (y === -41 || y === -42) c2 = ((x + 40) % 8 < 4) ? SH_L : SH_D; L(x, y, 1, 1, c2); } }
    L(-22, -61, 10, 1, SH_H); L(-30, -57, 1, 4, SH_H);
    for (x = -38; x < 38; x += 8) L(x, -40, 4, 1, SH_L);   // the wavy lip hangs over the seam
    band(lg, L, -60, -41);
    /* coral crown */
    [[-15, 11, -1], [-8, 15, -1], [0, 19, 0], [8, 15, 1], [15, 11, 1]].forEach(function (b) { var bx = b[0], by = -64 + Math.abs(bx) * 0.12, n = b[1], ln = b[2];
      for (var i = 0; i < n; i++) { var xx = R(bx + ln * i / 4); L(xx - 1, R(by - i), 1, 1, '#FF8A60'); L(xx, R(by - i), 1, 1, '#D84A40'); L(xx + 1, R(by - i), 1, 1, '#962030'); }
      var tx = R(bx + ln * n / 4); L(tx - 1, R(by - n - 1), 3, 2, '#FF8A60'); var mid = R(by - n * 0.55), sd = bx === 0 ? 1 : ln; L(R(bx + ln * n * 0.55 / 4) + sd * 2, mid, 2, 1, '#D84A40'); L(R(bx + ln * n * 0.55 / 4) + sd * 3, mid - 1, 2, 1, '#D84A40'); L(R(bx + ln * n * 0.55 / 4) + sd * 4, mid - 3, 2, 2, '#FF8A60'); });
    /* the beak lock over the seam */
    for (var j = 0; j < BEAK.length; j++) for (var i2 = 0; i2 < BEAK[j].length; i2++) { var ch = BEAK[j][i2]; if (BEAKC[ch]) L(-8 + i2, -48 + j, 1, 1, BEAKC[ch]); }
    outline(body); outline(lid);
    var suckB = [], suckL = []; [-24, 24].forEach(function (bx) { [-36, -30, -24, -18, -13].forEach(function (yy, i) { suckB.push([bx - 1 + (i % 2), yy]); }); [-57, -51, -46].forEach(function (yy, i) { suckL.push([bx - 1 + (i % 2), yy]); }); });
    CK = { body: body, lid: lid, BO: BO, LO: LO, suckB: suckB, suckL: suckL, sil: {}, rim: {} };
  }
  function outline(c) { var g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, m = new Uint8Array(w * h), i, x, y; for (i = 0; i < w * h; i++) m[i] = a[i * 4 + 3] > 0 ? 1 : 0;
    var I = hx(C.INK); for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var p = y * w + x; if (m[p]) continue; if ((x > 0 && m[p - 1]) || (x < w - 1 && m[p + 1]) || (y > 0 && m[p - w]) || (y < h - 1 && m[p + w])) { a[p * 4] = I[0]; a[p * 4 + 1] = I[1]; a[p * 4 + 2] = I[2]; a[p * 4 + 3] = 255; } }
    g.putImageData(d, 0, 0); }
  /* a silhouette (impact frames) or a rim (the outline ring in a colour), baked once per colour */
  function tinted(src, col, rimOnly) { var c = cv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0);
    if (rimOnly) { var d = g.getImageData(0, 0, c.width, c.height), a = d.data, I = hx(C.INK); for (var i = 0; i < a.length; i += 4) if (!(a[i] === I[0] && a[i + 1] === I[1] && a[i + 2] === I[2])) a[i + 3] = 0; g.putImageData(d, 0, 0); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function chestSil(col) { var k = col; if (!CK.sil[k]) CK.sil[k] = { b: tinted(CK.body, col), l: tinted(CK.lid, col) }; return CK.sil[k]; }
  function chestRim(col) { var k = col; if (!CK.rim[k]) CK.rim[k] = { b: tinted(CK.body, col, true), l: tinted(CK.lid, col, true) }; return CK.rim[k]; }
  function chestDraw(g, bx, by, t, s) {
    bx = R(bx); by = R(by); var lid = R(s.lid || 0), col = s.col || C.TEAL;
    if (s.sil) { var S = chestSil(s.sil); g.drawImage(S.b, bx - 50, by - CK.BO); g.drawImage(S.l, bx - 50, by - CK.LO - lid); return; }
    g.drawImage(CK.body, bx - 50, by - CK.BO);
    if (lid > 0) { g.fillStyle = '#120818'; g.fillRect(bx - 34, by - 41 - lid, 68, lid + 1); g.fillStyle = col; g.fillRect(bx - 32, by - 41 - R(lid * 0.6), 64, R(lid * 0.6) + 1); g.fillStyle = mix(col, '#FFFFFF', 0.45); g.fillRect(bx - 26, by - 41 - R(lid * 0.3), 52, R(lid * 0.3) + 1); }
    else if (s.seam > 0) { g.fillStyle = rgba(col, s.seam); g.fillRect(bx - 33, by - 41, 66, 1); if (s.seam > 0.6) { g.fillStyle = rgba(mix(col, '#FFFFFF', 0.5), (s.seam - 0.6) * 2); g.fillRect(bx - 20, by - 41, 40, 1); } }
    if (!s.noLid) g.drawImage(CK.lid, bx - 50, by - CK.LO - lid);
    if (s.rim > 0) { var Rm = chestRim(col); g.globalAlpha = clamp(s.rim, 0, 1); g.drawImage(Rm.b, bx - 50, by - CK.BO); if (!s.noLid) g.drawImage(Rm.l, bx - 50, by - CK.LO - lid); g.globalAlpha = 1; }
    var sc = s.suck || col, hi = mix(sc, '#FFFFFF', 0.55), dk = mix(sc, '#000000', 0.45);
    function suck(p, dy, i) { var on = 0.6 + 0.4 * Math.sin(t / 180 - i * 0.7); g.fillStyle = dk; g.fillRect(bx + p[0] - 1, by + p[1] + dy - 1, 3, 3); g.fillStyle = on > 0.5 ? sc : mix(sc, '#000000', 0.25); g.fillRect(bx + p[0], by + p[1] + dy - 1, 2, 2); g.fillStyle = hi; g.fillRect(bx + p[0], by + p[1] + dy - 1, 1, 1); }
    CK.suckB.forEach(function (p, i) { suck(p, 0, i); }); if (!s.noLid) CK.suckL.forEach(function (p, i) { suck(p, -lid, i + 5); });
    if (s.crack > 0) { g.fillStyle = C.TEAL; var n = R(30 * s.crack); for (var i = 0; i < n; i++) g.fillRect(bx - 15 + i, by - 41 + ((i * 7) % 3 === 0 ? -1 : 0), 1, 1); g.fillStyle = C.FOAM; if (s.crack > 0.5) g.fillRect(bx - 4, by - 41, 6, 1);
      if (s.crack2 > 0) { g.fillStyle = C.TEAL; var m = R(16 * s.crack2); for (var k = 0; k < m; k++) g.fillRect(bx + 12 + ((k >> 1) % 2 ? 1 : 0) * (k % 3 - 1), by - 42 - lid - k, 1, 1); } }
    var pu = 0.5 + 0.5 * Math.sin(t / 260), gl = R(1 + 2 * pu * (s.glint === undefined ? 1 : s.glint)); g.fillStyle = 'rgba(255,250,240,0.9)'; g.fillRect(bx - 4 - gl, by - 22, 2 * gl + 1, 1); g.fillRect(bx - 4, by - 22 - gl, 1, 2 * gl + 1);
  }
  window.K4CHEST = { draw: function (g, bx, by, t, s) { chestDraw(g, bx, by, t, s); }, w: 80, h: 88 };

  /* ================================================ THE WORLD STATE: what the sky, sea, ship and kraken are doing at t (cumulative per rung) */
  function W(t) {
    var A = AC(t), k = lv(t), w = { A: A, t: t, k: k, rc: rcol(k) };
    var wind = 1 - eio(seg(t, 300, 2000)); if (k >= 2) wind = 0.35 * eo(seg(t, RUNGS[2].t, RUNGS[2].t + 600)); if (k >= 3) wind = lerp(0.35, 0.55, seg(t, RUNGS[3].t, RUNGS[3].t + 500)); if (k >= 4) wind = 0.7;
    if (t >= 22000) wind = lerp(0.7, 1.35, seg(t, 22000, 24780)); if (k >= 5) wind = 1.5; if (t >= 30200) wind = lerp(1.5, 0.6, seg(t, 30200, 30800)); w.wind = wind;
    w.cloud = k >= 3 ? 0.45 * eo(seg(t, RUNGS[3].t, RUNGS[3].t + 900)) : 0; if (k >= 4) w.cloud = lerp(0.45, 0.6, seg(t, RUNGS[4].t, RUNGS[4].t + 600)); if (t >= 22000) w.cloud = lerp(0.6, 1, seg(t, 22000, 24000));
    w.swirl = t >= 22000 ? eio(seg(t, 22000, 24780)) : 0; if (t >= 30200) w.swirl = 1 + seg(t, 30200, 32000);
    w.blood = t >= 22200 ? eio(seg(t, 22200, 24700)) : 0; w.ecl = eio(seg(t, 30300, 30800)); w.gold = k >= 4 ? eo(seg(t, RUNGS[4].t, RUNGS[4].t + 500)) : 0;
    w.rain = k >= 5 ? eo(seg(t, RUNGS[5].t, RUNGS[5].t + 600)) : 0; if (t >= 30200) w.rain = 1 - seg(t, 30200, 30800) * 0.4;
    var lb = 0.022; if (k >= 4) lb = lerp(0.022, 0.075, eo(seg(t, RUNGS[4].t - 120, RUNGS[4].t + 300))); if (k >= 5) lb = lerp(0.075, 0.09, seg(t, RUNGS[5].t, RUNGS[5].t + 400)); if (t >= 30200) lb = lerp(0.09, 0.125, eo(seg(t, 30200, 31400))); w.letter = lb;
    w.rock = 0; if (k >= 3) w.rock = R(Math.sin(A / 700)); if (t >= 22800) w.rock = R(Math.sin(A / 520) * lerp(1, 2, seg(t, 22800, 24780))); if (k >= 5) w.rock = R(Math.sin(A / 480) * 3); if (t >= 30200) w.rock = R(lerp(0, 7, eio(seg(t, 30200, 30800))) + Math.sin(A / 400) * 2);
    w.lantern = k >= 0 ? w.rc : '#D8A050'; if (t >= 30200 && k < 6) w.lantern = mix(C.MYTHICAL, C.NAVY, seg(t, 30200, 30700));
    w.tips = t >= 22200 && t < 30600 ? eo(seg(t, 22200, 23600)) : 0; if (t >= 30200) w.tips = 1 - seg(t, 30200, 30600);
    w.drain = seg(t, 30200, 30760) * (t < 30900 ? 1 : 0); w.mael = t >= 30900 ? eo(seg(t, 30900, 32300)) : 0;
    w.tilt = t >= 30500 ? lerp(0, 3.2, eio(seg(t, 30500, 31600))) + (t > 31600 ? Math.sin((A - 31600) / 900) * 0.8 : 0) : 0;
    w.deepglow = t >= 27200 ? eo(seg(t, 27200, 30000)) : 0;
    return w; }

  /* the chest's place and look at t (world px, bottom-centre) */
  function chestPose(t, w) {
    var p = { x: CHX, y: CHY, vis: true, lid: 0, seam: 0, rim: 0, col: w.rc, shake: 0, crack: 0, crack2: 0 };
    if (t < 7400) { p.vis = false; return p; }
    if (t < 10900) { var a = armAt(t, w); p.x = a.cx; p.y = a.cy; p.vis = a.chestVis; p.col = C.TEAL; p.rim = 0; return p; }
    var k = w.k, hov = 0;
    if (k >= 3) hov = 10 * eo(seg(t, RUNGS[3].t - 150, RUNGS[3].t + 350)); if (k >= 4) hov = lerp(10, 16, eo(seg(t, RUNGS[4].t, RUNGS[4].t + 400))); if (k >= 5) hov = lerp(16, 20, eo(seg(t, RUNGS[5].t, RUNGS[5].t + 400)));
    hov += k >= 3 ? Math.sin(w.A / 400) * 1.2 : 0; if (t >= 26700 && t < 30800) hov = 20;
    if (t >= 30300) hov = lerp(20, 2, eio(seg(t, 30300, 30750)));   // the drop: the sea pulls the chest down with it
    if (t >= 31100) hov = lerp(2, 150, eio(seg(t, 31100, 33000)));   // the column lifts it out of the eye
    p.y = CHY - R(hov) + (t >= 30200 ? w.rock : 0);
    /* the seam's light: the charges pull light into the seams; each rung leaves it brighter */
    var ch = chargeAt(t); p.seam = k >= 0 ? 0.45 + 0.08 * k : 0; if (ch) p.seam = Math.max(p.seam, 0.3 + 0.7 * ch.u);
    p.rim = k >= 0 ? 0.35 + 0.1 * k + (ch ? 0.4 * ch.u : 0) : 0;
    if (k >= 2) p.lid = R(lerp(0, 2, eo(seg(t, RUNGS[2].t, RUNGS[2].t + 200))) + (k >= 3 ? 1 : 0) + (k >= 4 ? 1 : 0) + (k >= 5 ? 1 : 0));
    if (ch && ch.i >= 1) { var tr = ch.i >= 5 ? lerp(1, 2.4, ch.u) : 1; p.shake = R(Math.sin(t / 22) * tr * (ch.u > 0.3 ? 1 : 0)); if (ch.i >= 2 && R(t / 90) % 3 === 0) p.lid += 1; }
    if (t >= 27200 && t < 30800) { p.shake = (Math.floor(AC(t) / 40) % 2 ? 1 : -1) * (t > 29000 ? 1 : 0); p.crack = eo(seg(t, 28400, 29200)); p.crack2 = eo(seg(t, 29600, 30300)); }
    if (t >= 30200 && t < 30900) { p.col = mix(C.MYTHICAL, C.NAVY, seg(t, 30200, 30700)); p.rim = 0.4; }
    if (k >= 6) { p.col = C.TEAL; p.rim = 1; p.lid = 3; }
    if (t >= 34800) { var b = [[35000, 2], [35500, 4], [35950, 7]], L = 3; b.forEach(function (q) { if (t >= q[0]) L = lerp(L, q[1], eo(seg(t, q[0], q[0] + 120))); }); p.lid = R(L) + (t > 35000 && t < 36050 ? (R(t / 50) % 2) : 0); }
    if (t >= 36150) { p.lid = 0; p.open = seg(t, 36150, 36600); p.flyT = t - 36150; }
    return p; }
  /* S7 THE HELD BREATH: pulses from the beak lock come faster (500 -> 120 ms), the seam leaks pale light, drops fall from the lid's lip */
  var PULSES = (function () { var a = [], t = 13950, d = [560, 480, 400, 330, 270, 220, 180, 150, 125, 110]; d.forEach(function (x) { a.push(t); t += x; }); return a; })();
  function breath(t, w, p) { var bx = p.x - CX, by = p.y - CY, ly = by - 46, A = w.A;
    PULSES.forEach(function (pt, i) { var dt = t - pt; if (dt < 0 || dt > 520) return; var u = dt / 520, r = 6 + u * (30 + i * 3); ring(bx, ly + 6, r, r * 0.8, 1, rgba(i > 6 ? C.COMMON : C.TEAL, (1 - u) * 0.9)); if (dt < 60) glow(bx, ly + 6, 14, 10, 2, C.COMMON, 0.12); });
    for (var d = 0; d < 6; d++) { var per = 900 + hash(d, 7) * 700, ph = ((t - 13800) / per + hash(d, 8)) % 1, dx = bx - 34 + R(hash(d, 9) * 68), dy = by - 40 + R(ph * ph * 60); if (ph < 0.15) { G.fillStyle = '#5CF0D4'; G.fillRect(dx, by - 41, 1, 1); continue; } G.fillStyle = '#8AE8E0'; G.fillRect(dx, dy, 1, 2); G.fillStyle = C.FOAM; G.fillRect(dx, dy, 1, 1); }
    var dtc = t - RUNGS[0].t; if (dtc >= 0 && dtc < 900) { for (var m = 0; m < 2; m++) { var rr = 10 + (dtc - m * 100) * 0.16; if (rr > 8) ring(bx, by - 40, rr, rr * 0.8, 2, rgba(C.COMMON, 1 - dtc / 900)); } if (dtc < 70) ring(bx, by - 40, 16 + dtc * 0.3, 13 + dtc * 0.25, 1, '#FFFFFF');
      for (var s2 = 0; s2 < 14; s2++) { var a2 = hash(s2, 79) * PI * 2, v = 0.05 + hash(s2, 78) * 0.06; G.fillStyle = C.COMMON; G.fillRect(R(bx + Math.cos(a2) * v * dtc), R(by - 40 + Math.sin(a2) * v * dtc * 0.8), 1, 1); } } }
  var CBEATS = (function () { var a = [], t = 27300, d = 900; while (t < 30700) { a.push(t); t += d; d = Math.max(160, d * 0.82); } return a; })();
  var MBEATS = (function () { var a = [], t = 22100, d = 640; while (t < 24780) { a.push(t); t += d; d = Math.max(110, d * 0.84); } return a; })();
  function beatAt(t, B) { var v = 0; B.forEach(function (bt) { var d = t - bt; if (d >= 0 && d < 300) v = Math.max(v, Math.exp(-d / 90)); }); return v; }
  function chargeAt(t) { for (var i = 0; i < CHARGE.length; i++) if (t >= CHARGE[i][0] && t < CHARGE[i][1]) return { i: i, u: (t - CHARGE[i][0]) / (CHARGE[i][1] - CHARGE[i][0]), col: RUNGS[i].c }; return null; }

  /* ================================================ THE ARM: a cubic bezier + a cradle that holds the chest from BELOW (never hooked over the lid) */
  function bez3(P, u) { var v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; }
  function resample(pts, N) { var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var out = [], k = 1, tot = L[L.length - 1] || 1; for (i = 0; i < N; i++) { var s = tot * i / (N - 1); while (k < L.length - 1 && L[k] < s) k++; var a = (s - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]); out.push([lerp(pts[k - 1][0], pts[k][0], a), lerp(pts[k - 1][1], pts[k][1], a)]); } return out; }
  function armShape(name, c, A) {
    var sw = Math.sin(A / 600) * 9, P, tail = [];
    if (name === 'SUB') P = [[566, 268], [570, 262], [566, 258], [560, 256]];
    else if (name === 'RISE') P = [[566, 246], [626 + sw, 128], [c[0] + 120, c[1] + 40 - sw], [c[0] + 44, c[1] + 6]];
    else if (name === 'SET') P = [[556, 246], [572, 168 + sw], [470, 190], [c[0] + 44, c[1] + 6]];
    else P = [[556, 246], [570 + sw * 0.5, 182], [468, 200 + sw * 0.5], [394, 298]];
    var pts = []; for (var i = 0; i <= 30; i++) pts.push(bez3(P, i / 30));
    if (name === 'RISE' || name === 'SET') { tail = [[c[0] + 30, c[1] + 7], [c[0] + 10, c[1] + 8], [c[0] - 14, c[1] + 8], [c[0] - 34, c[1] + 6], [c[0] - 44, c[1] - 2], [c[0] - 46, c[1] - 12], [c[0] - 41, c[1] - 16], [c[0] - 38, c[1] - 12]]; }
    else { var cc = [P[3][0] - 6, P[3][1] - 2]; for (var j = 1; j <= 8; j++) { var a = -PI / 2 + j / 8 * 4.2, rr = 7 * (1 - j / 12); tail.push([cc[0] + Math.cos(a) * rr, cc[1] + Math.sin(a) * rr + 4]); } }
    return resample(pts.concat(tail), 72); }
  var HELD = [404, 104];
  function armAt(t, w) {
    var A = w.A, o = { cx: CHX, cy: CHY, chestVis: true, pts: null, vis: true };
    function mixS(a, b, u) { return a.map(function (p, i) { return [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]; }); }
    if (t < 7300) { o.vis = false; o.chestVis = false; return o; }
    if (t < 8700) { var u = eo(seg(t, 7300, 8700)), drop = (1 - u) * 230, c = [HELD[0] + (1 - u) * 40, HELD[1] + drop]; o.cx = c[0]; o.cy = c[1]; o.pts = armShape('RISE', c, A).map(function (q, i) { return [q[0], q[1] + (i < 30 ? drop * (1 - i / 30) * 0.15 : 0)]; }); o.chestVis = true; return o; }
    if (t < 9200) { var hs = seg(t, 8700, 9200); o.cx = HELD[0] + R(Math.sin(hs * PI) * 6); o.cy = HELD[1] - R(Math.sin(hs * PI) * 5) + R(Math.sin((t - 8700) / 120)); o.pts = armShape('RISE', [o.cx, o.cy], A); return o; }
    if (t < 10900) { var v = eio(seg(t, 9200, 10900)), c2 = [lerp(HELD[0], CHX, v), lerp(HELD[1], CHY, v)]; if (t > 10500) c2[1] = CHY - R(4 * (1 - seg(t, 10500, 10900))); o.cx = c2[0]; o.cy = c2[1]; o.pts = mixS(armShape('RISE', c2, A), armShape('SET', c2, A), v); return o; }
    var c3 = [CHX, CHY];
    if (t < 11500) { o.pts = armShape('SET', c3, A); return o; }
    if (t < 12200) { o.pts = mixS(armShape('SET', c3, A), armShape('REST', c3, A), eio(seg(t, 11500, 12200))); return o; }
    if (t >= 30200) { var q = eio(seg(t, 30200, 30800)); o.pts = mixS(armShape('REST', c3, A), armShape('SUB', c3, A), q); o.vis = q < 0.98; return o; }
    o.pts = armShape('REST', c3, A); return o; }
  /* the tube: ink, 3 tones, a highlight; suckers on the underside; pulse = a light travelling from the sea to the tip in the NEXT rarity colour */
  function tube(pts, r0, r1, o) {
    o = o || {}; var n = pts.length, Ls = [0], i; for (i = 1; i < n; i++) Ls.push(Ls[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); var tot = Ls[n - 1] || 1;
    var S = []; for (var s = 0; s <= tot; ) { var k = 1; while (k < n - 1 && Ls[k] < s) k++; var a = (s - Ls[k - 1]) / Math.max(1e-6, Ls[k] - Ls[k - 1]), x = lerp(pts[k - 1][0], pts[k][0], a), y = lerp(pts[k - 1][1], pts[k][1], a), u = s / tot, r = lerp(r0, r1, Math.pow(u, 0.8));
      S.push([x - CX, y - CY, r, u, pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]]); s += Math.max(1, r * 0.45); }
    if (o.flat) { S.forEach(function (q) { ell(q[0], q[1], q[2] + 1, q[2] + 1, o.flat); }); return; }
    S.forEach(function (q) { ell(q[0], q[1], q[2] + 1, q[2] + 1, '#14040E'); });
    S.forEach(function (q) { ell(q[0], q[1], q[2], q[2], o.dark || PL_D); });
    S.forEach(function (q) { ell(q[0] - q[2] * 0.2, q[1] - q[2] * 0.28, q[2] * 0.7, q[2] * 0.7, o.mid || PL_M); });
    S.forEach(function (q) { if (q[2] > 2.5) ell(q[0] - q[2] * 0.36, q[1] - q[2] * 0.48, q[2] * 0.3, q[2] * 0.3, o.light || PL_L); });
    var base = o.suck || '#5CF0D4';
    S.forEach(function (q, j) { if (j % 3 || q[2] < 2.2) return; var L = Math.hypot(q[4], q[5]) || 1, nx = -q[5] / L, ny = q[4] / L; if (ny < 0) { nx = -nx; ny = -ny; }
      var sx = R(q[0] + nx * q[2] * 0.75), sy = R(q[1] + ny * q[2] * 0.75), c = base;
      if (o.pulse) { var d = o.pulse.p - q[3]; if (d > 0 && d < 0.1) c = mix(o.pulse.col, '#FFFFFF', 0.4); else if (d >= 0.1) c = o.pulse.col; }
      if (o.sweep) c = q[3] < o.sweep.p ? o.sweep.col : c;
      G.fillStyle = '#021A18'; G.fillRect(sx - 1, sy - 1, 3, 3); G.fillStyle = c; G.fillRect(sx, sy - 1, 2, 2); });
    if (o.pulse && o.pulse.p > 0 && o.pulse.p < 1) { var k2 = Math.min(S.length - 1, Math.floor(o.pulse.p * S.length)), q2 = S[k2]; glow(q2[0], q2[1], q2[2] * 2.4, q2[2] * 2.4, 3, o.pulse.col, 0.22); }
  }

  /* ================================================ LAYERS */
  var SKYB = [['#1C2848', 6], ['#16213E', 8], ['#121B34', 12], ['#0E152A', 18], ['#0B1122', 28], ['#080D1A', 46], ['#060913', 3000]];
  function sky(w, o) {
    var y = HOR - CY; for (var i = 0; i < SKYB.length; i++) { var h = SKYB[i][1], c = SKYB[i][0]; if (w.blood > 0) c = mix(c, i < 3 ? '#4A0A1E' : '#22060E', w.blood * (i < 3 ? 0.8 : 0.6)); if (w.drain > 0 || w.k >= 6) c = mix(c, i < 2 ? '#0E2A3A' : C.NAVY, Math.max(w.drain, w.k >= 6 ? 1 : 0)); fr(0, y - h, VW, h, c); y -= h; if (y < 0) break; }
    /* stars (parallax 0.25), twinkling; covered by clouds later */
    var sc = 1 - clamp(w.cloud * 0.9, 0, 0.85);
    for (var s = 0; s < 160; s++) { var sx = ((hash(s, 1) * 1100 - CX * 0.25) % 1100 + 1100) % 1100 - 200, sy = HOR - 14 - hash(s, 2) * 520 - CY * 0.3; if (sx < 0 || sx >= VW || sy < 0 || sy >= HOR - CY - 4) continue;
      var tw = 0.5 + 0.5 * Math.sin(w.A / (300 + hash(s, 3) * 900) + s), al = (0.35 + 0.65 * tw) * sc; if (hash(s, 4) > 0.85) { G.fillStyle = rgba('#DDE6FF', al); G.fillRect(R(sx) - 1, R(sy), 3, 1); G.fillRect(R(sx), R(sy) - 1, 1, 3); } else { G.fillStyle = rgba('#AAB8E0', al); G.fillRect(R(sx), R(sy), 1, 1); } }
    /* LEGENDARY: shooting stars cross the sky */
    if (w.k >= 4 && w.k < 5) for (var m = 0; m < 3; m++) { var ph = ((w.A - RUNGS[4].t + m * 610) % 1300) / 1300; if (ph > 0.45) continue; var u = ph / 0.45, x0 = VW * (0.15 + 0.3 * m) + u * 120, y0 = 6 + m * 9 + u * 30; for (var j = 0; j < 12; j++) { G.fillStyle = rgba(C.LEGENDARY, (1 - j / 12) * (1 - u)); G.fillRect(R(x0 - j * 3), R(y0 - j * 0.75), 2, 1); } }
  }
  function moon(w, m) {
    if (!m) return; var x = R(m.x), y = R(m.y), r = m.r, A = w.A;
    var halo = w.blood > 0.5 ? C.MYTHICAL : w.gold > 0 ? C.LEGENDARY : '#AFC2E8'; if (w.k >= 6 || w.ecl > 0.5) halo = C.TEAL;
    glow(x, y, r * 2.6, r * 2.6, 4, halo, 0.045 + 0.03 * w.gold + 0.04 * w.blood);
    if (w.gold > 0 && w.blood < 0.6) { ring(x, y, r + 5 + R(Math.sin(A / 300)), r + 5 + R(Math.sin(A / 300)), 1, rgba(C.LEGENDARY, 0.7 * w.gold)); ring(x, y, r + 9, r + 9, 1, rgba(C.LEGENDARY, 0.3 * w.gold)); }
    ell(x, y, r + 1, r + 1, '#9AA6C4'); ell(x, y, r, r, '#E8ECF4'); ell(x + R(r * 0.25), y + R(r * 0.2), r * 0.72, r * 0.72, '#D2D8E8');
    [[-0.3, -0.25, 0.22], [0.35, 0.1, 0.16], [-0.05, 0.45, 0.13], [0.15, -0.45, 0.1]].forEach(function (c) { ell(x + R(c[0] * r), y + R(c[1] * r), c[2] * r, c[2] * r, '#BAC2D6'); });
    if (w.blood > 0) {   /* the blood moon creeps in from the right edge */
      var edge = lerp(r + 2, -r - 2, w.blood); G.fillStyle = '#C8183E'; for (var dy = -r; dy <= r; dy++) { var hw = R(r * Math.sqrt(Math.max(0, 1 - dy * dy / (r * r)))), xa = Math.max(-hw, R(edge + Math.abs(dy) * 0.3)); if (hw - xa > 0) G.fillRect(x + xa, y + dy, hw - xa, 1); }
      if (w.blood > 0.95) { ell(x + R(r * 0.25), y + R(r * 0.2), r * 0.6, r * 0.6, '#9A0E30'); ell(x - R(r * 0.3), y - R(r * 0.3), r * 0.25, r * 0.25, '#FF5A80'); } }
    if (w.ecl > 0) { var ex = R(lerp(x - r * 2.4, x, w.ecl)); ell(ex, y, r + 1, r + 1, C.NAVY); if (w.ecl > 0.9) { ring(x, y, r + 3, r + 3, 2, C.TEAL); ring(x, y, r + 1, r + 1, 1, C.FOAM); for (var b = 0; b < 8; b++) { var a = b / 8 * PI * 2 + A / 900; ray(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), a, 0.12, r * 1.6, C.TEAL, 0.8); } } }
  }
  function clouds(w, m) {
    if (w.cloud <= 0) return; var n = R(10 * w.cloud) + 2, mx = m ? m.x : VW * 0.7, my = m ? m.y : 30;
    for (var i = 0; i < n; i++) { var bx = ((hash(i, 11) * (VW + 300) + w.A * (0.006 + 0.01 * w.wind) * (1 + hash(i, 12))) % (VW + 300)) - 150, by = (HOR - CY) * (0.12 + 0.55 * hash(i, 13)), L = 30 + hash(i, 14) * 70;
      if (w.swirl > 0 && m) { var a0 = Math.atan2(by - my, bx - mx), d0 = Math.hypot(bx - mx, by - my), a = a0 + w.swirl * (1.2 + w.A * 0.0004), d = lerp(d0, 18 + d0 * 0.45, Math.min(1, w.swirl)); bx = mx + Math.cos(a) * d * 1.6; by = my + Math.sin(a) * d * 0.55; }
      var lit = w.k >= 6 ? C.DTEAL : w.blood > 0.2 ? mix('#2A3450', '#B0203E', w.blood) : mix('#2A3450', w.rc, 0.25), body = w.k >= 6 ? '#0A1A2A' : w.blood > 0.2 ? mix('#141A2C', '#3A0816', w.blood) : '#141A2C';
      ell(bx, by, L * 0.5, 5, body); ell(bx - L * 0.15, by - 3, L * 0.3, 4, body); fr(bx - L * 0.45, by - 5, L * 0.5, 1, lit); fr(bx - L * 0.25, by - 7, L * 0.3, 1, lit); }
  }
  function sea(w, m) {
    var y0 = HOR - CY, y1 = RAIL - CY + 4, A = w.A, wind = w.wind;
    for (var y = y0; y < y1; y++) { var d = (y - y0) / (y1 - y0), c = d < 0.08 ? '#16223E' : d < 0.3 ? '#0E1830' : d < 0.6 ? '#0A1428' : '#081022';
      if (w.blood > 0 && w.k < 6) c = mix(c, d < 0.3 ? '#3A0A1C' : '#22060F', w.blood * 0.85); if (w.k >= 6) c = mix(c, C.NAVY, 0.6); if (w.deepglow > 0 && w.t < 30900) c = mix(c, d > 0.5 ? '#0F6A70' : C.DTEAL, w.deepglow * clamp(d * 1.6 - 0.1 + w.deepglow * 0.5, 0, 1) * 0.9); if (w.drain > 0) c = mix(c, C.NAVY, w.drain); fr(0, y, VW, 1, c); }
    if (w.deepglow > 0 && w.t < 30900) CBEATS.forEach(function (bt, i) { var dd = w.t - bt; if (dd < 0 || dd > 1400) return; var uu = dd / 1400; ring(CHX - CX, RAIL - CY - 3, 20 + uu * (160 + i * 10), 3 + uu * 10, 1, rgba(i % 2 ? C.TEAL : C.FOAM, (1 - uu) * 0.9)); });
    /* a far ship on the horizon: it gives the sea its size */
    var fx = 150 - CX * 0.35, fy = HOR - CY; if (fx > -60 && fx < VW + 60) { var sc0 = w.drain > 0.5 || w.k >= 6 ? C.NAVY : '#070A14'; fr(fx - 22, fy - 4, 44, 4, sc0); fr(fx - 18, fy - 6, 34, 2, sc0); fr(fx - 8, fy - 30, 1, 26, sc0); fr(fx + 6, fy - 24, 1, 20, sc0); poly([[fx - 7, fy - 28], [fx + 1, fy - 22], [fx - 7, fy - 12]], sc0); poly([[fx + 7, fy - 22], [fx + 14, fy - 16], [fx + 7, fy - 9]], sc0);
      G.fillStyle = rgba('#FFC870', 0.5 + 0.3 * Math.sin(A / 400)); G.fillRect(R(fx) - 12, fy - 3, 1, 1); G.fillRect(R(fx) + 4, fy - 3, 1, 1); }
    /* the moon's road on the water: a mirror when the wind is dead, broken when it blows; it takes the moon's colour */
    if (m && m.x > -20 && m.x < VW + 20) { var rc = w.k >= 6 ? C.TEAL : w.blood > 0.5 ? '#FF4A70' : w.gold > 0 ? mix('#C8D4EC', C.LEGENDARY, w.gold) : '#C8D4EC'; if (w.drain > 0.6) rc = C.TEAL;
      for (var yy = y0 + 1; yy < y1; yy++) { var dd = (yy - y0) / (y1 - y0), hw = 1 + dd * 9 * (m.r / 20), off = Math.sin(yy * 1.7 + A / 260) * wind * 3 * dd, gap = hash(yy, Math.floor(A / 180)) < wind * 0.45;
        if (gap || (yy - y0) % 2) continue; var hw2 = R(hw * (0.55 + 0.45 * Math.abs(Math.sin(yy * 0.9 + A / (wind < 0.05 ? 2400 : 300))))); G.fillStyle = rgba(rc, 0.7 - dd * 0.3); G.fillRect(R(m.x - hw2 + off), yy, Math.max(1, 2 * hw2), 1); } }
    /* glints: still when the wind is dead; they take the rung's colour */
    var gc = w.k >= 0 ? mix('#4A6090', w.rc, 0.7) : '#4A6090'; if (w.blood > 0.5 && w.k < 6) gc = '#FF5A80';
    for (var i = 0; i < 90; i++) { var row = y0 + 2 + Math.floor(hash(i, 21) * (y1 - y0 - 4)), d2 = (row - y0) / (y1 - y0), sp = (0.004 + 0.02 * d2) * (0.3 + wind), x = ((hash(i, 22) * (VW + 80) + A * sp - CX * (0.4 + 0.6 * d2)) % (VW + 80) + VW + 80) % (VW + 80) - 40, L = R(2 + d2 * 7);
      var al = wind < 0.05 ? 0.25 : (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(A / 200 + i))) ; G.fillStyle = rgba(gc, al); G.fillRect(R(x), row, L, 1); if (wind > 0.9 && hash(i, 23) > 0.6) { G.fillStyle = rgba('#DCE8FF', 0.5); G.fillRect(R(x) + 1, row - 1, R(L / 2), 1); } }
  }
  /* waves that rise past the rail (MYTHICAL): crests in front of the sky, behind the rail */
  function bigWaves(w) { if (w.k < 5 && !(w.t >= 23600 && w.t < 24900)) return; var amp = w.k >= 5 ? 1 : seg(w.t, 23600, 24780) * 0.5; if (w.t >= 30200) amp *= 1 - seg(w.t, 30200, 30700); if (amp <= 0) return;
    for (var i = 0; i < 7; i++) { var ph = (w.A / 1400 + hash(i, 31)) % 1, x = ((hash(i, 32) * (VW + 200) + w.A * 0.03) % (VW + 200)) - 100, h = R(Math.sin(ph * PI) * (18 + 26 * hash(i, 33)) * amp), by = RAIL - CY + 2;
      if (h < 2) continue; var c = w.blood > 0.5 && w.k < 6 ? '#3A0A1E' : '#0E1A34', lc = w.k >= 6 ? C.TEAL : w.blood > 0.5 ? '#FF2E63' : '#5A78B0';
      poly([[x - 40, by], [x - 6, by - h], [x + 10, by - h + 3], [x + 40, by]], c); fr(x - 6, by - h, 16, 1, lc); fr(x - 12, by - h + 4, 8, 1, rgba(lc, 0.6));
      for (var s = 0; s < 6; s++) { var sp = ((w.A / 500 + s / 6 + hash(i, s)) % 1); fr(x + (s - 3) * 4, by - h - sp * 14, 2, 1, rgba('#F4D8E4', 1 - sp)); } } }
  function eye(w, x, y, open, col) {   /* the kraken's eye lying in the far water */
    if (open <= 0) return; var X = R(x - CX), Y = R(y - CY), rx = 34, ry = Math.max(1, 7 * open); col = col || C.TEAL;
    glow(X, Y, rx * 1.8, ry * 2.4 + 4, 3, col, 0.08 * open);
    ell(X, Y, rx + 2, ry + 1, '#020A0C'); ell(X, Y, rx, ry, mix(col, '#000000', 0.55)); ell(X, Y - 1, rx * 0.86, ry * 0.75, mix(col, '#000000', 0.2)); ell(X - 4, Y - 2, rx * 0.45, ry * 0.4, col);
    if (ry > 2) { fr(X - 1, Y - ry + 1, 3, 2 * ry - 2, '#020406'); fr(X - 2, Y - R(ry * 0.4), 5, R(ry * 0.8), '#020406'); fr(X - 6, Y - R(ry * 0.5), 2, 1, C.FOAM); }
    ell(X, Y + ry + 2, rx * 0.9, 1, rgba(col, 0.3)); }
  /* far tentacle tips around the ship (the sea answers MYTHICAL) */
  function tips(w) { if (w.tips <= 0) return; var A = w.A;
    for (var i = 0; i < 6; i++) { var bx = 40 + i * 108 + R(hash(i, 41) * 30), leap = w.k >= 5 ? 1 + 0.6 * Math.exp(-Math.max(0, w.t - RUNGS[5].t) / 500) : 1, h = (40 + hash(i, 42) * 60) * w.tips * leap * (0.7 + 0.3 * Math.sin(A / 500 + i)), pts = [];
      for (var j = 0; j <= 12; j++) { var u = j / 12; pts.push([bx + Math.sin(u * 3 + A / 400 + i) * 10 * u, RAIL + 6 - u * h]); }
      var sw = w.k >= 5 ? C.MYTHICAL : mix('#5CF0D4', C.MYTHICAL, seg(w.t, 22800, 24700)); if (w.t >= 27200) sw = mix(C.MYTHICAL, C.TEAL, w.deepglow);
      tube(pts, 6, 1.5, { suck: (R(A / 120 + i) % 3) ? sw : mix(sw, '#000000', 0.4) }); } }
  function rail(w) { var y = RAIL - CY + w.rock, x0 = -(CX % 14) - 14;
    fr(0, y + 4, VW, DECK - RAIL - 4, '#120B08');
    for (var x = x0; x < VW + 14; x += 14) { fr(x, y + 4, 3, DECK - RAIL - 4, '#2A1C14'); fr(x, y + 4, 1, DECK - RAIL - 4, '#46301F'); }
    fr(0, y, VW, 4, '#2E2018'); fr(0, y, VW, 1, '#5E4230'); fr(0, y + 3, VW, 1, '#1A0F0A'); fr(0, DECK - CY + w.rock - 2, VW, 2, '#1A0F0A'); }
  var PLANK = [6, 7, 8, 9, 10, 12, 13, 15, 17, 19, 22];
  function deck(w) { var y = DECK - CY + w.rock, i = 0;
    while (y < VH + 2) { var h = PLANK[Math.min(i, PLANK.length - 1)], c = i % 2 ? '#33241A' : '#3B2A1E'; if (w.drain > 0) c = mix(c, '#0E1424', w.drain * 0.7); if (w.k >= 6) c = mix(c, '#0E1A2A', 0.7);
      fr(0, y, VW, h, c); fr(0, y, VW, 1, '#1A0F0A'); fr(0, y + 1, VW, 1, rgba('#5A4030', 0.5));
      for (var j = 0; j < 8; j++) { var jx = ((hash(i, j) * 900 - CX * (1 + i * 0.04)) % 900 + 900) % 900 - 100; fr(jx, y + 1, 1, h - 1, '#1A0F0A'); }
      y += h; i++; } }
  function mast(w) { var x = MASTX - CX, A = w.A, rk = w.rock;
    fr(x, -400, 7, DECK - CY + 400 + rk, '#22160F'); fr(x, -400, 2, DECK - CY + 400 + rk, '#3A2618'); fr(x - 16, 26 - CY + rk, 46, 3, '#22160F');
    /* the sail: a canvas square sail under the yard; it hangs dead when the wind dies and fills as the rungs bring the wind back */
    var wd = clamp(w.wind, 0, 1.5), bul = 4 + 22 * wd, fl = Math.sin(A / 140) * 2 * Math.min(1, wd), top = 29 - CY + rk, bot = 146 - CY + rk, L = x - 12, Rr = x + 118;
    var lit = w.blood > 0.5 ? '#7A4A58' : w.k >= 6 ? '#2E5A66' : '#8A8272', mid = w.blood > 0.5 ? '#5A3242' : w.k >= 6 ? '#1E3E4A' : '#6A6458', dk = w.blood > 0.5 ? '#3A1C28' : w.k >= 6 ? '#122630' : '#46423C';
    var P = [], Q = [], n = 12, i; for (i = 0; i <= n; i++) { var u = i / n, yy = lerp(top + 2, bot, u), sg = Math.sin(u * PI); P.push([L + 6 - sg * 2, yy]); Q.push([Rr - 4 + sg * bul + (u > 0.7 ? fl * (u - 0.7) * 3 : 0), yy]); }
    var bottom = []; for (i = 0; i <= 10; i++) { var v = i / 10; bottom.push([lerp(Q[n][0], P[n][0], v), bot - Math.sin(v * PI) * (6 + bul * 0.3) + fl]); }
    poly(P.slice().reverse().concat([[L + 6, top], [Rr, top]]).concat(Q).concat(bottom.slice(1)), dk);
    poly([[L + 10, top + 2], [Rr - 8 + bul * 0.4, top + 2], [Rr - 8 + bul * 0.85, (top + bot) / 2], [Rr - 10 + bul * 0.5, bot - 14]].concat([[L + 12, bot - 18]]), mid);
    poly([[L + 14, top + 4], [x + 40 + bul * 0.3, top + 4], [x + 46 + bul * 0.5, (top + bot) / 2 - 10], [L + 16, (top + bot) / 2 + 6]], lit);
    for (i = 1; i < 6; i++) { var sx = L + 6 + i * 21; fr(sx + R(Math.sin(i) * bul * 0.15), top + 3, 1, bot - top - 16, rgba('#22201C', 0.55)); }
    fr(L - 4, top - 2, Rr - L + 10, 3, '#22160F'); fr(L - 4, top - 2, Rr - L + 10, 1, '#4A3426');
    line(x + 3, top - 40, Rr + 2, top, 1, '#1A120C'); line(x + 3, top + 2, L - 30, RAIL - CY + rk, 1, '#1A120C');
    /* the flag at the masthead */
    var fy = 6 - CY + rk; fr(x + 2, fy, 2, 20, '#22160F'); for (var k = 0; k < 14; k++) { var wv = R(Math.sin(A / 90 - k * 0.6) * 2 * Math.min(1, w.wind) + (1 - Math.min(1, w.wind)) * k * 0.6); fr(x + 4 + k, fy + wv, 1, 8, k % 5 === 4 ? '#E8E0D0' : '#1A1A22'); } }
  function lanterns(w) { [150, 520].forEach(function (lx, i) { var x = lx - CX, y = RAIL - 14 - CY + w.rock, sw = R(Math.sin(w.A / 500 + i) * (1 + w.wind * 2));
    fr(x, y + 10, 2, 6, '#22160F'); fr(x - 3 + sw, y, 8, 10, '#100A08'); fr(x - 2 + sw, y + 2, 6, 6, w.lantern); fr(x - 1 + sw, y + 3, 2, 2, mix(w.lantern, '#FFFFFF', 0.5));
    glow(x + 1 + sw, y + 5, 26, 18, 3, w.lantern, 0.07); }); }
  /* people (PEOPLE, 58 art px tall at k = 1) */
  var me = null, crew = [];
  function person(h, x, y, o) { if (!h) return; PEOPLE.draw(G, h, R(x - CX), R(y - CY), o); }
  function people(w) { var t = w.t, rk = w.rock, A = w.A, tk = Math.floor(A / 100);
    var cx = 196 - 10 * eo(seg(t, 3800, 4200)) + 14 * eo(seg(t, 12500, 13300)), ca = 'idle', ck = tk;
    if (t >= 3800 && t < 4400) { ca = 'stagger'; ck = Math.floor((t - 3800) / 100); }
    if (t >= 7600 && t < 10600) { ca = 'hit'; ck = 3; }
    if (t >= 12400 && t < 13000) { ca = 'hit'; ck = 3; }
    if (t >= RUNGS[4].t && t < 21400) { ca = 'victory'; ck = Math.floor((t - RUNGS[4].t) / 100); }
    if (t >= RUNGS[5].t && t < 26200) { ca = 'stagger'; ck = Math.min(5, Math.floor((t - RUNGS[5].t) / 100)); }
    if (t >= 26200 && t < 30200) { ca = 'crouch'; ck = 2; }
    if (t >= 30200) { ca = 'stagger'; ck = 2; }
    person(me, cx, 330 + rk, { size: 'stage', anim: ca, tick: ck });
    if (crew[0]) person(crew[0], 104 + 10 * eo(seg(t, 12500, 13200)), 334 + rk, { size: 'stage', anim: (t >= 12600 && t < 14000) || (t >= RUNGS[4].t && t < 21400) ? 'victory' : t >= 30200 ? 'stagger' : 'idle', tick: tk });
    if (crew[1]) person(crew[1], 606 - 10 * eo(seg(t, 12600, 13300)), 334 + rk, { size: 'stage', anim: (t >= 12700 && t < 14000) ? 'hit' : t >= 26200 && t < 30200 ? 'crouch' : t >= 30200 ? 'stagger' : 'idle', tick: t >= 12700 && t < 14000 ? 3 : tk, flip: true }); }
  function rain(w) { if (w.rain <= 0) return; var A = w.A, n = R(170 * w.rain), sl = w.t >= 26700 && w.t < 30800;
    for (var i = 0; i < n; i++) { var x = ((hash(i, 51) * (VW + 60) - A * 0.08 * w.wind) % (VW + 60) + VW + 60) % (VW + 60) - 30, y = ((hash(i, 52) * (VH + 20) + A * 0.42) % (VH + 20)) - 10, L = sl ? 2 : 4;
      G.fillStyle = rgba(w.k >= 6 ? '#8AE8E0' : '#9AA8D0', 0.5); G.fillRect(R(x), R(y), 1, L); if (L > 2) G.fillRect(R(x) - 1, R(y) + L, 1, 1); } }
  function lightning(w) { var hits = [[25040, 25110], [25800, 25870]]; hits.forEach(function (h, j) { if (w.t < h[0] || w.t >= h[1]) return; var x = VW * (j ? 0.18 : 0.8), y = -2, pts = [[x, y]];
      for (var i = 0; i < 9; i++) { x += (hash(i, 61 + j) - 0.5) * 28; y += (HOR - CY + 6) / 9; pts.push([x, y]); }
      for (var p = 0; p < pts.length - 1; p++) line(pts[p][0], pts[p][1], pts[p + 1][0], pts[p + 1][1], 3, '#8A0E2E');
      for (p = 0; p < pts.length - 1; p++) line(pts[p][0], pts[p][1], pts[p + 1][0], pts[p + 1][1], 2, C.MYTHICAL);
      for (p = 0; p < pts.length - 1; p++) line(pts[p][0], pts[p][1], pts[p + 1][0], pts[p + 1][1], 1, '#FFD0DC'); }); }

  /* ================================================ THE MAELSTROM: a huge pixel-art spiral; per-pixel tables baked once per buffer and centre */
  var MT = {};
  var MCOL = [hx(C.NAVY), hx('#0F2440'), hx(C.DTEAL), hx(C.TEAL), hx(C.FOAM)].map(function (c) { return (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]; });
  function maelstrom(w, cxw, cyw, rx, ry) {
    var B = BUF[Z], CY0 = Z === 2 ? -40 : 30, cx = R(cxw - CX), cy = R(cyw - CY0), key = Z + '|' + cx + '|' + cy + '|' + rx + '|' + ry, T = MT[key];
    if (!T) { var n = VW * VH, rn = new Float32Array(n), s0 = new Float32Array(n); for (var y = 0; y < VH; y++) for (var x = 0; x < VW; x++) { var dx = (x - cx) / rx, dy = (y - cy) / ry, r = Math.sqrt(dx * dx + dy * dy), i = y * VW + x; rn[i] = r; s0[i] = Math.atan2(dy, dx) / (2 * PI) * 2 + Math.log(r + 0.03) * 0.85; }
      T = MT[key] = { rn: rn, s0: s0, id: B.mg.createImageData(VW, VH) }; }
    var d32 = new Uint32Array(T.id.data.buffer), A = w.A, ph0 = Math.max(0, A - AC(30900)) * 0.00032 + 0.0, R0 = w.mael * 1.02, rnA = T.rn, sA = T.s0;
    var yA = Math.max(0, Math.floor(cy - ry * Math.min(1, R0)) - 1), yB = Math.min(VH, Math.ceil(cy + ry * Math.min(1, R0)) + 1), xA = Math.max(0, Math.floor(cx - rx * Math.min(1, R0)) - 1), xB = Math.min(VW, Math.ceil(cx + rx * Math.min(1, R0)) + 1);
    d32.fill(0); for (var yy = yA; yy < yB; yy++) for (var i2 = yy * VW + xA, ie = yy * VW + xB; i2 < ie; i2++) { var r2 = rnA[i2]; if (r2 > R0 || r2 > 1) { d32[i2] = 0; continue; }
      if (r2 > R0 - 0.025) { d32[i2] = MCOL[4]; continue; }
      if (r2 < 0.07) { d32[i2] = MCOL[0]; continue; } if (r2 < 0.09) { d32[i2] = MCOL[3]; continue; }
      var b = sA[i2] - ph0 * (1 + 0.7 * (1 - r2)); b -= Math.floor(b); var deep = r2 < 0.35 ? 0.12 : 0;
      d32[i2] = b < 0.42 + deep ? MCOL[0] : b < 0.6 + deep * 0.5 ? MCOL[1] : b < 0.78 ? MCOL[2] : b < 0.93 ? MCOL[3] : MCOL[4]; }
    B.mg.putImageData(T.id, 0, 0); G.drawImage(B.m, 0, CY0 - CY); }
  function column(w, cx, top, bot, wd) { var A = w.A; for (var y = R(top); y < bot; y++) { var u = (y - top) / Math.max(1, bot - top), hw = R(wd * (0.6 + 0.5 * u) + Math.sin(y * 0.3 + A / 90) * 1.5);
      for (var x = -hw; x < hw; x += 2) { var b = ((x + hw) * 0.3 + y * 0.5 + A * 0.12) % 8; G.fillStyle = b < 3 ? C.DTEAL : b < 6 ? C.TEAL : C.FOAM; G.fillRect(R(cx + x), y, 2, 1); }
      G.fillStyle = C.NAVY; G.fillRect(R(cx - hw - 1), y, 1, 1); G.fillRect(R(cx + hw), y, 1, 1); } }
  function whirlArms(w, cxw, cyw, rx, ry) { if (w.mael <= 0) return; for (var i = 0; i < 4; i++) { var pts = [], a0 = i / 4 * PI * 2 + w.A * 0.0011;
      for (var j = 0; j <= 16; j++) { var u = j / 16, a = a0 + u * 1.6, r = lerp(1.0, 0.55, u) * w.mael; pts.push([cxw + Math.cos(a) * rx * r, cyw + Math.sin(a) * ry * r - u * 40]); }
      if (Math.sin(a0 + 0.8) < -0.1) tube(pts, 9, 2, { dark: '#0A1830', mid: '#123050', light: '#1E5070', suck: C.TEAL }); } }

  /* ================================================ FX around the chest (cumulative per rung) */
  function chestFX(w, p, front) {
    var t = w.t, k = w.k, bx = p.x - CX, by = p.y - CY, cy = by - 40, A = w.A, c = p.col;
    if (!front) {
      /* the deck takes the light */
      if (k >= 0 && t < 30900) glow(bx, CHY - CY + w.rock + 2, 44 + 14 * k, 6 + k, 3, c, 0.07 + 0.015 * k);
      if (CHY - p.y > 3 && t < 31000) { var hv = CHY - p.y; ell(bx, CHY - CY + w.rock, 34 - hv * 0.4, 3, rgba('#000000', 0.45)); ell(bx, CHY - CY + w.rock, 22 - hv * 0.3, 2, rgba('#000000', 0.35)); }
      if (k >= 0 && k < 6) glow(bx, cy, 40 + 9 * k, 34 + 8 * k, 2 + Math.min(k, 4), c, 0.06);
      if (k >= 2 && k < 6) { var nr = 4 + 2 * Math.min(k, 5), L = 60 + 22 * k, ra = 0.55 * (1 - 0.65 * w.deepglow); G.globalCompositeOperation = 'lighter'; for (var i = 0; i < nr; i++) ray(bx, cy - 6, -PI / 2 + (i - (nr - 1) / 2) * (PI / (nr + 1)) * 1.6 + Math.sin(A / 900 + i) * 0.05 + (k >= 3 ? A * 0.00012 : 0), 0.07, L, c, ra); G.globalCompositeOperation = 'source-over'; }
      if (k >= 6 && t < 36150) { G.globalCompositeOperation = 'lighter'; for (var j = 0; j < 10; j++) ray(bx, cy - 6, j / 10 * PI * 2 + A * 0.0003, 0.08, 110, C.TEAL, 0.6); G.globalCompositeOperation = 'source-over'; glow(bx, cy, 90, 70, 4, C.TEAL, 0.06); }
      var ch = chargeAt(t); if (ch && ch.i >= 1) {   /* the charge: light drawn INTO the chest (the cause), more for later rungs */
        var n = 14 + 8 * Math.min(ch.i, 6); for (var q = 0; q < n; q++) { var ph = (hash(q, 71) + ch.u * (1.2 + ch.i * 0.2)) % 1, a = hash(q, 72) * PI * 2, d = (1 - ph) * (70 + 12 * ch.i); G.fillStyle = rgba(ch.col, 0.5 + 0.5 * ph); G.fillRect(R(bx + Math.cos(a) * d), R(cy + Math.sin(a) * d * 0.7), ph > 0.7 ? 2 : 1, ph > 0.7 ? 2 : 1); }
        if (ch.i >= 5) glow(bx, cy, 30 + 50 * ch.u, 24 + 40 * ch.u, 3, ch.col, 0.05 + 0.05 * ch.u); }
      return; }
    /* bursts: stepped rings, a white OUTLINE ring on the first frames, sparks; LEGENDARY adds a coin geyser */
    for (var r = 1; r <= Math.min(k, 5); r++) { var dt = t - RUNGS[r].t; if (dt < 0 || dt > 1100) continue; var rc = RUNGS[r].c, sz = 1 + r * 0.25;
      for (var m = 0; m < 1 + Math.min(r, 3); m++) { var rr = 14 + (dt - m * 90) * 0.22 * sz; if (rr < 4) continue; var al = 1 - dt / 1100; ring(bx, cy, rr, rr * 0.8, 2, rgba(rc, al)); }
      if (dt < 70) ring(bx, cy, 20 + dt * 0.4, 16 + dt * 0.3, 1, '#FFFFFF');
      var ns = 10 + 8 * r; for (var s = 0; s < ns; s++) { var a2 = hash(s, 80 + r) * PI * 2, v = 0.06 + hash(s, 90 + r) * 0.1 * sz, sx = bx + Math.cos(a2) * v * dt, sy = cy + Math.sin(a2) * v * dt * 0.8 + 0.00012 * dt * dt; if (dt > 900) continue; G.fillStyle = s % 3 ? rc : mix(rc, '#FFFFFF', 0.5); G.fillRect(R(sx), R(sy), s % 4 ? 1 : 2, s % 4 ? 1 : 2); }
      if (r === 4) for (var cn = 0; cn < 40; cn++) { var ct = dt - hash(cn, 99) * 500; if (ct < 0) continue; var vx = (hash(cn, 98) - 0.5) * 0.14, vy = -0.2 - hash(cn, 97) * 0.16, cxp = bx + vx * ct, cyp = cy - 30 + vy * ct + 0.00032 * ct * ct; if (cyp > CHY - CY) continue; var sp2 = R(ct / 60 + cn) % 3; G.fillStyle = '#A06C0C'; G.fillRect(R(cxp) - 1, R(cyp) - 1, sp2 ? 3 : 1, 3); G.fillStyle = C.LEGENDARY; G.fillRect(R(cxp) - (sp2 ? 1 : 0), R(cyp) - 1, sp2 ? 2 : 1, 2); } }
    /* MYTHICAL's charge: heartbeats from the chest come faster; the moon's crimson beam comes down into it, swelling on each beat */
    if (t >= 22000 && t < 24900) { var hb = beatAt(t, MBEATS), u = seg(t, 22800, 24780);
      MBEATS.forEach(function (bt, i) { var d = t - bt; if (d < 0 || d > 600) return; var rr = 12 + d * (0.12 + i * 0.012); ring(bx, cy, rr, rr * 0.8, 2, rgba(C.MYTHICAL, 1 - d / 600)); });
      if (t >= 22800 && w.moonPos) { var mp = w.moonPos; G.globalCompositeOperation = 'lighter'; var ang = Math.atan2(cy - mp.y, bx - mp.x), Ln = Math.hypot(cy - mp.y, bx - mp.x); ray(mp.x, mp.y, ang, 0.012 + 0.03 * u + 0.02 * hb, Ln, C.MYTHICAL, 0.35 + 0.4 * u + 0.4 * hb); G.globalCompositeOperation = 'source-over'; } }
  }

  /* ================================================ UI: the rung word, the odds line, the rung ladder (pips), the regular chest's memory */
  var XOFF = 0;
  var SZ = { 2: { w: 40, s: 18, xs: 14 }, 4: { w: 24, s: 12, xs: 10 }, 5: { w: 20, s: 11, xs: 9 } };
  function oddsFor(t) { var k = lv(t); if (k < 0) return null; var nx = k + 1; if (nx > 6) return null; var o = ['', 'CERTAIN', 'CERTAIN', 'CERTAIN', 'CERTAIN', '1 in 2', '1 in 10'][nx]; return { name: RUNGS[nx].n, odds: o, col: RUNGS[nx].c }; }
  function rungWord(t, y) { var k = lv(t); if (k < 0 || k >= 6) return; var dt = t - RUNGS[k].t; if (dt < 120) return; var z = SZ[Z], pop = dt < 300 ? R((1 - eo((dt - 120) / 180)) * -6) : 0, col = RUNGS[k].c, edge = mix(col, '#FFFFFF', 0.55), ol = k >= 4 ? '#1A0A00' : C.INK;
    if (k === 5) { edge = '#FF9AB4'; ol = '#2A0010'; } text(RUNGS[k].n, VW / 2 + XOFF, y + pop, z.w + (k >= 4 ? 4 : 0), col, ol, edge); }
  function oddsLine(t, y) { var o = oddsFor(t); if (!o) return; var z = SZ[Z], ch = chargeAt(t), pulse = ch && ch.i === lv(t) + 1 ? (R(t / 120) % 2) : 0;
    var oc = o.odds === 'CERTAIN' ? '#E8ECF4' : o.col, a = tImg('NEXT: ' + o.name, z.s, o.col, C.INK), b = tImg(o.odds, z.s + (o.odds === 'CERTAIN' ? 0 : 4), oc, C.INK), gap = 4, tot = a.w + gap + b.w, x0 = R(VW / 2 + XOFF - tot / 2);
    U.drawImage(a.c, x0, y); U.drawImage(b.c, x0 + a.w + gap, y + (pulse ? -1 : 0) - (o.odds === 'CERTAIN' ? 0 : 3)); }
  function pips(t) { var k = lv(t), n = 7, sp = Z === 2 ? 14 : 9, x = VW - (Z === 2 ? 16 : 10), y0 = R(VH / 2 - (n - 1) * sp / 2);
    for (var i = n - 1; i >= 0; i--) { var y = y0 + (n - 1 - i) * sp, on = i <= k, c = RUNGS[i].c, s = Z === 2 ? 4 : 3; if (i === k && R(t / 200) % 2) s += 1;
      U.fillStyle = C.INK; for (var d = -s - 1; d <= s + 1; d++) { var w2 = s + 1 - Math.abs(d); U.fillRect(x - w2, y + d, 2 * w2 + 1, 1); }
      U.fillStyle = on ? c : '#1A2030'; for (d = -s; d <= s; d++) { var w3 = s - Math.abs(d); U.fillRect(x - w3, y + d, 2 * w3 + 1, 1); }
      if (on) { U.fillStyle = mix(c, '#FFFFFF', 0.6); U.fillRect(x - 1, y - s + 1, 1, 2); } } }
  function regularPanel(t) {   /* the gap: a REGULAR chest's own climb at the same moment: it charges at UNCOMMON 1 in 2 and the light sinks back */
    var t0 = 16400, t1 = 19000; if (t < t0 || t >= t1 + 300) return; var x = R(-96 + 100 * eo(seg(t, t0, t0 + 300)) - 100 * ei(seg(t, t1, t1 + 300))), y = 40, w = 86, h = 92;
    U.fillStyle = C.INK; U.fillRect(x - 2, y - 2, w + 4, h + 4); U.fillStyle = '#C8D0DC'; U.fillRect(x - 1, y - 1, w + 2, h + 2); U.fillStyle = '#0B0F1A'; U.fillRect(x, y, w, h);
    U.fillStyle = '#2A1C14'; U.fillRect(x, y + 70, w, h - 70); U.fillStyle = '#1A0F0A'; U.fillRect(x, y + 70, w, 1);
    var save = G; G = U; var ch = t >= 16850 && t < 17300 ? (t - 16850) / 450 : 0, fail = t >= 17300;
    if (window.CHESTS) { var sh = ch > 0.4 ? (R(t / 40) % 2 ? 1 : -1) : 0; window.CHESTS.draw(U, 'regular', 'A', x + w / 2 + sh, y + 72, 36 / 220, t, 'closed', { noShadow: true }); }
    if (ch > 0) glow(x + w / 2, y + 50, 10 + ch * 12, 8 + ch * 10, 2, C.UNCOMMON, 0.12 * ch);
    if (fail && t < 17900) { var f = 1 - seg(t, 17300, 17900); glow(x + w / 2, y + 50, 22 * f, 18 * f, 2, C.COMMON, 0.1 * f); }
    G = save;
    text('REGULAR', x + w / 2, y + 2, 12, '#C8D0DC', C.INK);
    if (!fail) { text('NEXT: UNCOMMON', x + w / 2, y + 74, 10, C.UNCOMMON, C.INK); text('1 in 2', x + w / 2, y + 82, 10, '#FFFFFF', C.INK); }
    else { text('STAYS COMMON', x + w / 2, y + 76, 11, C.COMMON, C.INK); } }

  /* ================================================ THE SHOTS */
  function stdWorld(t, w, o) {
    o = o || {}; sky(w, o); var m = o.moon ? o.moon(t) : null; w.moonPos = m; clouds(w, m); moon(w, m); lightning(w);
    sea(w, m);
    if (o.eye) eye(w, 470, 210, o.eye(t), o.eyeCol);
    if (m && t >= 8300 && t < 10000) { var mb = Math.min(seg(t, 8300, 8700), 1 - seg(t, 9500, 10000)), ac = armAt(t, w); G.globalCompositeOperation = 'lighter'; var bxm = ac.cx - CX, bym = ac.cy - CY - 44, an = Math.atan2(bym - m.y, bxm - m.x); ray(m.x, m.y, an, 0.11, Math.hypot(bxm - m.x, bym - m.y) + 30, '#C8D8F0', 0.5 * mb); G.globalCompositeOperation = 'source-over';
      for (var mo = 0; mo < 24; mo++) { var mp = ((t - 8300) / (1400 + hash(mo, 131) * 900) + hash(mo, 132)) % 1, mxx = lerp(m.x, bxm, mp) + (hash(mo, 133) - 0.5) * 30 * mp, myy = lerp(m.y, bym, mp); G.fillStyle = rgba('#E8F0FF', mb * (1 - Math.abs(mp - 0.5) * 2)); G.fillRect(R(mxx), R(myy), 1, 1); } }
    var bub = function (x0, y0, t0, t1, n, sp) { if (w.t < t0 || w.t >= t1) return; for (var i = 0; i < n; i++) { var ph = ((w.t - t0) / (380 + hash(i, 5) * 400) + hash(i, 6)) % 1, bxx = x0 + (hash(i, 7) - 0.5) * sp - CX, byy = y0 - CY - ph * 6; G.fillStyle = rgba('#8AE8E0', 1 - ph); G.fillRect(R(bxx), R(byy), ph > 0.8 ? 2 : 1, 1); } };
    bub(470, 212, 2500, 3300, 14, 70);
    if (o.eye && w.t >= 2500 && w.t < 10400) { for (var er = 0; er < 3; er++) { var eu = (((w.t - 2500) / 2400) + er / 3) % 1; ring(470 - CX, 211 - CY, 30 + eu * 150, 4 + eu * 14, 1, rgba(w.t < 3000 ? '#4A6090' : C.TEAL, (1 - eu) * (w.t < 3000 ? 0.5 : 0.7))); } }
    if (w.t >= 6800 && w.t < 7700) { var bu = seg(w.t, 6800, 7400), hb = R(16 * eo(bu) * (w.t < 7400 ? 1 : 1 - seg(w.t, 7400, 7700))); bub(546, 232, 6800, 7600, 26, 90);
      if (hb > 0) { ell(546 - CX, RAIL - CY - 1, 56, hb, '#14223E'); ell(546 - CX, RAIL - CY - 1, 44, hb * 0.7, '#1E3458'); ell(546 - CX, RAIL - CY - 1 - hb + 3, 30, 2, '#3A6A90'); fr(546 - CX - 10, RAIL - CY - hb, 20, 1, '#8AE8E0'); }
      for (var rr = 0; rr < 3; rr++) { var ru = ((w.t - 6800 - rr * 220) / 700); if (ru > 0 && ru < 1) ring(546 - CX, RAIL - CY - 2, 20 + ru * 70, 3 + ru * 5, 1, rgba('#8AE8E0', 1 - ru)); } }
    if (w.deepglow > 0 && w.t < 30900) { var dg = w.deepglow; glow(CHX - CX, RAIL - CY - 2, 60 + 220 * dg, 6 + 16 * dg, 4, C.TEAL, 0.05 + 0.08 * dg); }
    if (w.mael > 0 && o.mael) maelstrom(w, o.mael[0], o.mael[1], o.mael[2], o.mael[3]);
    tips(w); bigWaves(w);
    var a = armAt(t, w), p = chestPose(t, w);
    rail(w); deck(w); mast(w); lanterns(w);
    if (o.mael && w.mael > 0) whirlArms(w, o.mael[0], o.mael[1], o.mael[2], o.mael[3]);
    people(w);
    if (t >= 31100 && t < 36200) column(w, p.x - CX, p.y - CY - 4, VH + 4, 16);
    /* the arm and the chest it carries: hidden below the water line on the far side of the rail (x >= 505) */
    if (p.vis && t >= 10900) chestFX(w, p, false);
    G.save(); G.beginPath(); G.rect(-50, -400, VW + 100, RAIL - CY + 2 + 400); G.rect(-50, -400, 505 - CX + 50, VH + 800); G.clip();
    if (p.vis) chestAt(t, w, p);
    if (a.vis && a.pts) armDraw(t, w, a);
    G.restore();
    if (p.vis && t >= 10900) chestFX(w, p, true);
    if (t >= 13800 && t < 16400) breath(t, w, p);
    rain(w);
    return p; }
  function chestAt(t, w, p) { if (p.flyT !== undefined) return; chestDraw(G, p.x - CX + p.shake, p.y - CY, t, p); }
  function armDraw(t, w, a) { var ch = chargeAt(t), o = {};
    if (t >= 7400 && t < 10400) { var n = a.pts.length; for (var i = 0; i < 40; i++) { var j = Math.floor(hash(i, 111) * n), q = a.pts[j], per = 500 + hash(i, 112) * 400, ph = ((t - 7400) / per + hash(i, 113)) % 1, dy = ph * ph * 90; if (q[1] - CY + dy > RAIL - CY) continue; G.fillStyle = ph < 0.3 ? C.FOAM : '#8AE8E0'; G.fillRect(R(q[0] - CX + (hash(i, 114) - 0.5) * 6), R(q[1] - CY + dy), 1, ph < 0.5 ? 2 : 3); }
      for (var k2 = 0; k2 < 18; k2++) { var ph2 = ((t - 7400) / 600 + hash(k2, 115)) % 1; G.fillStyle = rgba(C.FOAM, 1 - ph2); G.fillRect(R(a.cx - CX - 36 + hash(k2, 116) * 72), R(a.cy - CY + ph2 * ph2 * 80), 1, 2); } }
    if (ch && ch.i >= 1 && ch.i <= 4) o.pulse = { p: eo(ch.u * 1.15), col: ch.col };
    if (t >= 12200 && w.k >= 0 && !ch) o.suck = w.rc;
    if (t >= 7400 && t < 12000) o.pulse = { p: ((t - 7400) / 1100) % 1, col: C.FOAM };
    if (t >= 27200 && t < 30800) o.sweep = { p: seg(t, 27600, 29200), col: C.TEAL }, o.suck = C.MYTHICAL;
    tube(a.pts, 11, 2, o); }
  function impact(t, w, p, tone) {   /* a 2-frame two-tone impact frame: a dark field, the subject as a flat silhouette, an outline ring (never white fill) */
    fr(0, 0, VW, VH, tone[3]); var bx = p.x - CX, by = p.y - CY; for (var i = 0; i < 12; i++) { var a = i / 12 * PI * 2; poly([[bx, by - 40], [bx + Math.cos(a - 0.06) * 600, by - 40 + Math.sin(a - 0.06) * 600], [bx + Math.cos(a + 0.06) * 600, by - 40 + Math.sin(a + 0.06) * 600]], tone[2]); }
    ell(bx, by - 40, 70, 56, tone[3]); chestDraw(G, bx, by, t, { sil: tone[2], lid: p.lid }); ring(bx, by - 40, 76, 60, 2, tone[2]); }
  function inImpact(t) { for (var i = 0; i < IMPACT.length; i++) if (t >= IMPACT[i][0] && t < IMPACT[i][1]) return IMPACT[i]; return null; }

  var MOONW = function (x, y, r) { return function () { return { x: x - (CX) * 0.06, y: y - (CY) * 0.35, r: r }; }; };
  var SHOTS = [
    { n: 'S1 ESTABLISHING: night, the wind dies, the camera tilts down from the moon to the deck', t0: 0, t1: 2800, z: 2,
      cam: function (t) { return { x: 0, y: lerp(-120, 0, eio(seg(t, 200, 2700))) }; }, moon: MOONW(470, 60, 22) },
    { n: 'S2 THE TELL: one teal eye opens in the black water; suckers light under the surface', t0: 2800, t1: 4800, z: 2,
      cam: function (t) { return { x: R(lerp(0, 14, eio(seg(t, 2800, 4800)))), y: 0 }; }, moon: MOONW(470, 60, 22), eye: function (t) { return eo(seg(t, 3000, 3700)); } },
    { n: 'S3 THE LADDER (insert, close): the camera climbs a staircase of the six chests, REGULAR x1 ... KRAKEN\'S x10,000; the light runs up and ignites KRAKEN\'S', t0: 4800, t1: 6800, z: 4, ladder: true,
      cam: function (t) { return { x: R(lerp(-20, 300, eio(seg(t, 4800, 6250))) + 4 * seg(t, 6250, 6800)), y: R(lerp(-14, -66, eio(seg(t, 4800, 6250)))) }; }, moon: null },
    { n: 'S4 THE GIFT: the sea bulges, an arm rises with the chest in its palm before the moon and lowers it over the rail', t0: 6800, t1: 10200, z: 2,
      cam: function (t) { return { x: 10, y: R(lerp(0, -44, eio(seg(t, 7300, 8700))) + lerp(0, 44, eio(seg(t, 9100, 10200)))) }; }, moon: MOONW(482, 58, 22), eye: function (t) { return 1 - eo(seg(t, 9600, 10100)) * 0.7; } },
    { n: 'S5 SET DOWN (close): gently, the deck dips, water rings out; KRAKEN\'S CHEST, LUCK x10,000', t0: 10200, t1: 12400, z: 4,
      cam: function (t) { return { x: R(lerp(166, 172, seg(t, 10200, 12400))), y: 168 }; }, moon: null },
    { n: 'S6 THE CREW: they step in; the arm rests on the chest', t0: 12400, t1: 13800, z: 2,
      cam: function (t) { return { x: R(lerp(-8, 2, eio(seg(t, 12400, 13800)))), y: 0 }; }, moon: MOONW(470, 60, 22), eye: function () { return 0.3; } },
    { n: 'S7 THE HELD BREATH (extreme close, the beak lock): pulses quicken; COMMON lights the seams', t0: 13800, t1: 16400, z: 5,
      cam: function (t) { return { x: 202 + R(seg(t, 13800, 16400) * 2), y: 180 + R(seg(t, 13800, 16400) * 4) }; }, moon: null },
    { n: 'S8 THE CERTAIN CLIMB: UNCOMMON, RARE, EPIC, LEGENDARY blast by; the world answers each; a REGULAR chest fails its first step', t0: 16400, t1: 21500, z: 4,
      cam: function (t) { return { x: R(lerp(168, 176, seg(t, 16400, 21500))), y: 150 }; }, moon: function (t) { return { x: 282 - CX * 0.06 + 10, y: 16 + (150 - CY) * 0.2, r: 12 }; } },
    { n: 'S9 LEGENDARY -> MYTHICAL (low, toward the sea): the moon bleeds, the eye reopens red, the arms rise, the moon\'s beam comes down; MYTHICAL: sea and sky answer', t0: 21500, t1: 26200, z: 4,
      cam: function (t) { return { x: R(lerp(214, 226, eio(seg(t, 21500, 24780))) - 8 * eo(seg(t, 24900, 25700))), y: R(lerp(148, 142, eio(seg(t, 22000, 24780))) + 5 * eo(seg(t, 24900, 25700))) }; }, moon: function () { return { x: 270 - (CX - 214) * 0.3, y: 22 - (CY - 148) * 0.3, r: 15 }; }, eye: function (t) { return eo(seg(t, 22600, 23400)); }, eyeCol: C.MYTHICAL },
    { n: 'S10 THE HELD BREATH (close, slow motion): CALAMITY 1 in 10; the deep turns teal under the ship, the suckers turn, the seam cracks', t0: 26200, t1: 30200, z: 5,
      cam: function (t) { return { x: R(lerp(200, 204, seg(t, 26200, 30200))), y: R(lerp(166, 170, seg(t, 26200, 30200))) }; }, moon: null },
    { n: 'S11 CALAMITY: the colour drains, the ship drops, the sea breaks into a maelstrom; a column lifts the chest', t0: 30200, t1: 34200, z: 2, mael: [330, 236, 560, 160],
      cam: function (t) { return { x: R(Math.sin((t - 30200) / 1400) * 6), y: R(lerp(0, -48, eio(seg(t, 31100, 33400)))) }; }, moon: MOONW(476, 56, 24) },
    { n: 'S12 THE BREAK OPEN: the lid shudders, bursts; the weapon\'s light rises out of the maelstrom (hold)', t0: 34200, t1: DUR, z: 4, mael: [330, 236, 560, 160],
      cam: function (t) { return { x: 170 + R(Math.sin((t - 34200) / 1300) * 3), y: R(lerp(40, 22, eio(seg(t, 34200, DUR)))) }; }, moon: function () { return { x: 262, y: 14, r: 12 }; } }];
  function shotAt(t) { for (var i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return SHOTS[i]; return SHOTS[0]; }

  /* the ladder insert (S3): six chests, LUCK under each; the light runs up and does not stop until KRAKEN'S */
  var LAD = [['regular', 'REGULAR', 'x1', '#C8D0DC'], ['gold', 'GOLD', 'x4', '#FFD23C'], ['diamond', 'DIAMOND', 'x20', '#7FD8FF'], ['ruby', 'RUBY', 'x100', '#FF3050'], ['deepsea', 'DEEP-SEA', 'x1,000', '#3AB8E0'], ['kraken', "KRAKEN'S", 'x10,000', C.TEAL]];
  function ladder(t, w) {
    var A = w.A, i, y; for (y = 0; y < VH; y++) { var c = y < VH * 0.3 ? '#05070F' : y < VH * 0.6 ? '#070A16' : '#0A0E1E'; fr(0, y, VW, 1, c); }
    for (i = 0; i < 90; i++) { var sx = ((hash(i, 201) * 900 - CX * 0.3) % 900 + 900) % 900 - 100, sy = hash(i, 202) * 120 - CY * 0.3 - 20; if (sx >= 0 && sx < VW && sy >= 0 && sy < VH) { G.fillStyle = rgba('#AAB8E0', 0.3 + 0.4 * Math.sin(A / 500 + i)); G.fillRect(R(sx), R(sy), 1, 1); } }
    var lit = -1; for (i = 0; i < 6; i++) if (t >= 4950 + i * 240) lit = i; var ig = t - 6150;
    for (var j = 0; j < 6; j++) { var kr = j === 5, wx0 = 40 + j * 92 + (kr ? 12 : 0), top = 128 - j * 14, x = wx0 - CX, py = top - CY, on = j <= lit && (!kr || ig >= 0), col = LAD[j][3], pw = kr ? 92 : 72;
      /* the plinth: one step higher per chest (the ladder is a staircase) */
      fr(x - pw / 2, py, pw, VH - py + 10, '#101626'); fr(x - pw / 2, py, pw, 2, on ? col : '#2A3450'); fr(x - pw / 2, py + 2, pw, 1, '#060912'); fr(x - pw / 2, py, 1, VH, '#1A2238'); fr(x + pw / 2 - 1, py, 1, VH, '#060912');
      if (on) { var age = t - (4950 + j * 240); glow(x, py - 30, kr ? 80 : 46, kr ? 60 : 36, 3, col, kr ? 0.09 : 0.05 + 0.08 * Math.exp(-age / 300)); if (age < 400) ring(x, py - 30, 20 + age * 0.12, 16 + age * 0.1, 1, rgba(col, 1 - age / 400)); }
      if (kr) { if (ig > 0) { G.globalCompositeOperation = 'lighter'; for (var r2 = 0; r2 < 12; r2++) ray(x, py - 44, r2 / 12 * PI * 2 + A * 0.0004, 0.07, 120, C.TEAL, Math.min(1, ig / 300) * 0.7); G.globalCompositeOperation = 'source-over';
          for (var m = 0; m < 3; m++) { var d = ig - m * 200; if (d > 0) { var rr = 24 + (d % 900) * 0.11; ring(x, py - 44, rr, rr * 0.8, 1, rgba(C.TEAL, 1 - (d % 900) / 900)); } } }
        chestDraw(G, x, py, t, { col: C.TEAL, rim: ig > 0 ? 1 : 0.15, seam: ig > 0 ? 0.9 : 0.1, suck: ig > 0 ? C.TEAL : '#1E4A46' }); }
      else if (window.CHESTS) window.CHESTS.draw(G, LAD[j][0], window.CHESTS.pick[LAD[j][0]], x, py, 36 / 220, A, 'closed', { noShadow: true });
      if (!on) { G.fillStyle = rgba('#02040A', 0.6); G.fillRect(R(x - pw / 2), py - (kr ? 92 : 66), pw, kr ? 92 : 66); }
      /* the labels hang under the plinth tops (UI layer, same pixel size) */
      var ty = py + 8; text(LAD[j][1], x, ty, kr ? 14 : 12, on ? col : '#3A4460', C.INK); text('LUCK ' + LAD[j][2], x, ty + (kr ? 16 : 13), kr ? 20 : 12, on ? (kr ? C.FOAM : '#C8D0DC') : '#2A3450', C.INK, kr && on ? C.TEAL : undefined);
      if (j < 5) { var ax = x + pw / 2 + 4, ay = py - 4 - 7; if (on && t < 4950 + (j + 1) * 240 + 200) { var pu = seg(t, 4950 + j * 240, 4950 + (j + 1) * 240); fr(ax + R(pu * 6), ay, 3, 1, col); } } }
    if (ig > 150) { text("KRAKEN'S CHEST", 92, 14, 22, C.TEAL, C.NAVY, C.FOAM, eo(seg(t, 6300, 6450))); text('6 / 6: THE TOP', 92, 38, 12, C.FOAM, C.NAVY, undefined, eo(seg(t, 6400, 6550))); }
    else text('THE SIX CHESTS', VW / 2, 18, 18, '#8A96B0', C.INK, undefined, 1 - seg(t, 6150, 6300));
  }

  /* ================================================ FRAME */
  var MC = null, VIEW = null;
  function frame(t) {
    t = clamp(t, 0, DUR - 1); var sh = shotAt(t); Z = sh.z; var B = BUF[Z]; G = B.g; U = B.ug; VW = B.c.width; VH = B.c.height;
    var cam = sh.cam(t); CX = R(cam.x); CY = R(cam.y); var w = W(t);
    G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = 'source-over'; G.globalAlpha = 1; G.imageSmoothingEnabled = false; U.clearRect(0, 0, VW, VH); U.imageSmoothingEnabled = false;
    fr(0, 0, VW, VH, '#000');
    var p = sh.ladder ? (ladder(t, w), chestPose(t, w)) : stdWorld(t, w, sh);
    var imp = inImpact(t); if (imp) impact(t, w, p, imp);
    /* the open chest (S12): the lid blows off upward, the weapon's light rises */
    if (t >= 36150) theOpening(t, w, p);
    if (t >= 35600 && t < 36050) { /* anticipation: a pull of light into the seams */ var u = seg(t, 35600, 36050); glow(p.x - CX, p.y - CY - 40, 30 + 40 * (1 - u), 24 + 30 * (1 - u), 3, C.TEAL, 0.06 + 0.1 * u); }
    if (t >= 30200 && t < 30900) { G.fillStyle = rgba(C.NAVY, 0.55 * w.drain); G.fillRect(0, 0, VW, VH); }
    if (!imp) ui(t, w, sh, p);
    /* blit: shake, tilt (whole-pixel column steps), letterbox, fade */
    var shake = shakeAt(t), ox = shake[0] * Z, oy = shake[1] * Z; MC.setTransform(1, 0, 0, 1, 0, 0); MC.imageSmoothingEnabled = false; MC.fillStyle = '#000'; MC.fillRect(0, 0, SW, SH);
    if (Math.abs(w.tilt) > 0.05 && !imp) { var tn = Math.tan(w.tilt * PI / 180); for (var x = 0; x < VW; x += 6) { var dy = R(tn * (x + 3 - VW / 2)), cw = Math.min(6, VW - x); MC.drawImage(B.c, x, 0, cw, VH, x * Z + ox, dy * Z + oy, cw * Z, VH * Z); } }
    else MC.drawImage(B.c, 0, 0, VW, VH, ox, oy, VW * Z, VH * Z);
    var bar = R(w.letter * VH); if (bar > 0) { MC.fillStyle = '#000'; MC.fillRect(0, 0, SW, bar * Z); MC.fillRect(0, SH - bar * Z, SW, bar * Z); }
    MC.drawImage(B.u, 0, 0, VW, VH, 0, 0, SW, SH);
    var fade = Math.max(1 - seg(t, 0, 500), seg(t, DUR - 500, DUR)); if (fade > 0) { MC.fillStyle = 'rgba(0,0,0,' + fade.toFixed(3) + ')'; MC.fillRect(0, 0, SW, SH); }
    if (VIEW) { VIEW.drawImage(MCc, 0, 0); }
  }
  function shakeAt(t) { var s = [0, 0], list = [[RUNGS[1].t, 1, 150], [RUNGS[2].t, 1, 200], [RUNGS[3].t, 2, 250], [RUNGS[4].t, 2, 350], [RUNGS[5].t, 3, 500], [RUNGS[6].t, 4, 700], [36150, 3, 500], [10700, 1, 120]];
    list.forEach(function (q) { var dt = t - q[0]; if (dt >= 0 && dt < q[2]) { var a = R(q[1] * (1 - dt / q[2])); s[0] += (Math.floor(dt / 33) % 2 ? 1 : -1) * a; s[1] += (Math.floor(dt / 50) % 2 ? 1 : -1) * R(a * 0.6); } });
    if (t >= 30900 && t < 34200) s[0] += R(Math.sin(t / 37)); return s; }
  function theOpening(t, w, p) {
    var dt = t - 36150, bx = p.x - CX, by = p.y - CY, top = by - 44, A = w.A;
    /* the beam: 3-tone stepped, widening; motes rising; a dark anchor shape rises inside the light (the clue: the class) */
    var wd = lerp(6, 34, eo(dt / 700)); G.globalCompositeOperation = 'lighter';
    fr(bx - wd * 1.6, -10, wd * 3.2, top + 10, rgba(C.TEAL, 0.18)); fr(bx - wd, -10, wd * 2, top + 10, rgba(C.TEAL, 0.3)); fr(bx - wd * 0.45, -10, wd * 0.9, top + 10, rgba(C.FOAM, 0.45));
    G.globalCompositeOperation = 'source-over';
    for (var i = 0; i < 40; i++) { var ph = (hash(i, 101) + dt / (900 + hash(i, 102) * 900)) % 1, mx = bx + (hash(i, 103) - 0.5) * wd * 2.4, my = top - ph * (top + 20); G.fillStyle = i % 3 ? C.FOAM : C.TEAL; G.fillRect(R(mx), R(my), 1, i % 4 ? 1 : 2); }
    for (var rg = 0; rg < 4; rg++) { var d0 = dt - rg * 120; if (d0 > 0 && d0 < 1100) { var rr = 16 + d0 * 0.16; ring(bx, top + 4, rr * 1.3, rr * 0.45, 2, rgba(rg % 2 ? C.TEAL : C.FOAM, 1 - d0 / 1100)); } }
    for (var sp = 0; sp < 60; sp++) { var st = dt - hash(sp, 121) * 300; if (st < 0 || st > 1300) continue; var vx = (hash(sp, 122) - 0.5) * 0.22, vy = -0.12 - hash(sp, 123) * 0.2, sx = bx + vx * st, sy = top + vy * st + 0.00022 * st * st; G.fillStyle = sp % 3 ? C.FOAM : C.TEAL; G.fillRect(R(sx), R(sy), sp % 4 ? 1 : 2, 2); }
    chestDraw(G, bx, by, t, { col: C.TEAL, lid: 0, rim: 1, seam: 0, suck: C.TEAL, glint: 0, noLid: true }); G.fillStyle = C.FOAM; G.fillRect(bx - 30, by - 42, 60, 2); G.fillStyle = C.TEAL; G.fillRect(bx - 32, by - 44, 64, 2);
    /* the lid flies up and back on an arc and spins away (whole-pixel path) */
    var lt = Math.min(dt, 1400), lx = bx + lt * 0.05, ly = by - CK.LO - 6 - lt * 0.32 + 0.00016 * lt * lt; if (ly > -60) G.drawImage(CK.lid, R(lx - 50), R(ly));
    var ar = seg(t, 36700, 39000), ay = R(top - 10 - ar * 70); anchor(bx, ay, ar);
  }
  function anchor(x, y, a) { if (a <= 0) return; var c = '#06101E', o = C.FOAM; function A(px, py, w, h) { G.fillStyle = o; G.fillRect(R(x + px - 1), R(y + py - 1), w + 2, h + 2); }
    function B2(px, py, w, h) { G.fillStyle = c; G.fillRect(R(x + px), R(y + py), w, h); }
    A(-3, -40, 6, 52); A(-14, -32, 28, 4); B2(-3, -40, 6, 52); B2(-14, -32, 28, 4); ring(x, y - 46, 7, 7, 3, o); ring(x, y - 46, 6, 6, 2, c);
    for (var i = 0; i <= 20; i++) { var an = PI * i / 20, px = Math.cos(an) * 18, py = Math.sin(an) * 12 + 2; G.fillStyle = o; G.fillRect(R(x + px - 3), R(y + py - 3), 6, 6); }
    for (i = 0; i <= 20; i++) { var an2 = PI * i / 20; G.fillStyle = c; G.fillRect(R(x + Math.cos(an2) * 18 - 2), R(y + Math.sin(an2) * 12), 4, 4); }
    G.fillStyle = c; poly([[x - 22, y + 2], [x - 15, y - 6], [x - 13, y + 4]], c); poly([[x + 22, y + 2], [x + 15, y - 6], [x + 13, y + 4]], c); }
  function ui(t, w, sh, p) {
    var z = SZ[Z], bar = R(w.letter * VH); XOFF = sh.t0 === 16400 ? R(24 * eo(seg(t, 16400, 16700)) * (1 - seg(t, 19000, 19300))) : 0;
    if (sh.t0 === 10200 && t >= 11000) { text("KRAKEN'S CHEST", VW / 2, bar + 4, 22, C.TEAL, C.NAVY, C.FOAM, eo(seg(t, 11000, 11200))); text('LUCK x10,000', VW / 2, bar + 26, 12, C.FOAM, C.NAVY, undefined, eo(seg(t, 11300, 11500))); }
    if (t >= 13800 && t < 30200 && !sh.ladder) pips(t);
    if (t >= 14000 && t < 30200) { var top = bar + 3; rungWord(t, top); if (t < 15500 && t >= 14000) text('NEXT: COMMON', VW / 2, top + 4, z.s, C.COMMON, C.INK); oddsLine(t, top + z.w + 6); }
    if (sh.t0 === 16400) regularPanel(t);
    if (t >= 31700 && t < 34200) { var dt = t - 31700, pop = dt < 200 ? R((1 - eo(dt / 200)) * -8) : 0; text('CALAMITY', VW / 2, bar + 6 + pop, 52, C.TEAL, C.NAVY, C.FOAM); if (t >= 32300) text('THE SEA ITSELF BREAKS', VW / 2, bar + 66, 18, C.FOAM, C.NAVY, undefined, eo(seg(t, 32300, 32600))); }
    if (t >= 34200 && t < 37000) text('CALAMITY', VW / 2, bar + 2, 24, C.TEAL, C.NAVY, C.FOAM, 1 - seg(t, 36000, 36150));
  }

  /* ================================================ BOOT + PLAY */
  var MCc = cv(SW, SH); MC = MCc.getContext('2d');
  var KF = window.KFILM = { ready: false, dur: DUR, t: function () { return cur; }, seek: function (ms) { cur = clamp(+ms || 0, 0, DUR - 1); t0 = performance.now() - cur; frame(cur); }, shots: function () { return SHOTS.map(function (s) { return { t0: s.t0, t1: s.t1, z: s.z, name: s.n }; }); },
    pause: function () { paused = true; }, play: function () { paused = false; t0 = performance.now() - cur; }, frame: function (ms) { frame(ms); }, errors: [] };
  var cur = 0, t0 = 0, paused = false, qs = new URLSearchParams(location.search);
  window.addEventListener('error', function (e) { KF.errors.push(String(e.message)); });
  function boot() {
    bakeChest(); var el = document.getElementById('view'); VIEW = el ? el.getContext('2d') : null; if (VIEW) VIEW.imageSmoothingEnabled = false;
    for (var s = 0; s < DUR; s += 100) frame(s);   /* warm every bake (text, tables, people) before the first shown frame */
    cur = +(qs.get('t') || 0); paused = qs.get('pause') === '1'; t0 = performance.now() - cur; KF.ready = true;
    (function loop() { if (!paused) { cur = performance.now() - t0; if (cur >= DUR) { t0 = performance.now(); cur = 0; } } frame(cur); requestAnimationFrame(loop); })(); }
  var waits = 2; function one() { if (--waits === 0) boot(); }
  PEOPLE.ready(function () { me = PEOPLE.avatar(); crew = [PEOPLE.crewmate('brakka'), PEOPLE.crewmate('tide')]; one(); });
  (document.fonts && document.fonts.load ? document.fonts.load("20px 'Jersey 25'") : Promise.resolve()).then(function () { fontOK = true; one(); }, function () { one(); });
})();
