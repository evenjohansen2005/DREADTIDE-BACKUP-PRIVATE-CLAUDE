/* f1 THE EVERYDAY FLOW (army flows, Opus 5.5 flow builder f1, 2026-12-16).
   From the REAL game (slice2 captured 1:1, frame by frame, world and HUD as separate layers: cap/cap.js) -> the Warden falls -> the HUD leaves ->
   BOSS DEFEATED -> REWARD! -> the word becomes a star -> the GOLD comet (b15) -> the close shot (b15) -> the luck counter's causes (b12) ->
   three gold seals (b11): surge, sigh, surge -> RARE as LIGHT that falls on things -> the weapon (b13 at RARE scale: knocks, lid, silhouette,
   ignite, the catch, a short temper, the card) -> EQUIP NOW -> back in the real game (captured with the harpoon in his hand) as the HUD returns.
   Layers: the WORLD is drawn at ONE pixel size per shot (wide = the game's own 2 px; close and hero = 6 px); the UI (HUD, titles, counter, card)
   is drawn on the game's own 2 px grid, as the real HUD is.
   URL: ?out=USU (default; seal outcomes U = surge, S = sigh) | ?out=USS (the other outcome: the third seal sighs; used by the honesty check). */
(function () {
  'use strict';
  var R = Math.round, W = 1280, H = 720;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function eback(u, s) { u = clamp(u, 0, 1); s = s || 1.7; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function fmt(n) { return String(R(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function hx(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  var Q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) Q[p[0]] = decodeURIComponent(p[1] || ''); });
  var OUTS = (Q.out || 'USU').toUpperCase().split('');
  var RC = { C: '#C8D0DC', U: '#5CE06A', R: '#4AA0FF' }, INK = '#140C1C', CREAM = '#F4ECD8', GOLD = '#FFD86A';

  /* ------------------------------------------------ THE PLAN (ms). Every time before a seal's snap is computed from the schedule and PAST outcomes only. */
  /* owner 189 (via the lead): the KILL gets its own beat (2.3 s, no chest), then a VICTORY beat (1.8 s: gold + XP tick, SEA 1 CLEARED), THEN the chest arrives
     as its own event with a CLAIM button the player taps (~1.1 s; in AUTO a 3 s ring would open it), and only then does the cinematic start. */
  var T = { kill: 3000, freeze1: 3400, def: 3450, cheer: 4150, defOut: 5250, sea: 5480, seaOut: 7000, rew: 7100, rewOut: 7700, warm0: 7400, warm1: 7950, star: 7950, comet0: 8300, comet1: 8750,
    plate: 8900, claim: 9050, tapC: 10150, exit: 10250, lbIn: 10300, punch: 10934, close: 11000, plateOut: 0, cnt: 11500, cause: [], seal0: 14600 };   /* seal0 = the luck's dock (14200) + 400 */
  /* LUCK (owner 190): how lucky you are; the final LUCK is the weapon's 1 in N. It starts at the chest type's own rarity (GOLD x4) and is multiplied by 1/p
     at every stage the chest climbs (GOLD's step odds, docs/atlas/CLIMB.md 3b: .80 .56 .33 ...). No luck from fighting; the grade is separate.
     Every RISE gets its big centre moment (owner 188). EP = the luck episodes; the arrival's is known up front, each surge's is created AT its snap. */
  var STEP_P = [0.80, 0.56, 0.33, 0.20, 0.095, 0.007];
  function mkEp(tag, s0, m, seal) { var e = { tag: tag, s: s0, m: m, seal: seal }; return e; }
  var EP = [mkEp(T.close + 700, 'GOLD CHEST', 4, null)];
  function finishEp(e, vPrev) { e.v = vPrev * e.m; e.disp = R(e.v); e.r0 = e.tag + 330; e.lock = []; for (var j = 0; j < String(e.disp).length; j++) e.lock.push(e.r0 + 320 + j * 110); e.done = e.lock[e.lock.length - 1];
    e.enter = e.seal ? e.tag - 260 : T.close + 350; e.leave = e.done + 420; e.home = e.leave + 320; return e.v; }
  finishEp(EP[0], 1); T.seal0 = EP[0].home + 350;
  var SEALDUR = 900, HOLD = { U: 2000, S: 1100, R: 2500 };
  var SEAL = []; (function () { var t = T.seal0, tier = 0; for (var i = 0; i < 3; i++) { var o = OUTS[i] || 'S', s = { i: i, start: t, snap: t + SEALDUR, out: o, from: tier };
    if (o === 'U') tier++; s.to = tier; if (o === 'U') EP.push(mkEp(s.snap + (tier === 2 ? 90 + 800 : 70 + 420), tier === 2 ? 'RARE!' : 'UNCOMMON!', 1 / STEP_P[tier - 1], s)); s.end = s.snap + (o === 'U' ? (tier === 2 ? HOLD.R : HOLD.U) : HOLD.S); SEAL.push(s); t = s.end; } T.climbEnd = t; T.finalTier = tier; var v = EP[0].v; for (var k = 1; k < EP.length; k++) v = finishEp(EP[k], v); T.luckN = R(v); })();
  var RARE = T.finalTier === 2;
  var W0 = T.climbEnd; T.k1 = W0; T.k2 = W0 + 350; T.open = W0 + 700; T.rise0 = W0 + 800; T.rise1 = W0 + 1800; T.ign0 = W0 + 2100; T.ign1 = W0 + 2400; T.drop0 = W0 + 2700; T.hero = W0 + 2850;
  T.catchT = T.hero + 150; T.tm = T.hero + 750; T.dark1 = T.tm + 350;
  var RHOLD = 450;
  var GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GRADE = 4;   /* the result grade: B */
  T.reach = []; (function () { var t = T.dark1; for (var i = 0; i <= GRADE; i++) { t += 230; T.reach.push(t); t += 90; } })();
  T.stamp = T.reach[GRADE] + 260; T.card = T.stamp + 120; T.pow0 = T.card + 250; T.pow1 = T.pow0 + 800; T.vs = T.pow1 + 100; T.btn = T.vs + 300;
  T.tap0 = T.btn + 1450; T.tapP = T.tap0 + 260; T.equip = T.tapP + 160; T.ret = T.equip + 67; T.end = T.ret + RHOLD + 3450;
  var DUR = RARE ? T.end : T.climbEnd + 1500;

  /* ------------------------------------------------ assets */
  var FR = null, IM = {}, pend = 0, okImgs = false, ERR = [];
  function load(n, src) { pend++; var im = new Image(); im.onload = function () { if (--pend === 0) okImgs = true; }; im.onerror = function () { ERR.push('missing ' + src); if (--pend === 0) okImgs = true; }; im.src = src; IM[n] = im; }
  function pad(i) { return ('00' + i).slice(-3); }
  var NF = 90, ND = 31, NR = 105;
  for (var i = 0; i < NF; i++) load('f' + i, 'frames/f-' + pad(i) + '.webp');
  for (i = 0; i < ND; i++) load('d' + i, 'frames/d-' + pad(i) + '.webp');
  for (i = 0; i < NR; i++) { load('r' + i, 'frames/r-' + pad(i) + '.webp'); load('rh' + i, 'frames/rh-' + pad(i) + '.webp'); }
  for (i = 0; i < 94; i++) load('kh' + i, 'frames/kh-' + pad(i) + '.webp');
  load('bcap', 'art/busts_captain.png'); load('bwren', 'art/busts_wren.png');
  ['chest-c', 'chest-u', 'chest-r', 'chest-open', 'type-gold', 'seal_gold', 'chains', 'harpoon', 'harpoon-fill'].forEach(function (n) { load(n, 'art/' + n + '.png'); });

  /* ------------------------------------------------ pixel text: Jersey 25 rendered at ART size, alpha thresholded, 1 art px outline (cached) */
  var TX = {};
  function ptxt(s, px, fill, line, shadow) {
    var key = s + '|' + px + '|' + fill + '|' + line + '|' + (shadow || ''); if (TX[key]) return TX[key];
    var g0 = mk(4, 4).getContext('2d'); g0.font = px + "px 'Jersey 25'"; var w = Math.ceil(g0.measureText(s).width) + 6, h = Math.ceil(px * 1.15) + 6;
    var c = mk(w, h), g = c.getContext('2d'); g.font = px + "px 'Jersey 25'"; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 3, h / 2 + 1);
    var id = g.getImageData(0, 0, w, h), d = id.data, m = new Uint8Array(w * h); for (var k = 0; k < w * h; k++) m[k] = d[k * 4 + 3] >= 110 ? 1 : 0;
    var f = hx(fill), l = line ? hx(line) : null, sh = shadow ? hx(shadow) : null;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4, k2 = y * w + x;
      if (m[k2]) { d[o] = f[0]; d[o + 1] = f[1]; d[o + 2] = f[2]; d[o + 3] = 255; continue; }
      var nb = 0; if (l) for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) nb = 1; }
      if (nb) { d[o] = l[0]; d[o + 1] = l[1]; d[o + 2] = l[2]; d[o + 3] = 255; }
      else if (sh && y > 1 && m[(y - 2) * w + x]) { d[o] = sh[0]; d[o + 1] = sh[1]; d[o + 2] = sh[2]; d[o + 3] = 255; } else d[o + 3] = 0; }
    g.putImageData(id, 0, 0); return (TX[key] = c);
  }
  /* draw art text centred at (x, y) in the current shot's art px */
  function tx(g, s, px, fill, line, x, y, al, shadow) { var c = ptxt(s, px, fill, line, shadow); var X = al === 'l' ? x : al === 'r' ? x - c.width : x - c.width / 2; g.drawImage(c, R(X), R(y - c.height / 2)); return c.width; }

  /* ------------------------------------------------ the baked worlds */
  var ART = null, WARM = null, WARMC = null, LIT = null, CHR = {}, HARP = {}, SEALF = {}, HUDX = null;
  var CAMX = 203, CAMY = 144, CW = 214, CH_ = 120;                 /* the close shot: a 214x120 window of the 640x360 world art at 6 px */
  var CHX = 107, CHB = 110;                                        /* the chest's bottom centre in the close shot */
  var LIGHT = { x: CAMX + 106, y: CAMY + 77 };                     /* the gem, in world art px */
  function bakeWorld() {
    var src = IM['d' + (ND - 1)]; ART = mk(640, 360); var ag = ART.getContext('2d'); ag.drawImage(src, 0, 0, 640, 360);
    var id = ag.getImageData(0, 0, 640, 360), d = id.data, w = 640, h = 360, y, x, o;
    function L(o) { return 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]; }
    var out = new Uint8ClampedArray(d.length), SKYB = 168;
    var bands = [[0, '#6A2E4E'], [28, '#8A3C4E'], [56, '#B8534A'], [84, '#DC7444'], [110, '#F0984A'], [132, '#FFBE62'], [150, '#FFD98A']];
    function skyCol(yy) { var c = bands[0][1]; for (var b = 0; b < bands.length; b++) if (yy >= bands[b][0]) c = bands[b][1]; return hx(c); }
    var SUN = { x: 452, y: 150, r: 17 };
    for (y = 0; y < h; y++) {
      var med = 0; if (y < SKYB) { var ls = []; for (x = 0; x < w; x += 3) ls.push(L((y * w + x) * 4)); ls.sort(function (a, b) { return a - b; }); med = ls[ls.length >> 1]; }
      for (x = 0; x < w; x++) { o = (y * w + x) * 4; var l = L(o), sky = false;
        if (y < SKYB) { if (Math.abs(l - med) < 16) sky = true; else if (l > med + 16) { var nbS = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { var xx = x + q[0], yy = y + q[1]; if (xx >= 0 && yy >= 0 && xx < w && yy < h && Math.abs(L((yy * w + xx) * 4) - med) < 16) nbS++; }); if (nbS >= 3) sky = true; } }
        var r, g, b;
        if (sky) { var c = skyCol(y), dd = Math.hypot(x - SUN.x, (y - SUN.y) * 1.3);
          if (dd < SUN.r) c = dd < SUN.r - 3 ? hx('#FFF4D0') : hx('#FFE08A'); else if (dd < SUN.r + 14) c = [Math.min(255, c[0] + 22), Math.min(255, c[1] + 20), Math.min(255, c[2] + 8)];
          if (y > 150 && Math.abs(x - SUN.x) < 26 - (y - 150) * 0.6 && (y % 3 !== 0)) c = hx('#FFE9B0');   /* the sun's path on the sea */
          r = c[0]; g = c[1]; b = c[2]; }
        else { var dsun = Math.hypot(x - SUN.x, y - SUN.y), warm = dsun < 140 ? 16 : dsun < 260 ? 8 : 0;
          r = d[o] * 1.16 + 12 + warm; g = d[o + 1] * 0.98 + 4 + warm * 0.6; b = d[o + 2] * 0.72; }
        out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255; } }
    var wid = new ImageData(out, w, h); WARM = mk(640, 360); WARM.getContext('2d').putImageData(wid, 0, 0);
    /* WARMC: the same deck for the close and hero shots, with the crew and the captain patched out (their rows copied from the empty deck to their right):
       the close shots must not cut a person in half at the frame edge, and the hero shot draws HIM itself */
    WARMC = mk(640, 360); var wc = WARMC.getContext('2d'); wc.drawImage(WARM, 0, 0); wc.drawImage(WARM, 250, 150, 140, 115, 40, 150, 140, 115); wc.drawImage(WARM, 250, 150, 70, 115, 170, 150, 70, 115);
    out = wc.getImageData(0, 0, 640, 360).data;
    /* LIT: the RARE light falling ON things: every pixel that faces the gem (its neighbour toward the gem is darker: a plank's lit edge, a rail top,
       a crate's rim, a mast's side) takes a blue highlight; three hard bands by distance; non-edge pixels near the gem get a faint blue. */
    LIT = mk(640, 360); var ld = new Uint8ClampedArray(d.length), wd = out, BL = hx('#5AACFF'), BH = hx('#C8E8FF');
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { o = (y * w + x) * 4; var vx = LIGHT.x - x, vy = LIGHT.y - y, dist = Math.hypot(vx, vy); if (dist > 150) continue;
      var sx = Math.round(vx / Math.max(1, dist)), sy = Math.round(vy / Math.max(1, dist)), q = ((y + sy) * w + (x + sx)) * 4;
      var lp = 0.3 * wd[o] + 0.59 * wd[o + 1] + 0.11 * wd[o + 2], lq = 0.3 * wd[q] + 0.59 * wd[q + 1] + 0.11 * wd[q + 2];
      var band = dist < 48 ? 0.92 : dist < 92 ? 0.72 : 0.45, edge = lp > lq + 14;
      if (edge) { var c2 = dist < 30 ? BH : BL; ld[o] = wd[o] + (c2[0] - wd[o]) * band; ld[o + 1] = wd[o + 1] + (c2[1] - wd[o + 1]) * band; ld[o + 2] = wd[o + 2] + (c2[2] - wd[o + 2]) * band; ld[o + 3] = 255;
        var o2 = ((y - sy) * w + (x - sx)) * 4; if (!ld[o2 + 3]) { var b2 = band * 0.55; ld[o2] = wd[o2] + (BL[0] - wd[o2]) * b2; ld[o2 + 1] = wd[o2 + 1] + (BL[1] - wd[o2 + 1]) * b2; ld[o2 + 2] = wd[o2 + 2] + (BL[2] - wd[o2 + 2]) * b2; ld[o2 + 3] = 255; } }
    }
    LIT.getContext('2d').putImageData(new ImageData(ld, w, h), 0, 0);
  }
  /* the chest skins, with a blue RIM (the light on the chest itself: top/left-facing outline-inner pixels) for RARE */
  function bakeChest() {
    ['c', 'u', 'r', 'open'].forEach(function (k) { var im = IM['chest-' + k], c = mk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); CHR[k] = c; });
    var r = CHR.r, w = r.width, h = r.height, g = r.getContext('2d'), id = g.getImageData(0, 0, w, h), d = id.data, rim = mk(w, h), rg = rim.getContext('2d'), sil = mk(w, h), sg = sil.getContext('2d');
    function A(x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 128; }
    function Ld(x, y) { var o = (y * w + x) * 4; return 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { if (!A(x, y)) continue; sg.fillStyle = '#000'; sg.fillRect(x, y, 1, 1);
      if (Ld(x, y) > 60 && (!A(x, y - 2) || !A(x - 2, y) || !A(x + 2, y))) { rg.fillStyle = '#D8F0FF'; rg.fillRect(x, y, 1, 1); } }
    CHR.rim = rim; CHR.sil = sil;
  }
  /* the seals: the kit's GOLD seal (revealkit-art/seals, b15/a11 kit), frames 48x40, rows idle / next / crack / snap; the snap's white disc is cream */
  function sealF(row, col) { var k = row + '_' + col; if (SEALF[k]) return SEALF[k]; var c = mk(48, 40), g = c.getContext('2d'); g.drawImage(IM.seal_gold, col * 48, row * 40, 48, 40, 0, 0, 48, 40);
    var id = g.getImageData(0, 0, 48, 40), d = id.data; for (var i = 0; i < d.length; i += 4) if (d[i] > 245 && d[i + 1] > 245 && d[i + 2] > 245) { d[i] = 255; d[i + 1] = 240; d[i + 2] = 196; } g.putImageData(id, 0, 0); return (SEALF[k] = c); }
  /* THE WEAPON: army/w1 WHALER'S HARPOON (the lead's RARE pick), one sprite; tilted -18 deg in the hand (the artists' tip); temper mask = harpoon-fill.png */
  var GX = 11, GY = 57, TILT = -18;
  function bakeHarp() {
    var im = IM.harpoon, mkI = IM['harpoon-fill'], w = im.width, h = im.height;
    function rot(src, ang, thr) { var rad = Math.ceil(Math.hypot(Math.max(GX, w - GX), Math.max(GY, h - GY))) + 2, S = rad * 2 + 1, c = mk(S, S), g = c.getContext('2d');
      g.translate(rad + 0.5, rad + 0.5); g.rotate(ang * Math.PI / 180); g.drawImage(src, -GX, -GY); g.setTransform(1, 0, 0, 1, 0, 0);
      if (thr) { var id = g.getImageData(0, 0, S, S), d = id.data; for (var i = 3; i < d.length; i += 4) d[i] = d[i] >= 128 ? 255 : 0; g.putImageData(id, 0, 0); } c.ox = rad; c.oy = rad; return c; }
    [0, TILT].forEach(function (a) { var s = rot(im, a, true), m = rot(mkI, a, true), S = s.width, sg = s.getContext('2d'), sd = sg.getImageData(0, 0, S, S).data, md = m.getContext('2d').getImageData(0, 0, S, S).data;
      var sil = mk(S, S), silg = sil.getContext('2d'), sid = silg.createImageData(S, S), dd = sid.data, dark = new Uint8ClampedArray(sd.length), ord = new Uint8Array(S * S);
      for (var i = 0; i < S * S; i++) { var o = i * 4; if (sd[o + 3] < 128) continue; dd[o] = 10; dd[o + 1] = 6; dd[o + 2] = 20; dd[o + 3] = 255;
        dark[o] = sd[o] * 0.4 + 22 * 0.6 * 1; dark[o + 1] = sd[o + 1] * 0.4 + 20 * 0.6; dark[o + 2] = sd[o + 2] * 0.4 + 40 * 0.6; dark[o + 3] = 255; ord[i] = md[o + 3] > 128 ? Math.max(1, md[o]) : 0; }
      silg.putImageData(sid, 0, 0); sil.ox = s.ox; sil.oy = s.oy;
      HARP[a] = { img: s, sil: sil, src: sd, dark: dark, ord: ord, S: S, ox: s.ox, oy: s.oy, cache: {} }; });
  }
  /* the temper frame: pixels with fill order <= front are lit (the sprite's own colours), a 10-step hot front, the rest dark (the "empty") */
  function temperImg(ang, front) {
    var H2 = HARP[ang], key = R(front); if (H2.cache[key]) return H2.cache[key]; var S = H2.S, c = mk(S, S), g = c.getContext('2d'), id = g.createImageData(S, S), d = id.data, hot = hx('#E8F6FF'), blue = hx('#4AA0FF');
    for (var i = 0; i < S * S; i++) { var o = i * 4; if (H2.src[o + 3] < 128) continue; var od = H2.ord[i], src = (od === 0 || od <= front) ? H2.src : H2.dark;
      d[o] = src[o]; d[o + 1] = src[o + 1]; d[o + 2] = src[o + 2]; d[o + 3] = 255;
      if (od > 0 && od <= front && od > front - 12 && front < 254) { var k = (od - (front - 12)) / 12, c2 = k > 0.6 ? hot : blue; d[o] = d[o] + (c2[0] - d[o]) * 0.75; d[o + 1] = d[o + 1] + (c2[1] - d[o + 1]) * 0.75; d[o + 2] = d[o + 2] + (c2[2] - d[o + 2]) * 0.75; } }
    g.putImageData(id, 0, 0); c.ox = H2.ox; c.oy = H2.oy; return (H2.cache[key] = c);
  }
  function blit(g, c, x, y) { g.drawImage(c, R(x - c.ox), R(y - c.oy)); }

  /* ------------------------------------------------ the HUD pieces (stage px rects, measured from the #hud capture: cap/raw/h-0140 alpha) */
  var P = [
    { n: 'chip', r: [8, 2, 236, 66], m: 'up', d: 0, rd: 520 }, { n: 'goal', r: [8, 68, 234, 26], m: 'up', d: 40, rd: 600 },
    { n: 'pause', r: [250, 8, 96, 66], m: 'up', d: 70, rd: 560 }, { n: 'auto', r: [352, 8, 98, 66], m: 'up', d: 100, rd: 600 },
    { n: 'plate', r: [456, 2, 368, 80], m: 'split', d: 0, rd: 760 },
    { n: 'x1', r: [832, 8, 104, 66], m: 'up', d: 100, rd: 600 }, { n: 'set', r: [941, 8, 122, 66], m: 'up', d: 70, rd: 560 }, { n: 'coins', r: [1066, 4, 208, 68], m: 'up', d: 40, rd: 520 },
    { n: 'modes', r: [556, 84, 168, 36], m: 'up', d: 0, rd: 880 }, { n: 'dmg', r: [1072, 84, 196, 30], m: 'up', d: 0, rd: 880 },
    { n: 'crew', r: [0, 526, 298, 120], m: 'left', d: 120, rd: 300 },
    { n: 'c3', r: [1030, 516, 236, 130], m: 'down', d: 60, rd: 470 }, { n: 'c2', r: [788, 516, 236, 130], m: 'down', d: 120, rd: 420 },
    { n: 'c1', r: [546, 516, 236, 130], m: 'down', d: 180, rd: 370 }, { n: 'weapon', r: [300, 516, 240, 130], m: 'down', d: 380, rd: 120 },
    { n: 'dock', r: [0, 645, 1280, 75], m: 'down', d: 0, rd: 0 } ];
  var PIECEC = {}; function pieceImg(src, p, key) { var k = key + p.n; if (PIECEC[k]) return PIECEC[k]; var c = mk(p.r[2], p.r[3]); c.getContext('2d').drawImage(src, p.r[0], p.r[1], p.r[2], p.r[3], 0, 0, p.r[2], p.r[3]); PIECEC[k] = c; return c; }
  function pieceOff(p, u, dir) {   /* u 0..1 = how far out; returns [dx, dy] */
    var r = p.r, e = dir === 'out' ? ei(u) : 1 - eo(1 - u);
    if (p.m === 'up' || p.m === 'split') return [0, -R((r[1] + r[3] + 12) * e)];
    if (p.m === 'left') return [-R((r[0] + r[2] + 12) * e), 0];
    return [0, R((H - r[1] + 12) * e)];
  }
  /* exit: each piece leaves toward its nearest edge (a 60 ms anticipation dip first); the plate cracks and splits; the WEAPON card leaves LAST, after a glint */
  function drawHudExit(c, t) {
    var a = t - T.exit;
    P.forEach(function (p) {
      var img = pieceImg(HUDX, p, 'x'), u = clamp((a - p.d - 60) / 320, 0, 1), ant = a - p.d >= 0 && a - p.d < 60 ? 3 : 0;
      if (u >= 1) return;
      if (p.m === 'split') {
        var hw = p.r[2] / 2, ss = a < 0 ? 0 : seg(a, 120, 520);
        if (a < 120) { c.drawImage(img, p.r[0], p.r[1] + (a > 0 && a < 60 ? 2 : 0)); if (a >= 30) { c.fillStyle = '#FFF0C8'; c.fillRect(p.r[0] + hw - 1, p.r[1] + 6, 2, p.r[3] - 12); } return; }
        [-1, 1].forEach(function (s) { c.save(); var px = p.r[0] + hw + s * (hw / 2) + s * 60 * ei(ss), py = p.r[1] + p.r[3] / 2 - 300 * ei(ss) + 30 * Math.sin(ss * 3);
          c.translate(R(px), R(py)); c.rotate(s * 0.5 * ei(ss)); c.drawImage(img, s < 0 ? 0 : hw, 0, hw, p.r[3], -hw / 2, -p.r[3] / 2, hw, p.r[3]); c.restore(); });
        return; }
      var o = pieceOff(p, u, 'out'), dy = o[1] + (p.m === 'up' ? ant : p.m === 'down' ? -ant : 0), dx = o[0] + (p.m === 'left' ? ant : 0);
      c.drawImage(img, p.r[0] + dx, p.r[1] + dy);
      if (p.n === 'weapon' && a > 140 && a < 400) { var gx = p.r[0] + R((a - 140) / 260 * (p.r[2] + 40)) - 20; c.fillStyle = 'rgba(255,248,220,0.55)'; for (var k = 0; k < p.r[3]; k += 2) c.fillRect(gx + (k >> 2), p.r[1] + dy + k, 6, 2); }
    });
  }
  /* return: each piece comes back from where it left, reading the LIVE captured HUD frame (cards charge, coins fly into the purse, the plate updates) */
  var RESTC = null;
  function drawHudReturn(c, t, hud) {
    var a = t - T.ret;
    if (!RESTC) RESTC = mk(W, H); var rg = RESTC.getContext('2d'); rg.clearRect(0, 0, W, H); rg.drawImage(hud, 0, 0);
    P.forEach(function (p) { rg.clearRect(p.r[0], p.r[1], p.r[2], p.r[3]); });
    if (a > 700) c.drawImage(RESTC, 0, 0);   /* coins in flight, the boss banner: they belong to the game once its frame is back */
    P.forEach(function (p) {
      var u = 1 - clamp((a - p.rd) / 300, 0, 1); if (a < p.rd) u = 1; if (u >= 1) return;
      var o = pieceOff(p, u, 'in'), land = a - p.rd - 300, bump = land >= 0 && land < 70 ? (p.m === 'down' ? -3 : p.m === 'up' ? 3 : 0) : 0;
      c.drawImage(hud, p.r[0], p.r[1], p.r[2], p.r[3], p.r[0] + o[0], p.r[1] + o[1] + bump, p.r[2], p.r[3]);
      if (p.n === 'weapon') weaponCardNew(c, p, a - p.rd - 300, o[1] + bump);
    });
  }
  /* the WEAPON card back first: a blue glint sweeps the new picture, a NEW tag pops, and a thread of light runs from the card to his hand */
  function weaponCardNew(c, p, a, dy) {
    if (a < 0) return; var x0 = p.r[0], y0 = p.r[1] + dy;
    if (a < 380) { var gx = x0 + R(a / 380 * (p.r[2] + 40)) - 20; c.fillStyle = 'rgba(200,232,255,0.6)'; for (var k = 0; k < p.r[3]; k += 2) c.fillRect(gx + (k >> 2), y0 + k, 8, 2); }
    if (a > 120 && a < 2600) { var s = a < 220 ? 2 : 0, tag = ptxt('NEW', 11, '#FFFFFF', INK); var bx = x0 + 182, by = y0 + 2 - s;
      c.fillStyle = INK; c.fillRect(bx - 2, by - 2, tag.width * 2 + 4, tag.height * 2 - 4); c.fillStyle = '#2F7AD8'; c.fillRect(bx, by, tag.width * 2, tag.height * 2 - 8); c.drawImage(tag, bx, by - 3, tag.width * 2, tag.height * 2); }
  }

  /* ------------------------------------------------ small UI pieces (on the game's 2 px grid) */
  var UI = null;   /* 640x360 art canvas for every UI layer: titles, the counter, the card, the letterbox */
  function letterbox(g, k) { var h = R(28 * clamp(k, 0, 1)); if (!h) return; g.fillStyle = '#05030A'; g.fillRect(0, 0, 320 * 2, h); g.fillRect(0, 360 - h, 640, h); }

  /* THE LUCK (owner 188: "what happened to the BIG luck that was in the middle"): every time luck RISES it gets its BIG CENTRE moment.
     It comes to the middle huge (b12's kit.js style, his refs/01 + refs/25), the cause tag SLAMS in and multiplies it, the reels roll and lock digit by digit
     (b12's honest slot reel: a blur window, then only the TRUE digit drops in), it pops and shakes; only then does it fly to its dock, and the stream feeds the chest.
     Every number shown is the real value: x1 -> x4 (BOSS SLAIN x4) -> x12 (STAGE III BREAK x3). */
  T.cnt = EP[0].enter;
  var CEN = { x: 320, y: 106, F: 110 }, DOCK = { x: 66, y: 62, F: 34 };
  function luckAt(t) { var v = 1; EP.forEach(function (e) { if (t >= e.r0) v = e.disp; }); return v; }
  function epAt(t) { for (var i = 0; i < EP.length; i++) { var e = EP[i]; if (e.seal && t < e.seal.snap) continue; if (t >= e.enter && t < e.home) return e; } return null; }
  function lkPos(t) { var e = epAt(t), u = 1; if (e) { if (!e.seal || t >= e.enter + 220) u = 0; else u = 1 - sm(seg(t, e.enter, e.enter + 220)); if (t >= e.leave) u = sm(seg(t, e.leave, e.home)); }
    var F = R(CEN.F + (DOCK.F - CEN.F) * u); F = F - F % 2; return { x: R(CEN.x + (DOCK.x - CEN.x) * u), y: R(CEN.y + (DOCK.y - CEN.y) * u), F: F, u: u, e: e }; }
  function mulTxt(m) { return '\u00d7' + (Math.abs(m - R(m)) < 0.005 ? R(m) : m.toFixed(2)); }
  function drawLuckNum(g, t, x, y, F, sh) {
    /* 'x' + digits; during a roll, digits not locked yet are slot windows with a green blur; each true digit drops in from above 110 ms before it locks */
    var cur = null; EP.forEach(function (tg) { if ((!tg.seal || t >= tg.seal.snap) && t >= tg.r0 && t < tg.done + 1) cur = tg; });
    var v = luckAt(t), str = String(v), st = K.ST.luck, rx = K.raster('x', F, st), adv = [rx.w + R(F * 0.04)], tot = adv[0];
    for (var i = 0; i < str.length; i++) { var r0 = K.raster(str[i], F, st); adv.push(r0.w + R(F * 0.04)); tot += r0.w + R(F * 0.04); }
    var X = R(x - tot / 2) + sh, cx = X; g.drawImage(rx.c, R(cx - rx.ax), R(y - rx.cy)); cx += adv[0];
    for (i = 0; i < str.length; i++) { var r = K.raster(str[i], F, st), Xd = R(cx - r.ax), Yd = R(y - r.cy), hop = 0;
      if (cur) { var lt = cur.lock[i], since = t - lt;
        if (t < lt) { var cellS = r.cap + 2 * st.o + 3, wx = Xd + r.ax - 1, wy = Yd + r.capTop - st.o - 1, ww = R(r.w) + 2, drop = seg(t, lt - 110, lt);
          g.fillStyle = K.INK; g.fillRect(wx + 1, wy + 1, ww, cellS); g.fillStyle = K.G.line; g.fillRect(wx, wy, ww, cellS); g.fillStyle = '#0E2A18'; g.fillRect(wx + 1, wy + 1, ww - 2, cellS - 2);
          var sp = R((t - cur.r0) * 0.45) % cellS; for (var sk = 0; sk < 3; sk++) { var sxk = wx + 3 + R((sk + 0.5) / 3 * (ww - 7)); for (var yk = 0; yk < cellS - 2; yk++) { var ph = (yk + sp + sk * 5) % 9; if (ph < 5) { g.fillStyle = ph < 2 ? K.G.a : K.G.c; g.fillRect(sxk, wy + 1 + yk, sk === 1 ? 3 : 2, 1); } } }
          if (drop > 0) { g.save(); g.beginPath(); g.rect(wx, wy, ww, cellS); g.clip(); g.drawImage(r.c, Xd, Yd - R((1 - eback(drop, 1.6)) * cellS)); g.restore(); }
          cx += adv[i + 1]; continue; }
        if (since < 150) hop = -R(Math.sin(since / 150 * Math.PI) * F * 0.06); if (since >= 0 && since < 50) r = K.raster(str[i], F, K.ST.flash1); }
      g.drawImage(r.c, Xd, Yd + hop); cx += adv[i + 1]; }
    return { x0: X, x1: X + tot, y: y };
  }
  function drawCounter(g, t) {
    var a = t - EP[0].enter; if (a < 0) return; var out = RARE ? seg(t, T.k1 - 200, T.k1 + 100) : 0; if (out >= 1) return;
    var P = lkPos(t), e = P.e;
    /* the world dims behind the big number while it is in the middle */
    if (e) { var dk = 0.42 * (1 - P.u) * eo(seg(t, e.enter, e.enter + 200)); if (dk > 0.01) { g.fillStyle = 'rgba(6,4,14,' + dk.toFixed(3) + ')'; g.fillRect(0, 28, 640, 304); } }
    /* the dock plate */
    if (P.u > 0.6 || (!e && a > 0)) { var px = 14 - R(110 * ei(out)); g.fillStyle = K.INK; g.fillRect(px - 2, 32, 108, 56); g.fillStyle = '#10241A'; g.fillRect(px, 34, 104, 52); g.fillStyle = '#2E8C46'; g.fillRect(px, 34, 104, 2); }
    var F = P.F; if (!EP[0].seal && a < 220) { var k0 = a < 110 ? 0.6 : a < 176 ? 1.12 : 1; F = R(CEN.F * k0); F -= F % 2; }
    var dy = 0, sx = 0; EP.forEach(function (tg, i) { if (tg.seal && t < tg.seal.snap) return; var pa = t - tg.done; if (pa >= 0 && pa < 520) { dy = pa < 60 ? 4 : pa < 280 ? -R((10 + 5 * i) * Math.sin((pa - 60) / 220 * Math.PI)) : 0; sx = pa >= 280 && pa < 460 ? (Math.floor(pa / 33) % 2 ? 2 + i : -2 - i) : 0; } });
    var x = P.x - R(130 * ei(out)), y = P.y + dy;
    var lF = Math.max(12, R(F * 0.3)), lb = K.text(g, 'LUCK', lF, K.ST.luckL2, x + sx, y - R(F * 0.52), 'c');
    if (P.u < 0.5) { K.drawClover(g, lb.x0 - lF * 0.9, y - R(F * 0.52), R(lF * 1.1), 'luck', Math.cos(t / 300)); K.drawClover(g, lb.x1 + lF * 0.9, y - R(F * 0.52), R(lF * 1.1), 'luck', Math.cos(t / 300 + 1.5)); }
    var nb = drawLuckNum(g, t, x, y, F, sx);
    /* THE STEP: the stage the chest just reached slams in as a tag with its multiplier (1/p), dives into the number; the reels roll and lock on the true value */
    EP.forEach(function (tg, i) { if (tg.seal && t < tg.seal.snap) return; var ca = t - tg.tag; if (ca < 0 || ca > 1300) return;
      var mS = mulTxt(tg.m), ty = R(CEN.y + 64), col = tg.seal ? (tg.seal.to === 2 ? K.ST.word(RC.R, 2) : K.ST.word(RC.U, 2)) : K.ST.cream;
      if (ca < 330) { var u = eo(seg(ca, 0, 170)), mul = ca < 170 ? 1.5 : ca < 205 ? 1.2 : 1, X = R(700 - 380 * u), dv = ca >= 170 && ca < 240 ? 3 : 0;
        K.text(g, tg.s, R(22 * mul), col, X - 26, ty + dv, 'r'); K.text(g, mS, R(40 * mul), K.ST.luckGold, X - 12, ty + dv, 'l');
        if (ca >= 170 && ca < 240) { g.fillStyle = '#FFF4DA'; g.fillRect(X - 180, ty + 16, 260, 2); } }
      else { var dv2 = seg(ca, 330, 430); if (dv2 < 1) K.text(g, mS, R(40 * (1 - 0.5 * dv2)), K.ST.luckGold, R(330 + (CEN.x - 330) * eo(dv2)), R(ty + (CEN.y - ty) * eo(dv2)), 'c');
        if (!(ca > 1000 && Math.floor(ca / 66) % 2)) K.text(g, tg.s + '  ' + mS, 16, col, CEN.x, ty + 4, 'c'); }
      K.ring(g, t, tg.r0, CEN.x, CEN.y, 20, 150, 420, K.G.a, 2, 0.55, 22); K.burst(g, t, tg.r0, CEN.x, CEN.y, 26, 7 + i, { sp: 0.3, life: 650, s: 3 });
      K.burst(g, t, tg.done, nb.x1, CEN.y - 10, 18, 31 + i, { sp: 0.22, life: 520, s: 2 }); });
    if (a < 300) K.burst(g, t, EP[0].enter, CEN.x, CEN.y, 20, 3, { sp: 0.25, life: 500, s: 3 });
  }
  /* the luck stream: cream-gold motes on one curve from the counter into the straining seal; identical for every outcome */
  function drawStream(g, t, s, sealScr) {
    var a = t - (s.start + 100), b = s.snap - 50; if (a < 0 || t > b + 120) return; var x0 = DOCK.x + 30, y0 = DOCK.y, x3 = sealScr[0] / 2, y3 = sealScr[1] / 2;
    var x1 = x0 + 90, y1 = y0 - 30, x2 = x3 - 30, y2 = y3 - 120;
    for (var k = 0; k < 18; k++) { var u = ((t - s.start) / 520 + k / 18) % 1; if (t > b) u = Math.max(u, (t - b) / 120 + k / 18 * 0.2); if (u > 1) continue;
      var born = k / 18 * 520; if (t - s.start - 100 < born * 0.5) continue;
      var m = 1 - u, X = m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3, Y = m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3;
      g.fillStyle = k % 3 ? K.G.a : K.G.hi; g.fillRect(R(X), R(Y), 2, 2); if (k % 2) { g.fillStyle = K.G.c; g.fillRect(R(X) - 1, R(Y) + 1, 1, 1); } }
  }

  /* ------------------------------------------------ the close shot (6 px): the chest, its seals, the climb */
  var SEALX = [-20, 0, 20], SEALY = 97;
  function tierAt(t) { var k = 0; SEAL.forEach(function (s) { if (t >= s.snap + hitStop(s) && s.out === 'U') k = s.to; }); return k; }
  function hitStop(s) { return s.out === 'U' ? (s.to === 2 ? 90 : 70) : 0; }
  function chestKey(k) { return ['c', 'u', 'r'][k]; }
  function camShake(t) { var dx = 0, dy = 0; SEAL.forEach(function (s) { var a = t - s.snap; if (a >= 0 && a < 34) dy = 1; if (s.out === 'U' && a >= hitStop(s) && a < hitStop(s) + 100) dx = (Math.floor(a / 33) % 2 ? -1 : 1); }); return [dx, dy]; }
  function drawClose(c, t, camY) {
    var g = STAGE.shot(6), cy = camY == null ? CAMY : camY, sh = camShake(t);
    g.drawImage(WARMC, CAMX + sh[0], cy + sh[1], CW, CH_, 0, 0, CW, CH_);
    var tier = tierAt(t), lit = RARE && t >= rareT();
    if (lit) { var la = t - rareT(), dim = 0.34 * eo(la / 220); g.fillStyle = 'rgba(10,8,34,' + dim.toFixed(3) + ')'; g.fillRect(0, 0, CW, CH_);
      var rad = R(150 * eo(la / 380)) + (la > 600 ? R(2 * Math.sin(la / 260)) : 0); g.save(); bandClip(g, LIGHT.x - CAMX - sh[0], LIGHT.y - cy - sh[1], rad); g.drawImage(LIT, CAMX + sh[0], cy + sh[1], CW, CH_, 0, 0, CW, CH_); g.restore(); }
    if (lit) rays(g, t, LIGHT.x - CAMX + sh[0], LIGHT.y - cy + sh[1]);
    var spot = t < T.k1 ? 1 : 1 - seg(t, T.k1, T.open); if (!lit) spotlight(g, spot * seg(t, T.close, T.close + 80), cy);
    var bx = CHX, by = CHB - (cy - CAMY);
    /* the landing (b15 GOLD: squash, dust ring, three coins bounce) */
    var la2 = t - T.close, sqx = 0, sqy = 0; if (la2 >= 0 && la2 < 180) { var k2 = 1 - la2 / 180; sqy = R(6 * k2); sqx = R(5 * k2); }
    var sink = 0; SEAL.forEach(function (s) { var a = t - s.snap; if (s.out === 'S' && a >= 60 && a < 760) sink = 1; });
    var hop = 0; SEAL.forEach(function (s) { var a = t - s.snap - hitStop(s); if (s.out === 'U' && a >= 0 && a < 200) hop = -R(4 * Math.sin(a / 200 * Math.PI)); });
    var knock = 0; if (RARE) [T.k1, T.k2].forEach(function (kt) { var a = t - kt; if (a >= 0 && a < 120) knock = a < 40 ? -3 : a < 80 ? 1 : 0; });
    var opened = RARE && t >= T.open, img = opened ? CHR.open : CHR[chestKey(tier)];
    var cw = img.width + sqx * 2, ch = img.height - sqy;
    g.fillStyle = 'rgba(20,10,4,0.45)'; g.fillRect(bx - 34, by - 1, 68, 3);
    /* the surge wipe: the new tier spreads outward from the seal that broke (b11) */
    var wipe = null; SEAL.forEach(function (s) { var a = t - s.snap - hitStop(s); if (s.out === 'U' && a >= 0 && a < 220) wipe = { s: s, k: a / 220 }; });
    var X0 = R(bx - cw / 2) + sh[0], Y0 = R(by - ch + sink + hop + knock) + sh[1];
    if (wipe && !opened) { var old = CHR[chestKey(wipe.s.from)], nw = CHR[chestKey(wipe.s.to)], sxp = bx + SEALX[wipe.s.i], rr = R(80 * eo(wipe.k));
      g.drawImage(old, X0, Y0, cw, ch); g.save(); g.beginPath(); g.rect(sxp - rr, 0, rr * 2, 120); g.clip(); g.drawImage(nw, X0, Y0, cw, ch); g.restore();
      g.fillStyle = wipe.s.to === 2 ? '#C8E6FF' : '#D4FFD0'; if (rr < 40) { g.fillRect(sxp - rr, Y0 + 20, 1, ch - 30); g.fillRect(sxp + rr, Y0 + 20, 1, ch - 30); } }
    else g.drawImage(img, X0, Y0 + (opened ? img.height - CHR.r.height + 4 : 0) - (opened ? 0 : 0), cw, ch);
    if (!wipe && t >= T.close + 600) { var sp2 = (t - T.close) % 1300; if (sp2 < 360) { var band = mk(cw, ch), bg2 = band.getContext('2d'); bg2.drawImage(tintC(img, lit ? '#E8F6FF' : '#FFF8DC'), 0, 0, cw, ch); bg2.globalCompositeOperation = 'destination-in'; bg2.fillStyle = '#000'; var bxp = R(sp2 / 360 * (cw + 40)) - 20; bg2.beginPath(); bg2.moveTo(bxp, 0); bg2.lineTo(bxp + 6, 0); bg2.lineTo(bxp + 6 - 16, ch); bg2.lineTo(bxp - 16, ch); bg2.closePath(); bg2.fill(); g.globalAlpha = 0.55; g.drawImage(band, X0, Y0); g.globalAlpha = 1; } }
    if (lit && !opened) { g.drawImage(CHR.rim, X0, Y0, cw, ch); g.drawImage(CHR.rim, X0, Y0 + 1, cw, ch); }
    var ia = t - rareT(); if (RARE && ia >= -34 && ia < 0) { g.fillStyle = '#0E2C66'; g.fillRect(0, 0, CW, CH_); g.drawImage(tintC(CHR.r, '#D8F0FF'), X0, Y0, cw, ch); }
    /* the chain and the seals (pre-snap: schedule only) */
    if (!opened && t >= T.close) drawSeals(g, t, bx + sh[0], by - CHB + SEALY + sink + hop + knock + sh[1]);
    /* the sigh: grey wax smoke + grey motes leave the broken seal (luck going back out) */
    SEAL.forEach(function (s) { if (s.out !== 'S') return; var a = t - s.snap; if (a < 0 || a > 1200) return; var sx = bx + SEALX[s.i], sy = by - CHB + SEALY;
      for (var k = 0; k < 9; k++) { var st = k * 25, la = a - st; if (la < 0) continue; var life = 750 + 350 * hash(k, s.i), u = la / life; if (u > 1) continue; var ang = -1.9 + k * 0.42, dist = (14 + 16 * hash(k, 7)) * (1 - Math.exp(-4 * u));
        var r = 1 + R(3 * u + hash(k, 3)), x = R(sx + Math.cos(ang) * dist), y = R(sy - 3 + Math.sin(ang) * dist * 0.8 - 6 * u); if (u > 0.6 && (x + y) % 2) continue;
        g.fillStyle = u < 0.3 ? '#C8C4CC' : '#9A96A0'; g.fillRect(x - r, y - r, r * 2, r * 2); } });
    /* RARE light: motes rising in the light; the gem's flare */
    if (lit && !opened) { var la3 = t - rareT(); for (var k3 = 0; k3 < 26; k3++) { var ph = (la3 / 1800 + hash(k3, 11)) % 1, mx = R(LIGHT.x - CAMX + (hash(k3, 5) - 0.5) * 150), my = R(110 - ph * 100); if (Math.hypot(mx - (LIGHT.x - CAMX), my - (LIGHT.y - cy)) > 120) continue; g.fillStyle = k3 % 3 ? '#8CC8FF' : '#E8F6FF'; g.fillRect(mx, my, 1, 1); }
      if (la3 < 260) { var fr = R(4 + la3 / 20); g.fillStyle = '#E8F6FF'; g.fillRect(LIGHT.x - CAMX - fr, LIGHT.y - cy, fr * 2 + 1, 1); g.fillRect(LIGHT.x - CAMX, LIGHT.y - cy - fr, 1, fr * 2 + 1); } }
    /* the landing dust + coins */
    if (la2 >= 0 && la2 < 700) { var dr = R(10 + la2 * 0.09); for (var q = -1; q <= 1; q += 2) for (var k4 = 0; k4 < 4; k4++) { if ((la2 / 70 | 0) % 3 === 2 && k4 === 3) continue; g.fillStyle = la2 < 300 ? '#E8C890' : '#B89060'; g.fillRect(R(bx + q * (36 + dr * 0.5 + k4 * 3)), by - 1 - k4 % 2, 2, 1); }
      [[-44, 0], [40, 90], [-30, 160]].forEach(function (cn, i) { var ca = la2 - cn[1]; if (ca < 0) return; var ux = bx + cn[0] + (i - 1) * ca * 0.02, uy = by - 2 - Math.abs(Math.sin(ca / 170 * Math.PI)) * 14 * Math.exp(-ca / 400); g.fillStyle = INK; g.fillRect(R(ux) - 2, R(uy) - 2, 5, 5); g.fillStyle = GOLD; g.fillRect(R(ux) - 1, R(uy) - 1, 3, 3); g.fillStyle = '#FFF4C8'; g.fillRect(R(ux) - 1, R(uy) - 1, 1, 1); }); }
    return g;
  }
  /* RARE = light in the space: five hard-edged blue rays fan up from the gem and turn slowly (they also carry the hold's motion) */
  function rays(g, t, gx, gy) { var la = t - rareT(), k = eo(la / 300); if (k <= 0) return; g.save();
    for (var i = 0; i < 5; i++) { var an = -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(la / 650 + i * 1.3) * 0.12, sp = 0.07 + 0.02 * (i % 2), L = 200 * k;
      g.fillStyle = i % 2 ? 'rgba(140,200,255,0.16)' : 'rgba(200,232,255,0.20)'; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(an - sp) * L, gy + Math.sin(an - sp) * L); g.lineTo(gx + Math.cos(an + sp) * L, gy + Math.sin(an + sp) * L); g.closePath(); g.fill(); }
    g.restore(); }
  function rareT() { var s = SEAL[2]; return s.snap + hitStop(s); }
  function bandClip(g, cx, cy, r) { g.beginPath(); for (var y = -r; y <= r; y++) { var hw = Math.floor(Math.sqrt(Math.max(0, r * r - y * y))); g.rect(R(cx - hw), R(cy + y), hw * 2 + 1, 1); } g.clip(); }
  /* the spotlight (b15) with TWO levels only (his "target rings" note on b11): a cone from above, darkness outside */
  function spotlight(g, k, cy) { if (k <= 0) return; var top = -(cy - CAMY); g.fillStyle = 'rgba(8,4,16,' + (0.5 * k).toFixed(3) + ')';
    for (var y = 0; y < CH_; y++) { var hw = R(30 + (y - top) * 0.32); if (y < top) hw = 30; var l = CHX - hw, r = CHX + hw; g.fillRect(0, y, Math.max(0, l), 1); g.fillRect(r, y, CW - r, 1); }
  }
  function drawSeals(g, t, bx, sy) {
    /* the gold chain across the front (chains.png row 1), cut where a seal has snapped */
    var cut = SEAL.filter(function (s) { return t >= s.snap; }).map(function (s) { return bx + SEALX[s.i]; });
    for (var x = bx - 35; x < bx + 35; x += 1) { var gap = cut.some(function (cx) { return Math.abs(x - cx) < 9; }); if (gap) continue; g.drawImage(IM.chains, ((x - (bx - 35)) % 80), 9, 1, 9, x, sy - 4, 1, 9); }
    SEAL.forEach(function (s, i) { var x = bx + SEALX[i], a = t - s.snap, f;
      if (a >= 0) { if (a > 300) return; f = sealF(3, a < 33 ? 0 : Math.min(3, 1 + Math.floor((a - 33) / 80))); g.drawImage(f, x - 24, sy - 20); return; }
      if (t >= s.snap - 450) f = sealF(2, Math.min(2, Math.floor((t - (s.snap - 450)) / 150)));
      else if (t >= s.start) f = sealF(1, Math.floor((t - s.start) / 166) % 2);
      else f = sealF(0, 0);
      var th = t >= s.snap - 180 && Math.floor(t / 33) % 2 ? 1 : 0;   /* the strain: the seal throbs (identical for both outcomes) */
      g.drawImage(f, x - 24 + th, sy - 20); });
  }

  /* ------------------------------------------------ the weapon segment */
  var HERO = { x: 70, fy: 114 }, HCAMX = 196;
  function capSpr(anim, tick) { return DJ.spr(DJ.hero, anim, tick, false, '#010101', '', 1); }
  function grip(anim, tick) { return (window.M4 && M4.grip && M4.grip(anim, tick, false)) || { dx: 0, dy: -46, ang: 0 }; }
  function heroTick(t) { var a = t - T.catchT; if (a < 0) return 2; if (a < 300) return 2; return 6 + Math.floor((a - 300) / 450) % 5; }
  function drawRise(c, t) {   /* the chest opens; the harpoon rises out of it as a black silhouette and the camera tilts up with it; it ignites tip-first */
    var u = seg(t, T.rise0, T.rise1), camY = R(CAMY - 104 * sm(seg(t, T.rise0 + 150, T.rise1 + 150)));
    var g = drawClose(c, t, camY);
    /* the beam from the open chest (RARE: a column of blue light, not lightning) */
    var bx = CHX, mouth = CHB - (camY - CAMY) - 37, ba = t - T.open;
    if (ba >= 0) { var bw = R(6 + 6 * eo(ba / 200)); g.fillStyle = 'rgba(74,160,255,0.28)'; g.fillRect(bx - bw - 4, 0, (bw + 4) * 2, mouth); g.fillStyle = 'rgba(200,232,255,0.45)'; g.fillRect(bx - bw, 0, bw * 2, mouth); g.fillStyle = '#E8F6FF'; g.fillRect(bx - 1, 0, 3, mouth); }
    if (t >= T.rise0) {
      var mouthW = CAMY + CHB - 55 + 16, gw0 = mouthW + GY + 2, gw1 = CAMY - 30, gw = gw0 + (gw1 - gw0) * eo(u);   /* the grip, in world art px */
      var Hh = HARP[0], ig = seg(t, T.ign0, T.ign1), dropY = t >= T.drop0 ? R(ei(seg(t, T.drop0, T.drop0 + 150)) * 160) : 0;
      var hang = t >= T.rise1 ? R(Math.sin((t - T.rise1) / 160)) : 0, yy = R(gw - camY);
      g.save(); g.beginPath(); g.rect(0, 0, CW, t >= T.drop0 ? CH_ : Math.max(0, mouthW - camY)); g.clip();
      var X = bx, Y = yy + hang + dropY;
      if (ig <= 0) { blit(g, Hh.sil, X, Y); rimBlue(g, Hh, X, Y); }
      else { blit(g, Hh.img, X, Y); var rowCut = R(-GY - 9 + (66 + 9) * ig); g.save(); g.beginPath(); g.rect(0, Y + rowCut, CW, 200); g.clip(); blit(g, Hh.sil, X, Y); g.restore();
        if (ig < 1) { g.fillStyle = '#E8F6FF'; g.fillRect(X - 6, Y + rowCut, 13, 1); g.fillStyle = '#8CC8FF'; g.fillRect(X - 9, Y + rowCut - 1, 19, 1); } }
      if (t >= T.ign1 && t < T.ign1 + 300) { var fa = t - T.ign1, rr = R(6 + fa / 12); g.fillStyle = 'rgba(232,246,255,' + (0.8 * (1 - fa / 300)).toFixed(2) + ')'; for (var k = 0; k < 12; k++) { var an = k / 12 * 6.283; g.fillRect(R(X + Math.cos(an) * rr), R(Y - 30 + Math.sin(an) * rr * 1.3), 2, 2); } }
      g.restore(); }
    return g;
  }
  function rimBlue(g, Hh, X, Y) { /* a 1 px blue rim on the silhouette's sides, from the beam behind it */ g.globalAlpha = 0.9; g.drawImage(Hh.sil, R(X - Hh.ox) + 1, R(Y - Hh.oy)); g.globalAlpha = 1; }
  function drawHero(c, t) {
    var g = STAGE.shot(6); g.drawImage(WARMC, HCAMX, CAMY, CW, CH_, 0, 0, CW, CH_);
    /* RARE light stays: a soft blue key from the harpoon falls on his side of the deck (LIT shifted) */
    var tick = heroTick(t), gp = grip('victory', tick), hx2 = HERO.x + gp.dx, hy2 = HERO.fy + gp.dy, ca = t - T.catchT;
    var fall = ca < 0 ? R(-150 * (1 - seg(t, T.hero, T.catchT))) : 0;
    var temp = t >= T.tm, front = temperFront(t), Hh = HARP[TILT];
    var wimg = temp ? temperImg(TILT, front) : Hh.img;
    blit(g, wimg, hx2, hy2 + fall);
    g.drawImage(capSpr('victory', tick), R(HERO.x - 100), R(HERO.fy - 130));
    if (ca >= 0 && ca < 67) { g.fillStyle = ca < 34 ? '#0E2C66' : '#2F7AD8'; g.globalAlpha = 0.5; g.fillRect(0, 0, CW, CH_); g.globalAlpha = 1; blit(g, Hh.sil, hx2, hy2); }
    if (ca >= 0 && ca < 400) { var rr = R(6 + ca / 14); g.fillStyle = '#8CC8FF'; for (var k = 0; k < 16; k++) { var an = k / 16 * 6.283; if ((k + (ca / 66 | 0)) % 2) continue; g.fillRect(R(hx2 + Math.cos(an) * rr), R(hy2 + Math.sin(an) * rr * 0.8), 1, 1); } }
    /* the living result: a glint runs up the shaft every 1.4 s once tempered */
    if (t > T.stamp) { var gl = (t - T.stamp) % 1400; if (gl < 300) { var gu = gl / 300; var ang = TILT * Math.PI / 180, L = 60 * gu, px = R(hx2 + Math.sin(ang) * L), py = R(hy2 - Math.cos(ang) * L); g.fillStyle = '#FFFFFF'; g.fillRect(px, py, 1, 1); g.fillStyle = '#C8E6FF'; g.fillRect(px - 1, py + 1, 3, 1); } }
    return { g: g, hx: hx2, hy: hy2 };
  }
  function temperFront(t) { if (t < T.dark1) return 0; var lv = 0, f = 0; for (var i = 0; i <= GRADE; i++) { var st = i === 0 ? T.dark1 : T.reach[i - 1] + 90; if (t >= st) { var u = seg(t, st, T.reach[i]); f = (i + eo(u)) / 7 * 255; } } return Math.min(255, f); }
  function gradeIdx(t) { var k = -1; T.reach.forEach(function (rt, i) { if (t >= rt) k = i; }); return k; }
  /* the temper ladder (b13 / his refs/02 bottom row): F..S beside the blade, each lights as the front passes; the result stamps */
  function drawTemperUI(g, t, hx2, hy2) {
    if (t < T.tm) return; var k = gradeIdx(t), x = R(hx2 * 3 + 44), y0 = R(hy2 * 3 - 14);
    for (var i = 0; i < 7; i++) { var y = y0 - i * 24, on = i <= k, cur = i === k && t - T.reach[i] < 200; var col = on ? (i === GRADE && t >= T.stamp ? '#8CC8FF' : '#FFF4D8') : '#4A4058';
      tx(g, GL[i], cur ? 30 : 22, col, INK, x + (cur ? 4 : 0), y - (cur ? 2 : 0)); }
  }
  function gradeSeal(g, x, y, mul) {   /* a round blue-steel seal with B, drawn natively at each step size */
    var r = R(15 * mul); g.fillStyle = INK; for (var yy = -r - 1; yy <= r + 1; yy++) { var hw = Math.floor(Math.sqrt(Math.max(0, (r + 1) * (r + 1) - yy * yy))); g.fillRect(x - hw, y + yy, hw * 2 + 1, 1); }
    for (yy = -r; yy <= r; yy++) { hw = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy))); g.fillStyle = yy < -r / 3 ? '#C8E6FF' : yy < r / 3 ? '#4AA0FF' : '#1C55A8'; g.fillRect(x - hw, y + yy, hw * 2 + 1, 1); }
    tx(g, GL[GRADE], R(24 * mul), '#FFFFFF', INK, x, y + 1);
  }
  /* the end card (UI, 2 px): RARE / name / POWER (the biggest number) / +N% vs yours / the grade seal / EQUIP NOW + COLLECT. No odds below EPIC; no timer. */
  var POWER = 860, YOURS = 620, LUCKN = 0;
  function drawCard(g, t) {
    if (t < T.card) return; var a = t - T.card, sx = R(330 * (1 - eo(a / 260))), x = 380 + sx, y = 46;
    g.fillStyle = INK; g.fillRect(x - 2, y - 2, 250, 268); g.fillStyle = '#1A1428'; g.fillRect(x, y, 246, 264); g.fillStyle = '#2F7AD8'; g.fillRect(x, y, 246, 3); g.fillRect(x, y + 261, 246, 3);
    tx(g, 'RARE', 40, RC.R, INK, x + 123, y + 26, null, '#0E2C66');
    tx(g, "WHALER'S HARPOON", 20, CREAM, INK, x + 123, y + 56);
    tx(g, 'POWER', 13, '#9A90B0', null, x + 18, y + 84, 'l');
    var pv = t < T.pow0 ? 0 : POWER * eo(seg(t, T.pow0, T.pow1)), land = t - T.pow1, bump = land >= 0 && land < 90 ? -3 : 0;
    tx(g, fmt(pv), 52, '#FFFFFF', INK, x + 18, y + 116 + bump, 'l', '#5A5070');
    if (t >= T.stamp) { var sa = t - T.stamp, mul = sa < 34 ? 1.4 : sa < 68 ? 1.2 : 1; gradeSeal(g, x + 196, y + 112, mul); }
    if (t >= T.vs) { var va = t - T.vs; tx(g, '+' + R((POWER / YOURS - 1) * 100) + '% VS YOURS', 17, RC.U, INK, x + 18 + (va < 120 ? R(10 * (1 - va / 120)) : 0), y + 148, 'l'); }
    if (t >= T.vs + 250) { var n1 = R(1 + (LUCKN - 1) * eo(seg(t, T.vs + 250, T.vs + 850))), w0 = tx(g, 'LUCK x' + LUCKN + '  =  1 IN ', 14, '#B4F57A', INK, x + 18, y + 168, 'l'); tx(g, fmt(n1), 18, '#FFFFFF', INK, x + 18 + w0, y + 167, 'l'); }
    if (t >= T.btn) { var ba = t - T.btn, by = y + 186 + (ba < 150 ? R(30 * (1 - eo(ba / 150))) : 0), press = t >= T.tapP && t < T.equip + 60 ? 2 : 0;
      g.fillStyle = INK; g.fillRect(x + 14, by - 2 + press, 218, 38); g.fillStyle = t >= T.tapP ? '#FFF0B0' : '#FFC83A'; g.fillRect(x + 16, by + press, 214, 34); g.fillStyle = '#B07810'; g.fillRect(x + 16, by + 30 + press, 214, 4);
      tx(g, 'EQUIP NOW', 22, INK, null, x + 123, by + 16 + press);
      if (Math.floor(ba / 900) % 2 === 0 && ba % 900 < 200 && t < T.tap0) { var sw = R((ba % 900) / 200 * 240); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 16 + Math.min(sw, 210), by, 4, 30); }
      g.fillStyle = INK; g.fillRect(x + 70, by + 40, 106, 26); g.fillStyle = '#2A2238'; g.fillRect(x + 72, by + 42, 102, 22); tx(g, 'COLLECT', 14, '#B0A8C8', null, x + 123, by + 53); }
  }
  /* the simulated tap: a pointing hand comes in from the bottom right, presses EQUIP NOW */
  function drawTap(g, t) {
    if (t < T.tap0 || t > T.equip + 40) return; var bx = 380 + 123 + 30, by = 46 + 186 + 22, u = eo(seg(t, T.tap0, T.tapP)), x = R(640 + (bx - 640) * u), y = R(380 + (by - 380) * u) + (t >= T.tapP ? 2 : 0);
    g.fillStyle = INK; g.fillRect(x - 1, y - 1, 8, 14); g.fillRect(x - 1, y + 8, 20, 14); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, 6, 12); g.fillRect(x, y + 9, 18, 12); g.fillStyle = '#D8D0E0'; g.fillRect(x, y + 18, 18, 3); g.fillRect(x + 6, y + 9, 1, 6); g.fillRect(x + 12, y + 9, 1, 6);
    if (t >= T.tapP) { var ra = t - T.tapP, rr = R(6 + ra / 8); g.fillStyle = '#FFF4C8'; for (var k = 0; k < 16; k++) { var an = k / 16 * 6.283; g.fillRect(R(x + 3 + Math.cos(an) * rr), R(y + Math.sin(an) * rr), 2, 2); } }
  }

  /* ------------------------------------------------ the wide shots: titles, the star, the comet (the game's own 2 px grid) */
  function drawTitles(g, t) {
    var a = t - T.def; if (a >= 0 && t < T.defOut + 200) {
      var out = seg(t, T.defOut, T.defOut + 200), s = a < 50 ? 2 : 0;
      g.fillStyle = 'rgba(5,3,10,' + (0.55 * (1 - out)).toFixed(2) + ')'; g.fillRect(0, 118, 640, 70);
      tx(g, 'THE HARBOUR WARDEN', 16, '#FFB0B8', INK, 320, R(132 - 40 * ei(out)));
      var big = a < 34 ? 60 : a < 68 ? 52 : 46; if (out < 1) tx(g, 'DEFEATED', big, '#FFE9A8', INK, 320 + (a < 120 ? (Math.floor(a / 33) % 2 ? 2 : -2) : 0), R(164 + s + 60 * ei(out)), null, '#7A2A10');
    }
    var v = t - T.sea; if (v >= 0 && t < T.seaOut + 200) { var vo = seg(t, T.seaOut, T.seaOut + 200), mul = v < 34 ? 1.5 : v < 68 ? 1.25 : 1;
      g.fillStyle = 'rgba(5,3,10,' + (0.5 * (1 - vo)).toFixed(2) + ')'; g.fillRect(0, 112, 640, 78);
      tx(g, 'SEA 1 CLEARED', R(44 * mul), '#FFE9A8', INK, 320 + (v < 140 ? (Math.floor(v / 33) % 2 ? 2 : -2) : 0), R(146 - 50 * ei(vo)), null, '#7A4A10');
      if (v > 300) tx(g, 'THE SHIP SAILS ON TO SEA 2', 14, '#C8D0DC', INK, 320, R(174 - 50 * ei(vo)));
      /* the rewards tick into the real HUD: XP into the chip, gold into the purse (the purse's own number is the game's) */
      [[v - 250, 'XP +60', 110, 70, '#B4F57A'], [v - 450, 'GOLD +40', 560, 70, '#FFD86A']].forEach(function (q) { if (q[0] < 0 || q[0] > 900) return; var yy = R(q[3] - 24 * eo(q[0] / 900)); if (q[0] > 700 && Math.floor(q[0] / 66) % 2) return; tx(g, q[1], 16, q[4], INK, q[2], yy); }); }
    var b = t - T.rew; if (b >= 0 && t < T.rewOut + 360) {
      var sh = seg(t, T.rewOut, T.rewOut + 340), px = sh > 0 ? R(64 * (1 - eo(sh))) : (b < 40 ? 80 : b < 80 ? 70 : 64);
      var X = R(320 + (STAR.x - 320) * eo(sh)), Y = R(170 + (STAR.y - 170) * eo(sh));
      if (px >= 8) { tx(g, 'REWARD!', px, '#FFD86A', INK, X, Y, null, '#8A4A08'); if (b < 400) { for (var k = 0; k < 14; k++) { var an = k / 14 * 6.283, rr = 40 + b * 0.25; g.fillStyle = k % 2 ? '#FFF4C8' : '#FFD86A'; g.fillRect(R(X + Math.cos(an) * rr * 2.2), R(Y + Math.sin(an) * rr), 2, 2); } } }
      else drawStar(g, t, X, Y, 1);
    }
  }
  /* the crew cheers (revealkit-art busts: the captain and Wren grin), two cut-ins that hop up from the bottom-left and drop away */
  function drawCheer(g, t) { [['bcap', 34, 0], ['bwren', 136, 160]].forEach(function (b, i) { var a = t - T.cheer - b[2]; if (a < 0 || a > 1150) return;
      var up = a < 160 ? eo(a / 160) : a > 950 ? 1 - ei((a - 950) / 200) : 1, hop = a > 300 && a < 600 ? -R(6 * Math.sin((a - 300) / 300 * Math.PI)) : 0, y = R(258 - 112 * up) + hop, x = b[1];
      g.fillStyle = K.INK; g.fillRect(x - 2, y - 2, 100, 116); g.fillStyle = i ? '#F0984A' : '#FFD86A'; g.fillRect(x, y, 96, 112); g.drawImage(IM[b[0]], 0, 0, 96, 112, x, y, 96, 112);
      if (a > 120 && a < 900) { var wd = ptxt(i ? 'YEAH!' : 'HA HA!', 14, '#FFFFFF', INK); g.drawImage(wd, x + 48 - wd.width / 2 + (i ? 6 : -6), y - 14 + (Math.floor(a / 120) % 2)); } }); }
  /* the chest as its own event: GOLD CHEST plate + a CLAIM button above it, an AUTO ring draining around the button (3 s), the player taps it at 1.1 s */
  function drawClaim(g, t) { if (t < T.plate || t >= T.punch) return; var pa = t - T.plate, cx = LAND.x, out = seg(t, T.exit, T.exit + 200);
    var w2 = R(120 * eo(seg(pa, 0, 165))), y = 166 - R(40 * ei(out)); if (w2 > 4) { g.fillStyle = INK; g.fillRect(cx - w2 / 2 - 2, y - 2, w2 + 4, 26); g.fillStyle = '#6A3E1C'; g.fillRect(cx - w2 / 2, y, w2, 22); g.fillStyle = '#FFC83A'; g.fillRect(cx - w2 / 2, y, 3, 22); g.fillRect(cx + w2 / 2 - 3, y, 3, 22);
      g.save(); g.beginPath(); g.rect(cx - w2 / 2, y, w2, 22); g.clip(); tx(g, 'GOLD CHEST', 18, '#FFE9A8', INK, cx, y + 11); g.restore(); }
    var ca = t - T.claim; if (ca < 0) return; var by = 128 - R(60 * ei(out)), pop = ca < 120 ? R(8 * (1 - eback(ca / 120, 2))) : 0, press = t >= T.tapC && t < T.tapC + 120 ? 2 : 0, bw = 96, bh = 28 + pop;
    var auto = clamp((t - T.claim) / 3000, 0, 1), ringN = 40;   /* AUTO: the ring drains in 3 s (the tap comes first) */
    for (var k = 0; k < ringN; k++) { if (k / ringN < auto && t < T.tapC) continue; if (t >= T.tapC) break; var an = -Math.PI / 2 + k / ringN * 6.283; g.fillStyle = '#FFE9A8'; g.fillRect(R(cx + Math.cos(an) * 64), R(by + 14 + Math.sin(an) * 26), 2, 2); }
    g.fillStyle = INK; g.fillRect(cx - bw / 2 - 2, by - 2 + press, bw + 4, bh + 4); g.fillStyle = t >= T.tapC ? '#FFF0B0' : '#5CE06A'; g.fillRect(cx - bw / 2, by + press, bw, bh); g.fillStyle = '#2A8A3C'; g.fillRect(cx - bw / 2, by + bh - 4 + press, bw, 4);
    tx(g, 'CLAIM', 22, INK, null, cx, by + 13 + press);
    if (t < T.tapC && ca > 200 && ca % 900 < 180) { var sx2 = R(cx - bw / 2 + (ca % 900) / 180 * bw); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(sx2, by, 3, bh - 4); }
    /* the tap: the same pointing hand as at EQUIP NOW */
    var hx0 = cx + 30, hy0 = by + 18; if (t >= T.tapC - 260 && t < T.tapC + 200) { var u = eo(seg(t, T.tapC - 260, T.tapC)), x = R(640 + (hx0 - 640) * u), yy = R(380 + (hy0 - 380) * u) + press; hand(g, x, yy); if (t >= T.tapC) K.ring(g, t, T.tapC, hx0 + 3, hy0, 4, 40, 300, '#FFF4C8', 2, 1, 16); }
  }
  function hand(g, x, y) { g.fillStyle = INK; g.fillRect(x - 1, y - 1, 8, 14); g.fillRect(x - 1, y + 8, 20, 14); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, 6, 12); g.fillRect(x, y + 9, 18, 12); g.fillStyle = '#D8D0E0'; g.fillRect(x, y + 18, 18, 3); g.fillRect(x + 6, y + 9, 1, 6); g.fillRect(x + 12, y + 9, 1, 6); }
  var STAR = { x: 498, y: 54 };
  function drawStar(g, t, x, y, k) { var tw = Math.floor(t / 100) % 2, r = 8 + tw * 3 + R(6 * (k || 0)); g.fillStyle = 'rgba(255,216,106,0.35)'; g.fillRect(x - 4, y - 4, 9, 9); g.fillStyle = '#FFD86A'; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = '#FFF8E0'; g.fillRect(x - 1, y - 1, 3, 3);
    g.fillStyle = '#FFE9A8'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); g.fillStyle = 'rgba(255,233,168,0.6)'; var d2 = R(r * 0.45); for (var i = 1; i <= d2; i++) { g.fillRect(x - i, y - i, 1, 1); g.fillRect(x + i, y - i, 1, 1); g.fillRect(x - i, y + i, 1, 1); g.fillRect(x + i, y + i, 1, 1); } }
  var LAND = { x: 310, y: 252 };
  function drawComet(g, t) {
    if (t < T.rewOut + 340 || t >= T.close) return;
    if (t < T.comet0) { var wa = t - T.star; drawStar(g, t, STAR.x, STAR.y, seg(t, T.comet0 - 250, T.comet0)); if (wa > 0 && wa < 400) { var rr = R(3 + wa / 50); g.fillStyle = 'rgba(255,244,200,0.7)'; for (var k = 0; k < 8; k++) { var an = k / 8 * 6.283; g.fillRect(R(STAR.x + Math.cos(an) * rr), R(STAR.y + Math.sin(an) * rr), 1, 1); } } return; }
    if (t >= T.punch) { var ia = t - T.punch, f1 = ia < 34; g.fillStyle = f1 ? '#2A1206' : '#6A3410'; g.fillRect(0, 0, 640, 360); g.drawImage(tintC(CHR.c, f1 ? '#FFE9B0' : '#FFC83A'), LAND.x - 36, LAND.y - 59); return; }
    if (t >= T.comet1) { var la = t - T.comet1, sq = la < 160 ? R(5 * (1 - la / 160)) : 0, cw = 72 + sq * 2, ch = 59 - sq; g.fillStyle = 'rgba(20,10,4,0.45)'; g.fillRect(LAND.x - 34, LAND.y - 1, 68, 3);
      g.drawImage(CHR.c, LAND.x - cw / 2, LAND.y - ch, cw, ch);
      if (la < 700) { var dr = R(8 + la * 0.1); for (var q = -1; q <= 1; q += 2) for (var k4 = 0; k4 < 5; k4++) { g.fillStyle = la < 300 ? '#E8C890' : '#B89060'; g.fillRect(R(LAND.x + q * (36 + dr * 0.6 + k4 * 4)), LAND.y - 1 - k4 % 2, 2, 1); } K.ring(g, t, T.comet1, LAND.x, LAND.y - 2, 30, 90, 500, '#FFE9A8', 2, 0.3, 20); }
      var sp = (la - 500) % 1300; if (la > 500 && sp < 300) { g.save(); g.globalAlpha = 0.5; var bxp = R(LAND.x - 40 + sp / 300 * 80); g.fillStyle = '#FFF8DC'; for (var yy = 0; yy < 59; yy += 1) g.fillRect(bxp - (yy >> 2), LAND.y - 59 + yy, 3, 1); g.restore(); }
      return; }
    var u = ei(seg(t, T.comet0, T.comet1)), X = STAR.x + (LAND.x - STAR.x) * u, Y = STAR.y + (LAND.y - 30 - STAR.y) * u;
    var dxv = LAND.x - STAR.x, dyv = LAND.y - 30 - STAR.y, len = Math.hypot(dxv, dyv), nx = -dyv / len, ny = dxv / len;
    for (var k2 = 60; k2 >= 0; k2--) { var v = Math.max(0, u - k2 * 0.007); var tx2 = STAR.x + dxv * v, ty = STAR.y + dyv * v, wdt = k2 < 8 ? 6 : k2 < 24 ? 4 : k2 < 44 ? 2 : 1;
      g.fillStyle = k2 < 6 ? '#FFF8E0' : k2 < 18 ? '#FFD86A' : k2 < 38 ? '#F0984A' : '#C0503A'; for (var q = -wdt; q <= wdt; q++) { if (Math.abs(q) === wdt && (k2 + q) % 2) continue; g.fillRect(R(tx2 + nx * q * 0.7), R(ty + ny * q * 0.7), 2, 2); } }
    if (u > 0.45) g.drawImage(CHR.c, R(X - 36), R(Y - 30)); else { g.fillStyle = '#FFF8E0'; g.fillRect(R(X) - 5, R(Y) - 5, 11, 11); g.fillStyle = '#FFD86A'; g.fillRect(R(X) - 7, R(Y) - 2, 15, 5); }
    for (var k3 = 0; k3 < 14; k3++) { var sp = hash(k3, R(t / 66)); g.fillStyle = k3 % 2 ? '#FFE9A8' : '#FFFFFF'; g.fillRect(R(X - 40 + sp * 80), R(Y - 26 + hash(k3, 9) * 52), 2, 2); }
  }
  var TH = null; function tintH() { if (TH) return TH; var s0 = HARP[TILT].sil; TH = tintC(s0, '#E8F6FF'); TH.ox = s0.ox; TH.oy = s0.oy; return TH; }
  var TC = new WeakMap(); function tintC(img, col) { var m = TC.get(img); if (!m) { m = {}; TC.set(img, m); } if (m[col]) return m[col]; var c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (m[col] = c); }
  /* the GOLD world: warm low sun wipes in from the RIGHT in ragged 12-px bands (b15's GOLD verb), over the real deck */
  function drawWarmWipe(c, t) { var u = eo(seg(t, T.warm0, T.warm1)); if (u <= 0) return; var g = STAGE.shot(2);
    for (var y = 0; y < 360; y += 6) { var edge = R(640 - 700 * u + 24 * hash(y, 3)); if (edge >= 640) continue; g.drawImage(WARM, Math.max(0, edge), y, 640, 6, Math.max(0, edge), y, 640, 6); }
    var d = t - T.warm1; if (d > 0) { for (var k = 0; k < 30; k++) { var ph = (d / 2600 + hash(k, 4)) % 1, mx = R(hash(k, 8) * 640), my = R(260 - ph * 160); g.fillStyle = k % 2 ? '#FFE9B0' : '#F0B060'; g.fillRect(mx + R(Math.sin(d / 400 + k) * 3), my, 1, 1); } }
    STAGE.present(c, 2); }

  /* ------------------------------------------------ the frame */
  function worldFrameAt(t) {
    if (t < T.kill) return IM['f' + clamp(Math.floor(t / (1000 / 30)), 0, NF - 1)];
    if (t < T.kill + 66) return IM.d0; if (t < T.freeze1) return IM.d2;          /* the blow's flash, then a FREEZE-FRAME on the hit */
    return IM['d' + clamp(3 + Math.floor((t - T.freeze1) / 140), 0, ND - 1)];     /* then the fall in slow motion (0.24x) */
  }
  function hudIdx(t) { if (t < T.kill + 66) return 0; if (t < T.freeze1) return 2; if (t < T.defOut) return clamp(3 + Math.floor((t - T.freeze1) / 140), 0, 93); var i0 = 3 + Math.floor((T.defOut - T.freeze1) / 140); return clamp(i0 + Math.floor((t - T.defOut) / (1000 / 30)), 0, 93); }
  function draw(c, t) {
    LUCKN = T.luckN; c.imageSmoothingEnabled = false; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    var ui = STAGE.shot(2); UI = ui; /* NB: shot(2) is shared: the wide-shot world layer is presented before the UI layer is drawn into it */
    if (t < T.close) {
      c.drawImage(worldFrameAt(t), 0, 0);
      if (t >= T.warm0) drawWarmWipe(c, t);
      var g = STAGE.shot(2);
      if (t >= T.kill && t < T.exit) c.drawImage(IM['kh' + hudIdx(t)], 0, 0);     /* the REAL HUD stays through the kill, the victory and the chest: it is still the game */
      if (t >= T.exit) drawHudExitLayer(c, t);
      drawTitles(g, t); drawCheer(g, t); drawComet(g, t); drawClaim(g, t); letterbox(g, seg(t, T.lbIn, T.lbIn + 450)); STAGE.present(c, 2);
      return;
    }
    if (!RARE || t < T.rise0) {
      var gc = drawClose(c, t); STAGE.present(c, 6);
      var u2 = STAGE.shot(2); drawCloseUI(u2, t); letterbox(u2, 1); STAGE.present(c, 2); return;
    }
    if (t < T.hero) { drawRise(c, t); STAGE.present(c, 6); var u3 = STAGE.shot(2); drawCloseUI(u3, t); letterbox(u3, 1); STAGE.present(c, 2); return; }
    if (t >= T.equip && t < T.ret) { var gq = STAGE.shot(6); gq.fillStyle = '#0E2C66'; gq.fillRect(0, 0, CW, CH_); var tk = heroTick(t), gp2 = grip('victory', tk); blit(gq, tintH(), HERO.x + gp2.dx, HERO.fy + gp2.dy); gq.drawImage(tintC(capSpr('victory', tk), '#8CC8FF'), R(HERO.x - 100), R(HERO.fy - 130)); STAGE.present(c, 6); var uq = STAGE.shot(2); letterbox(uq, 1); STAGE.present(c, 2); return; }
    if (t < T.ret) { var hh = drawHero(c, t); STAGE.present(c, 6); var u4 = STAGE.shot(2); drawTemperUI(u4, t, hh.hx, hh.hy); drawCard(u4, t); drawTap(u4, t);
      letterbox(u4, 1); STAGE.present(c, 2); return; }
    /* BACK TO THE GAME */
    var ri = clamp(Math.floor((t - T.ret - RHOLD) / (1000 / 30)), 0, NR - 1); c.drawImage(IM['r' + ri], 0, 0);
    drawHudReturn(c, t, IM['rh' + ri]);
    var u5 = STAGE.shot(2); var ra = t - T.ret;
    /* his hand: a ring of blue light on the harpoon he now holds (the captured captain's grip, stage px ~ (398, 430)) */
    if (ra > 150 && ra < 900) { var rr = R(4 + (ra - 150) / 30), hxp = 212, hyp = 206; u5.fillStyle = '#8CC8FF'; for (var k = 0; k < 14; k++) { if ((k + (ra / 66 | 0)) % 2) continue; var an = k / 14 * 6.283; u5.fillRect(R(hxp + Math.cos(an) * rr), R(hyp + Math.sin(an) * rr), 1, 1); } }
    letterbox(u5, 1 - seg(ra, 0, 350)); STAGE.present(c, 2);
  }
  function drawHudExitLayer(c, t) { drawHudExit(c, t); }
  function drawCloseUI(g, t) {
    /* the GOLD CHEST plate (b15): unrolls from the centre, a shine, then rolls up when the counter takes over */
    var pa = t - T.plate; if (pa >= 0 && t < T.plateOut + 200) { var w2 = R(150 * eo(seg(pa, 0, 165))) * (1 - ei(seg(t, T.plateOut, T.plateOut + 200))); if (w2 > 4) { var y = 300 + (pa > 165 && pa < 230 ? 2 : 0); g.fillStyle = INK; g.fillRect(320 - w2 / 2 - 2, y - 2, w2 + 4, 30); g.fillStyle = '#6A3E1C'; g.fillRect(320 - w2 / 2, y, w2, 26); g.fillStyle = '#FFC83A'; g.fillRect(320 - w2 / 2, y, 4, 26); g.fillRect(320 + w2 / 2 - 4, y, 4, 26);
      g.save(); g.beginPath(); g.rect(320 - w2 / 2, y, w2, 26); g.clip(); tx(g, 'GOLD CHEST', 20, '#FFE9A8', INK, 320, y + 13); if (pa > 450 && pa < 750) { var sx = R(320 - 75 + (pa - 450) / 300 * 150); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(sx, y, 5, 26); } g.restore(); } }
    drawCounter(g, t);
    SEAL.forEach(function (s) { drawStream(g, t, s, [(CHX + SEALX[s.i]) * 6 + 3, (SEALY) * 6 + 3]); });
    /* the tier words: UNCOMMON drops; RARE arrives as LIGHT (letters lit left to right) */
    SEAL.forEach(function (s) { if (s.out !== 'U') return; var a = t - s.snap - hitStop(s); var nxt = SEAL.filter(function (q) { return q.out === 'U' && q.i > s.i; })[0]; var until = nxt ? nxt.snap : (RARE ? T.k1 : 1e9);
      if (a < 0 || t >= until) return; var pe = lkPos(t); if (pe.e && pe.u < 0.9) return; var word = s.to === 1 ? 'UNCOMMON' : 'RARE', col = s.to === 1 ? RC.U : RC.R, yy = 52;
      if (s.to === 1) { var dy = a < 120 ? R(-30 * (1 - eo(a / 120))) : 0; tx(g, word, 36, col, INK, 320, yy + dy, null, '#123F1E'); }
      else { var cc = ptxt(word, 48, col, INK, '#0E2C66'), rev = R(cc.width * eo(a / 300)); g.drawImage(cc, 0, 0, rev, cc.height, R(320 - cc.width / 2), R(yy - cc.height / 2), rev, cc.height);
        if (a < 300) { g.fillStyle = '#E8F6FF'; g.fillRect(R(320 - cc.width / 2) + rev, yy - 18, 2, 36); } } });
  }

  var ready = false;
  var PIECE = { dur: DUR, draw: function (c, t) { if (!ready) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; } draw(c, t); } };
  function boot() {
    var go = function () { try { bakeWorld(); bakeChest(); bakeHarp(); HUDX = IM.kh93; capSpr('victory', 2); for (var k = 6; k <= 10; k++) capSpr('victory', k); ready = true; window.PIECE = PIECE; }
      catch (e) { ERR.push(String(e.stack || e)); console.error(e); } };
    var wait = function () { if (!okImgs) return setTimeout(wait, 50); window.PEOPLE.ready(function () { if (DJ.ready) go(); else DJ.boot(go); }); };
    wait();
  }
  window.F1 = { T: T, SEAL: SEAL, err: ERR, outs: OUTS };
  STAGE.ready(boot);
})();
