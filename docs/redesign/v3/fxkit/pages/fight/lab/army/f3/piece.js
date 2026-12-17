/* f3 THE FIRST CALAMITY: the whole flow (army flow round, Opus 5.5 flow builder f3, owner entry 186). 2026-12-16.
   From the REAL game (slice2, captured 1:1 by tools/cap.js) -> the Warden falls -> the HUD leaves piece by piece -> BOSS DEFEATED -> REWARD! ->
   the KRAKEN'S chest (b15) -> the luck (b12) -> the seals (b11) -> EPIC (b10) -> the sky omen (b14) -> LEGENDARY (b01) -> the eyes (b14) ->
   MYTHICAL (b04) -> the strain -> [resolve] the empty sea (b14) -> THE BREAK (b06) -> THE CALAMITY ARRIVAL (b08) -> THE WEAPON (w2/b13 at CALAMITY)
   -> the end card -> the tap on EQUIP NOW -> the cinematic drops away, the HUD comes back piece by piece with THE GREAT WAVE on the WEAPON card and in
   the captain's hand -> STAGE II.
   How: every piece runs live in a hidden iframe (the original, or f3's fixed copy in m/, made by tools/mkcopies.py) and is seeked to the exact ms
   this edit asks for; f3's own shots (the game, the exit, the titles, the tap, the return) are drawn here. Every frame is a pure function of t.
   ?out=stay: the other outcome (MYTHICAL stays); pixel-identical to the default up to the break's resolve (tools/honesty.js). */
(function () {
  'use strict';
  var STAY = /[?&]out=stay/.test(location.search);
  var R = Math.round, W = 1280, H = 720;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function back(u) { u = clamp(u, 0, 1); var s = 1.9; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }

  /* ------------------------------------------------ the clips (live pieces in iframes) */
  var CLIPS = { b15: 'f3/m/b15/index.html?only=kraken', b12: 'f3/m/b12/index.html', b11: 'f3/m/b11/index.html?only=b&b=D', b10: 'f3/m/b10/index.html',
    b14: 'b14/index.html', b01: 'f3/m/b01/index.html', b04: 'f3/m/b04/index.html', b04n: 'f3/m/b04/index.html?nocnt=1', b06: 'f3/m/b06/index.html', b08: 'f3/m/b08/index.html', w2: 'f3/m/w2/index.html' };
  if (STAY) { CLIPS.b06s = 'f3/m/b06/index.html?outcome=stay'; CLIPS.w1m = 'w1/index.html'; }
  var stopped = {}, FR = {}, rack = document.getElementById('rack');
  Object.keys(CLIPS).forEach(function (k) { var f = document.createElement('iframe'); f.src = '/fxkit/pages/fight/lab/army/' + CLIPS[k]; rack.appendChild(f); FR[k] = f; });
  var BORN = {}; Object.keys(FR).forEach(function (k) { BORN[k] = Date.now(); });
  function clipReady(k) { var ok = false; try { var w = FR[k].contentWindow; ok = !!(w.PIECEAPI && w.PIECEAPI.ready()); if (ok && !stopped[k]) { w.PIECEAPI.seek(0); stopped[k] = 1; } } catch (e) { ok = false; }
    if (!ok && Date.now() - BORN[k] > 15000) { BORN[k] = Date.now(); FR[k].src = FR[k].src; }   /* a piece that never reports ready (b12 rarely loses its bake race) is simply reloaded */
    return ok; }
  function clip(c, k, ms) { var w = FR[k].contentWindow; w.PIECEAPI.seek(Math.max(0, ms)); stopped[k] = 1; c.drawImage(w.document.getElementById('c'), 0, 0); }

  /* ------------------------------------------------ the captured game (game/) */
  var IMG = {}, nImg = 0, nDone = 0;
  function img(n) { if (!IMG[n]) { nImg++; var i = new Image(); i.onload = i.onerror = function () { nDone++; }; i.src = 'game/' + n + '.png'; IMG[n] = i; } return IMG[n]; }
  var KILL = 106, A_N = 106, W_LAST = 138, C_N = 110, D_N = 75;
  function pad(n) { return String(n).padStart(3, '0'); }
  for (var i0 = 0; i0 < A_N; i0++) img('a' + pad(i0));
  for (i0 = KILL; i0 <= W_LAST; i0++) img('w' + pad(i0));
  for (i0 = 0; i0 < C_N; i0++) img('c' + pad(i0));
  for (i0 = 0; i0 < D_N; i0++) img('d' + pad(i0));
  img('hud-a'); img('hud-c');
  var GW = { nImg: 0 }; function imgOk() { return nImg > 0 && nDone === nImg; }

  /* HUD pieces, cut by their DOM boxes (game/rects-*.json, measured in the real page) out of the HUD-only captures; 3 px margin keeps the drop shadows */
  var PIECES_A = [
    ['chip', 8, 2, 236, 64, 'L'], ['goal', 1, 66, 231, 26, 'L'], ['pause', 250, 8, 96, 60, 'U'], ['auto', 352, 8, 98, 60, 'U'], ['plateL', 450, 0, 190, 84, 'PL'], ['plateR', 640, 0, 192, 84, 'PR'],
    ['spd', 832, 8, 104, 60, 'U'], ['gear', 944, 8, 116, 60, 'U'], ['coins', 1068, 8, 204, 60, 'R'], ['modes', 556, 84, 168, 30, 'F'], ['stats', 1072, 84, 196, 28, 'F'], ['rib', 439, 120, 402, 36, 'F'],
    ['crew1', 8, 548, 137, 34, 'L'], ['crew2', 151, 548, 137, 34, 'L'], ['hp', 8, 586, 280, 52, 'L'],
    ['card0', 306, 520, 230, 118, 'C'], ['card1', 548, 520, 230, 118, 'C'], ['card2', 790, 520, 230, 118, 'C'], ['card3', 1032, 520, 230, 118, 'C'], ['dock', 0, 648, 1280, 72, 'D']];
  var PIECES_C = [
    ['chip', 8, 2, 236, 64, 'L'], ['goal', 1, 66, 240, 26, 'L'], ['pause', 250, 8, 96, 60, 'U'], ['auto', 352, 8, 98, 60, 'U'], ['plate', 456, 4, 368, 74, 'P'],
    ['spd', 832, 8, 104, 60, 'U'], ['gear', 944, 8, 116, 60, 'U'], ['coins', 1068, 8, 204, 60, 'R'], ['modes', 556, 84, 168, 30, 'F'], ['stats', 1072, 84, 196, 28, 'F'],
    ['crew1', 8, 548, 137, 34, 'L'], ['crew2', 151, 548, 137, 34, 'L'], ['hp', 8, 586, 280, 52, 'L'],
    ['card0', 306, 520, 230, 118, 'W'], ['card1', 548, 520, 230, 118, 'C'], ['card2', 790, 520, 230, 118, 'C'], ['card3', 1032, 520, 230, 118, 'C'], ['dock', 0, 648, 1280, 72, 'D']];
  var CUT = {};
  function cut(set, list, src) { CUT[set] = {}; list.forEach(function (p) { var m = 3, c = mk(p[3] + 2 * m, p[4] + 2 * m); c.getContext('2d').drawImage(src, p[1] - m, p[2] - m, p[3] + 2 * m, p[4] + 2 * m, 0, 0, p[3] + 2 * m, p[4] + 2 * m); CUT[set][p[0]] = { c: c, x: p[1] - m, y: p[2] - m, w: p[3] + 2 * m, h: p[4] + 2 * m, kind: p[5] }; }); }

  /* ------------------------------------------------ pixel text (baked once, hard alpha), shown at 2 screen px per art px like the game world */
  var TX = {};
  function text(key, s, size, top, mid, low, ink, o) {
    if (TX[key]) return TX[key]; o = o || 2;
    var g0 = mk(10, 10).getContext('2d'); g0.font = size + "px 'Jersey 25'"; var tw = Math.ceil(g0.measureText(s).width) + 4, th = Math.ceil(size * 1.7);
    var m = mk(tw, th), mg = m.getContext('2d'); mg.font = size + "px 'Jersey 25'"; mg.textBaseline = 'middle'; mg.fillStyle = '#fff'; mg.fillText(s, 2, R(th / 2));
    var d = mg.getImageData(0, 0, tw, th), a = d.data, top0 = th, bot0 = 0; for (var p = 0; p < a.length; p += 4) { var on = a[p + 3] > 110; a[p] = a[p + 1] = a[p + 2] = 255; a[p + 3] = on ? 255 : 0; if (on) { var yy = (p >> 2) / tw | 0; top0 = Math.min(top0, yy); bot0 = Math.max(bot0, yy); } } mg.putImageData(d, 0, 0);
    var col = mk(tw, th), cg = col.getContext('2d'); cg.drawImage(m, 0, 0); cg.globalCompositeOperation = 'source-atop'; var hgt = Math.max(1, bot0 - top0 + 1);
    cg.fillStyle = low; cg.fillRect(0, 0, tw, th); cg.fillStyle = mid; cg.fillRect(0, 0, tw, top0 + R(hgt * 0.62)); cg.fillStyle = top; cg.fillRect(0, 0, tw, top0 + R(hgt * 0.3));
    var out = mk(tw + 2 * o + 2, th + 2 * o + 3), og = out.getContext('2d'), sil = mk(tw, th), sg = sil.getContext('2d'); sg.drawImage(m, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = ink; sg.fillRect(0, 0, tw, th);
    for (var dy = -o; dy <= o + 2; dy++) for (var dx = -o; dx <= o; dx++) og.drawImage(sil, o + 1 + dx, o + 1 + dy);
    og.drawImage(col, o + 1, o + 1);
    return (TX[key] = out);
  }
  var OV = mk(640, 360), OG = OV.getContext('2d');   // the title layer, 2 screen px per art px
  function ovBegin() { OG.setTransform(1, 0, 0, 1, 0, 0); OG.clearRect(0, 0, 640, 360); return OG; }
  function ovEnd(c) { c.imageSmoothingEnabled = false; c.drawImage(OV, 0, 0, 1280, 720); }
  function bars(c, k) { var h = R(64 * clamp(k, 0, 1) / 2) * 2; if (h <= 0) return; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }

  /* ------------------------------------------------ the HUD pieces in motion. u = 0 at home, 1 fully gone; dir by kind */
  function drawPiece(c, P, u, opt) {
    opt = opt || {}; if (u >= 1) return; var x = P.x, y = P.y, rot = 0, sy = 1, k = P.kind;
    if (k === 'U') y -= u * (P.y + P.h + 30);
    else if (k === 'L') x -= u * (P.x + P.w + 30);
    else if (k === 'R') x += u * (W - P.x + 30);
    else if (k === 'D') y += u * (H - P.y + 10);
    else if (k === 'C' || k === 'W') { y += u * (H - P.y + 40); rot = (opt.tilt || 0) * u; }
    else if (k === 'PL') { x -= u * 420; y -= u * 140; rot = -0.5 * u; }
    else if (k === 'PR') { x += u * 420; y -= u * 140; rot = 0.5 * u; }
    else if (k === 'P') { y -= u * (P.y + P.h + 30); }
    else if (k === 'F') { sy = 1 - u; if (sy <= 0.02) return; }
    x += opt.dx || 0; y += opt.dy || 0;
    c.save(); c.imageSmoothingEnabled = false; c.translate(R(x + P.w / 2), R(y + P.h / 2)); if (rot) c.rotate(rot); if (sy !== 1) c.scale(1, Math.max(0.02, R(sy * 8) / 8));
    c.drawImage(P.c, -R(P.w / 2), -R(P.h / 2)); if (opt.glow) { c.globalAlpha = opt.glow; c.globalCompositeOperation = 'lighter'; c.drawImage(opt.glowC || P.c, -R(P.w / 2), -R(P.h / 2)); }
    c.restore();
  }

  /* ================================================= SHOT 1: THE FIGHT, 1:1 (the boss's last 3.5 s, the real page, real HUD) */
  function shotGame(c, t) { var f = Math.min(A_N - 1, Math.floor(t / (1000 / 30))); c.drawImage(img('a' + pad(f)), 0, 0); }

  /* ================================================= SHOT 2 (owner 189: "I didn't really have time to process okay I killed a boss, okay I get a reward")
     Three beats before any cinematic, each its own thought:
       THE KILL (0-3.5 s): the last blow in slow motion (the real frames at half speed), a freeze-frame hit on the kill, the Warden falls,
                 the HUD leaves piece by piece, BOSS DEFEATED slams and HOLDS.
       VICTORY (3.5-5.6 s): SEA 1 CLEARED stamps; the gold (+200) and the XP tick up (the very numbers the HUD shows when it comes back: 280 gold, 93/96).
       THE CHEST (5.6-8.9 s): REWARD! and a sealed BOSS CHEST (a silhouette: its TYPE is the next scene's news) with a CLAIM button;
                 the player taps it (AUTO would open it after a 3 s ring); night falls; the cinematic starts.
     ENDLESS mode (the only mode): every fifth wave is a boss; the ship then sails on to the next sea. */
  var SLOW0 = 90, SLOWMS = 66, T_KILL = (A_N - SLOW0) * SLOWMS;   // a090..a105 at half speed, then the kill frame
  var EXIT = {   // start ms after the kill, duration; each piece leaves with intent 
    rib: [60, 200], plateL: [140, 520], plateR: [140, 520], goal: [320, 380], pause: [300, 340], auto: [370, 340], spd: [440, 340], gear: [510, 340],
    modes: [200, 200], stats: [240, 200], dock: [420, 380], crew1: [520, 360], crew2: [580, 360], hp: [640, 360],
    card3: [600, 380], card2: [700, 380], card1: [800, 380], card0: [1350, 300], chip: [260, 380], coins: [400, 380] };
  var V0 = T_KILL + 2600, C0 = V0 + 2100, TAP = C0 + 1500, NIGHT = TAP + 500, EXIT_D = NIGHT + 800;
  function coinIcon(g, x, y, ph) { var w = [3, 2, 1, 2][ph & 3]; g.fillStyle = '#3A1C04'; g.fillRect(x - w - 1, y - 4, 2 * w + 3, 8); g.fillStyle = '#F0A020'; g.fillRect(x - w, y - 3, 2 * w + 1, 6); g.fillStyle = '#FFE27A'; g.fillRect(x - w, y - 3, Math.max(1, w), 3); }
  function shotExit(c, t) {
    var g, k, d;
    if (t < T_KILL) { c.drawImage(img('a' + pad(SLOW0 + Math.floor(t / SLOWMS))), 0, 0); bars(c, eo(seg(t, 0, T_KILL)) * 0.5); return; }   // the last blow, slow
    var u = t - T_KILL;   // ms since the kill
    /* the world: freeze-frame on the kill (300 ms), then the Warden's death at 50 ms a frame, then it rests on the last frame */
    var wf = u < 300 ? KILL : Math.min(W_LAST, KILL + 1 + Math.floor((u - 300) / 50));
    c.drawImage(img('w' + pad(wf)), 0, 0);
    if (u < 66) { c.fillStyle = 'rgba(20,6,4,0.55)'; c.fillRect(0, 0, W, H); }   // the hit: one dark impact frame pair
    /* the HUD: the kill shakes it, then every piece leaves with intent */
    var sh = u < 300 ? R(Math.sin(u / 22) * 5 * (1 - u / 300)) : 0, P = CUT.a;
    Object.keys(P).forEach(function (n) {
      var e = EXIT[n] || [300, 300], uu = ei(seg(u, e[0], e[0] + e[1])), opt = { dx: sh };
      if (n.indexOf('card') === 0 && n !== 'card0') opt.tilt = (n === 'card1' ? -0.12 : n === 'card2' ? 0.1 : 0.16);
      if (n === 'card0') { var lift = eo(seg(u, 800, 1050)) * 14, wig = u > 950 && u < 1350 ? R(Math.sin(u / 28) * 2) : 0; opt.dy = -lift; opt.dx = sh + wig; opt.tilt = -0.2; if (u > 800 && u < 1350) opt.glow = 0.25 + 0.15 * Math.sin(u / 60); }
      drawPiece(c, P[n], uu, opt);
    });
    /* VICTORY: the gold and the XP tick up in the centre, under SEA 1 CLEARED (the same numbers the HUD shows when it comes back: 280 gold, 93/96) */
    if (t >= V0 + 300 && t < C0 + 200) {
      var tk = eo(seg(t, V0 + 500, V0 + 1500)), gold = R(200 * tk), xp = R(13 * tk), gv = ovBegin(), al = 1 - ei(seg(t, C0, C0 + 200)), yv = 214;
      gv.globalAlpha = al; gv.fillStyle = '#0A1838'; gv.fillRect(320 - 118, yv - 2, 236, 40);
      coinIcon(gv, 232, yv + 10, Math.floor(t / 90)); var gt = text('g' + gold, '+' + gold, 18, '#FFFFFF', '#FFF1C2', '#FFD27A', '#1A0E04', 2); gv.drawImage(gt, 242, yv + 10 - R(gt.height / 2));
      var xl = text('xpl', 'XP', 12, '#FFFFFF', '#E8F2FF', '#9CC8F0', '#0A1020', 2); gv.drawImage(xl, 318, yv + 10 - R(xl.height / 2));
      gv.fillStyle = '#1A2A5A'; gv.fillRect(342, yv + 6, 80, 8); gv.fillStyle = '#4AA8FF'; gv.fillRect(342, yv + 6, R(80 * (80 + xp) / 96), 8); gv.fillStyle = '#BEE6FF'; gv.fillRect(342, yv + 6, R(80 * (80 + xp) / 96), 2);
      var xt = text('x' + xp, '+' + xp, 12, '#FFFFFF', '#E8F2FF', '#C8DCF0', '#0A1020', 2); gv.drawImage(xt, 426, yv + 10 - R(xt.height / 2));
      if (tk > 0 && tk < 1 && Math.floor(t / 66) % 2) { gv.fillStyle = '#FFF6D0'; gv.fillRect(R(232 + (hash(R(t / 66), 1) - 0.5) * 20), R(yv + (hash(R(t / 66), 2)) * 20), 2, 2); }
      gv.globalAlpha = 1; ovEnd(c);
      for (k = 0; k < 14; k++) { d = t - (V0 + 400 + k * 70); if (d < 0 || d > 600) continue; var q = eo(d / 600), sx = 980 + hash(k, 1) * 120, sy = 470 - hash(k, 2) * 60, tx = 466, ty = 448;
        var px = R(sx + (tx - sx) * q), py = R(sy + (ty - sy) * q - Math.sin(q * Math.PI) * 140); c.fillStyle = '#3A1C04'; c.fillRect(px - 9, py - 9, 18, 18); c.fillStyle = '#F0A020'; c.fillRect(px - 7, py - 7, 14, 14); c.fillStyle = '#FFE27A'; c.fillRect(px - 7, py - 7, 7, 6); }
    }
    bars(c, 0.5 + eo(seg(u, 500, 1500)) * 0.5);
    /* night falls from the top (the KRAKEN is coming): a starry curtain in ragged 16 px bands, b15's own wipe grammar */
    var nk = ei(seg(t, NIGHT, EXIT_D));
    if (nk > 0) { var yb = R(nk * 760); c.fillStyle = '#070B1C'; for (var bx2 = 0; bx2 < W; bx2 += 16) { var jag = R(hash(bx2, 3) * 3) * 8; c.fillRect(bx2, 0, 16, Math.max(0, yb - jag)); }
      c.fillStyle = '#E8FFF9'; for (var s = 0; s < 60; s++) { var sx2 = R(hash(s, 9) * 640) * 2, sy2 = R(hash(s, 10) * 330) * 2; if (sy2 < yb - 40) c.fillRect(sx2, sy2, 2, 2); } }
    /* the titles (2 screen px per art px) */
    g = ovBegin();
    var tb = 300;
    if (u >= tb && t < C0 + 300) {   /* BOSS DEFEATED: slams, holds through THE KILL and VICTORY */
      var T1 = text('bd', 'BOSS DEFEATED', 46, '#FFF6D0', '#FFD23C', '#E08A1C', '#2A1206', 3), dt = u - tb, y = 104;
      if (dt < 150) y = R(-60 + 164 * ei(dt / 150)); var sk = dt >= 150 && dt < 450 ? R(Math.sin(dt / 25) * 3 * (1 - (dt - 150) / 300)) : 0;
      if (t > V0) y -= R(eo(seg(t, V0, V0 + 300)) * 30); if (t > C0) y -= R(ei(seg(t, C0, C0 + 300)) * 140);
      if (dt >= 150 && dt < 216) { g.fillStyle = 'rgba(42,18,6,0.5)'; g.fillRect(0, 0, 640, 360); }
      g.drawImage(T1, R(320 - T1.width / 2) + sk, y - R(T1.height / 2));
      var T2 = text('hw', 'THE HARBOUR WARDEN', 14, '#FFFFFF', '#E8E2D6', '#B8B0A0', '#1A0E08', 2); if (dt > 350) g.drawImage(T2, R(320 - T2.width / 2), y + 28 - (dt < 430 ? R((430 - dt) / 10) : 0));
    }
    if (t >= V0 && t < C0 + 200) {   /* SEA 1 CLEARED: a stamp, the wax-seal grammar of the game (it lands, shakes, rings) */
      var d2 = t - V0, T4 = text('sc', 'SEA 1 CLEARED', 30, '#FFFFFF', '#E8F8FF', '#9CD8FF', '#0A1838', 3), y4 = 176, a4 = 1 - ei(seg(t, C0, C0 + 200));
      if (d2 < 110) y4 = R(176 - 40 + 40 * ei(d2 / 110)); var sk4 = d2 >= 110 && d2 < 360 ? R(Math.sin(d2 / 20) * 3 * (1 - (d2 - 110) / 250)) : 0;
      g.fillStyle = '#0A1838'; g.fillRect(320 - 118, y4 - 22, 236, 44); g.fillStyle = '#4AA8FF'; g.fillRect(320 - 116, y4 - 20, 232, 2); g.fillRect(320 - 116, y4 + 18, 232, 2);
      g.drawImage(T4, R(320 - T4.width / 2) + sk4, y4 - R(T4.height / 2));
      if (d2 > 110 && d2 < 500) { var rr = eo((d2 - 110) / 390); g.strokeStyle = 'rgba(156,216,255,' + (1 - rr).toFixed(2) + ')'; g.lineWidth = 2; g.strokeRect(R(320 - 118 - rr * 40), R(y4 - 22 - rr * 16), R(236 + rr * 80), R(44 + rr * 32)); }
      var T5 = text('nx', 'THE SHIP SAILS ON: SEA 2', 12, '#FFFFFF', '#DDE8F4', '#B0C4DA', '#0A1020', 2); if (d2 > 900) g.drawImage(T5, R(320 - T5.width / 2), y4 + 80);
    }
    if (t >= C0) {   /* REWARD! + the sealed BOSS CHEST + CLAIM */
      var d3 = t - C0, T3 = text('rw', 'REWARD!', 50, '#FFFFFF', '#FFE58A', '#FFB020', '#3A1A04', 3), y3 = 96;
      if (d3 < 120) y3 = R(-40 + 136 * ei(d3 / 120)); var s3 = d3 >= 120 && d3 < 420 ? R(Math.sin(d3 / 22) * 4 * (1 - (d3 - 120) / 300)) : 0;
      if (t > NIGHT) y3 -= R(eo(seg(t, NIGHT, NIGHT + 450)) * 200);
      if (d3 >= 120 && d3 < 186) { g.fillStyle = 'rgba(58,26,4,0.45)'; g.fillRect(0, 0, 640, 360); }
      for (k = 0; k < 18; k++) { var an = k / 18 * Math.PI * 2, rr2 = eo(seg(d3, 120, 620)) * (60 + hash(k, 5) * 50); if (d3 > 120 && d3 < 700) { g.fillStyle = k % 3 ? '#FFD23C' : '#FFF6D0'; g.fillRect(R(320 + Math.cos(an) * rr2 * 1.6), R(y3 + Math.sin(an) * rr2 * 0.7), 2, 2); } }
      g.drawImage(T3, R(320 - T3.width / 2) + s3, y3 - R(T3.height / 2));
      /* the sealed chest: a silhouette with a cream rim and a slow pulse of light from its seam; it bobs; its TYPE is the next scene's news */
      var cim = STAGE.chest('r2d', 1), cy = 236 + R(Math.sin(d3 / 260) * 2) - (d3 < 260 ? R((1 - eo(d3 / 260)) * 120) : 0) + (t > NIGHT ? R(ei(seg(t, NIGHT, NIGHT + 500)) * 200) : 0);
      if (cim && cim.width) { if (!TX.sil) { var sc = mk(cim.width + 4, cim.height + 4), sx3 = sc.getContext('2d'); [[0, 2], [4, 2], [2, 0], [2, 4]].forEach(function (o) { sx3.drawImage(cim, o[0], o[1]); }); sx3.globalCompositeOperation = 'source-in'; sx3.fillStyle = '#F2D9A0'; sx3.fillRect(0, 0, sc.width, sc.height); sx3.globalCompositeOperation = 'source-over';
          var s2c = mk(cim.width, cim.height), s2x = s2c.getContext('2d'); s2x.drawImage(cim, 0, 0); s2x.globalCompositeOperation = 'source-in'; s2x.fillStyle = 'rgba(18,12,24,0.6)'; s2x.fillRect(0, 0, cim.width, cim.height); sx3.drawImage(cim, 2, 2); sx3.drawImage(s2c, 2, 2); TX.sil = sc; }
        var pulse = (Math.sin(d3 / 180) + 1) / 2; g.fillStyle = 'rgba(242,217,160,' + (0.10 + 0.12 * pulse).toFixed(2) + ')'; g.beginPath(); g.ellipse(320, cy - 22, 58, 40, 0, 0, Math.PI * 2); g.fill();
        g.drawImage(TX.sil, R(320 - TX.sil.width / 2), R(cy - TX.sil.height)); g.fillStyle = 'rgba(255,236,190,' + (0.4 + 0.5 * pulse).toFixed(2) + ')'; g.fillRect(320 - 18, R(cy - 26), 36, 1);
        var Tq = text('bc', 'BOSS CHEST', 12, '#FFFFFF', '#F2E6CC', '#C8B48C', '#1A0E08', 2); g.drawImage(Tq, R(320 - Tq.width / 2), R(cy + 4));
      }
      /* CLAIM: the game's gold button (as EQUIP NOW), its ring pulses; the tap */
      if (d3 > 350 && t < NIGHT + 200) { var press = t >= TAP && t < TAP + 140, by2 = 296 + (press ? 2 : 0), bw = 100;
        g.fillStyle = '#3A1A04'; g.fillRect(320 - bw / 2 - 2, by2 - 2, bw + 4, 28); g.fillStyle = press ? '#E0A020' : '#FFC23C'; g.fillRect(320 - bw / 2, by2, bw, 24); g.fillStyle = '#FFE58A'; g.fillRect(320 - bw / 2, by2, bw, 7);
        var Tc = text('cl', 'CLAIM', 18, '#3A1A04', '#3A1A04', '#3A1A04', '#FFE9B0', 0); g.drawImage(Tc, R(320 - Tc.width / 2), by2 + 12 - R(Tc.height / 2));
        var rp = ((t - C0) % 900) / 900; if (t < TAP) { g.strokeStyle = 'rgba(255,210,60,' + (0.8 * (1 - rp)).toFixed(2) + ')'; g.lineWidth = 2; g.strokeRect(R(320 - bw / 2 - 2 - rp * 14), R(by2 - 2 - rp * 8), R(bw + 4 + rp * 28), R(28 + rp * 16)); }
        if (t >= TAP && t < TAP + 360) { var e2 = eo((t - TAP) / 360); g.strokeStyle = 'rgba(255,240,200,' + (1 - e2).toFixed(2) + ')'; g.lineWidth = 2; g.strokeRect(R(320 - bw / 2 - e2 * 30), R(by2 - e2 * 18), R(bw + e2 * 60), R(24 + e2 * 36)); } }
    }
    ovEnd(c);
    if (t >= TAP - 700 && t < TAP + 300) { var k1 = eo(seg(t, TAP - 700, TAP - 120)); pointer(c, R(1160 - (1160 - 650) * k1), R(760 - (760 - 610) * k1), t >= TAP && t < TAP + 140); }
  }

  /* ================================================= SHOT N: THE TAP and BACK TO THE GAME */
  var W2_BTN = 16120;   // w2's T.btn (EQUIP NOW appears)
  var RET = { tap: 1400, curtain: 1550, curtainD: 420, hud0: 1900 };
  var RETURN_IN = {   // start after hud0, duration (ms): the HUD comes back; the WEAPON card last, changed
    dock: [0, 280], crew1: [120, 260], crew2: [170, 260], hp: [220, 260], card1: [260, 300], card2: [330, 300], card3: [400, 300],
    chip: [180, 280], goal: [260, 260], pause: [300, 260], auto: [340, 260], spd: [380, 260], gear: [420, 260], coins: [360, 300], modes: [560, 160], stats: [600, 160], plate: [700, 320], card0: [1100, 420] };
  var RET_D = RET.hud0 + 1100 + 420 + 1700 + 2500;   // the last 2.5 s are the real page again (game/d###, HUD and all)
  function pointer(c, x, y, press) {   /* a chunky pixel hand (2 screen px per art px), drawn as rows */
    var rows = ['....##......', '...#WW#.....', '...#WW#.....', '...#WW###...', '...#WW#WW##.', '.###WW#WW#W#', '#WW#WWWWWWW#', '#WWWWWWWWWW#', '.#WWWWWWWWW#', '..#WWWWWWW#.', '...#WWWWWW#.', '...########.'];
    for (var r = 0; r < rows.length; r++) for (var q = 0; q < rows[r].length; q++) { var ch = rows[r][q]; if (ch === '.') continue; c.fillStyle = ch === '#' ? '#0A0612' : (press ? '#FFE9C8' : '#FFFFFF'); c.fillRect(x + q * 4, y + r * 4 + (press ? 4 : 0), 4, 4); }
  }
  function shotReturn(c, t) {
    var P = CUT.c;
    /* the world behind: the next stage, already running (the captain holds THE GREAT WAVE) */
    function world() { var tw = t - RET.curtain; if (tw < 0) tw = 0; var f = Math.floor(tw / (1000 / 30)); if (f < C_N) c.drawImage(img('c' + pad(f)), 0, 0); else c.drawImage(img('d' + pad(Math.min(D_N - 1, f - C_N))), 0, 0); return f; }
    if (t < RET.curtain) { clip(c, 'w2', W2_BTN + 900 + t); }
    else {
      var f = world();
      if (f >= C_N) return;   // the real page (HUD included) takes over
      var cu = ei(seg(t, RET.curtain, RET.curtain + RET.curtainD));
      if (cu < 1) { var oy = R(cu * H / 4) * 4; c.save(); c.beginPath(); c.rect(0, oy, W, H); c.clip(); c.translate(0, oy); clip(c, 'w2', W2_BTN + 900 + RET.curtain); c.restore(); c.fillStyle = '#19D3C5'; c.fillRect(0, oy - 4, W, 4); }
      /* a teal glint runs up the new weapon in his hand once the world is back */
      var gk = t - (RET.curtain + 300); if (gk > 0 && gk < 500) { var gy = R(470 - gk / 500 * 90); c.fillStyle = '#E8FFF9'; c.fillRect(452 + R((470 - gy) * 0.3), gy, 4, 4); c.fillRect(448 + R((470 - gy) * 0.3), gy + 4, 12, 2); }
      /* the HUD returns */
      var t2 = t - RET.hud0;
      Object.keys(P).forEach(function (n) {
        var e = RETURN_IN[n] || [400, 300], u0 = seg(t2, e[0], e[0] + e[1]), u = 1 - back(u0); if (t2 < e[0]) u = 1;
        var opt = {};
        if (n === 'card0') {   /* the WEAPON card comes home last, changed: it rises fast, overshoots, lands, shines, NEW! */
          u = 1 - back(u0); if (t2 < e[0]) u = 1;
          var land = t2 - (e[0] + e[1]); if (land > 0 && land < 600) { opt.glow = 0.5 * (1 - land / 600); }
        }
        drawPiece(c, P[n], Math.max(0, u), opt);
      });
      /* shine sweep + NEW! on the WEAPON card */
      var c0 = P.card0, land2 = t2 - (RETURN_IN.card0[0] + RETURN_IN.card0[1]);
      if (land2 > 0) {
        if (land2 < 420) { var sx = R(c0.x + (land2 / 420) * (c0.w + 60) - 30); c.save(); c.beginPath(); c.rect(c0.x + 3, c0.y + 3, c0.w - 6, c0.h - 6); c.clip(); c.fillStyle = 'rgba(232,255,249,0.55)'; for (var k = 0; k < 18; k++) c.fillRect(sx - k * 1 + R((k) * 0.6), c0.y + k * 7, 14, 7); c.restore(); }
        var nw = text('new', 'NEW!', 20, '#FFFFFF', '#E8FFF9', '#19D3C5', '#0B1026', 2), py = land2 < 120 ? R(-30 + 30 * eo(land2 / 120)) : 0;
        c.drawImage(nw, c0.x + c0.w - nw.width * 2 + 10, c0.y - 16 + py, nw.width * 2, nw.height * 2);
        /* rings from the card */
        if (land2 < 500) { var rr = eo(land2 / 500); c.strokeStyle = 'rgba(25,211,197,' + (1 - rr).toFixed(2) + ')'; c.lineWidth = 4; c.strokeRect(R(c0.x - rr * 30), R(c0.y - rr * 30), R(c0.w + rr * 60), R(c0.h + rr * 60)); }
      }
      /* STAGE II: the real ribbon's look, dropped in after the HUD is home */
      var rb = t2 - 1700;
      if (rb > 0 && rb < 1700) { var g = ovBegin(), rt = text('st2', 'STAGE II', 34, '#4A2A08', '#3A1E04', '#2A1404', '#FFE58A', 0), w2 = 200, yy = rb < 140 ? R(-30 + 90 * eo(rb / 140)) : 60, fold = rb > 1450 ? 1 - seg(rb, 1450, 1700) : 1;
        var hh = Math.max(1, R(26 * fold)); g.fillStyle = '#7A4410'; g.fillRect(320 - w2 / 2 - 1, yy - 1, w2 + 2, hh + 2); g.fillStyle = '#FFC23C'; g.fillRect(320 - w2 / 2, yy, w2, hh); g.fillStyle = '#FFE58A'; g.fillRect(320 - w2 / 2, yy, w2, Math.max(1, R(hh / 3)));
        if (fold > 0.9) g.drawImage(rt, R(320 - rt.width / 2), yy + 13 - R(rt.height / 2)); ovEnd(c); }
      bars(c, 1 - eo(seg(t, RET.curtain + 200, RET.hud0 + 300)));
    }
    if (t >= RET.tap - 700 && t < RET.curtain + 150) {   /* the player's finger: in, press EQUIP NOW, the button flashes */
      var k1 = eo(seg(t, RET.tap - 700, RET.tap - 150)), hx = R(1180 - (1180 - 860) * k1), hy = R(740 - (740 - 650) * k1), press = t >= RET.tap && t < RET.tap + 140;
      if (press) { c.fillStyle = 'rgba(255,240,200,0.35)'; c.fillRect(715, 619, 320, 80); }
      var pr = t - RET.tap; if (pr > 0 && pr < 360) { var e2 = eo(pr / 360); c.strokeStyle = 'rgba(255,210,60,' + (1 - e2).toFixed(2) + ')'; c.lineWidth = 4; c.strokeRect(R(715 - e2 * 40), R(619 - e2 * 30), R(320 + e2 * 80), R(80 + e2 * 60)); }
      if (t < RET.curtain) pointer(c, hx, hy, press);
    }
  }

  /* ================================================= TRANSITIONS between pieces */
  var BUF = mk(W, H), BG = BUF.getContext('2d');
  function shotTilt(c, t) {   // b04 7400 -> 7900 while the camera tilts down 160 screen px (40 art px, whole art px steps); the docked counter stays put
    BG.clearRect(0, 0, W, H); clip(BG, 'b04', 7400 + t); var off = R(ei(seg(t, 0, 500)) * 40) * 4;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.drawImage(BUF, 0, -off);
    if (off > 0) { c.drawImage(BUF, 0, H - 76, W, 72, 0, H - off, W, 72); if (off > 72) c.drawImage(BUF, 0, H - 76, W, 72, 0, H - off + 72, W, 72); if (off > 144) c.drawImage(BUF, 0, H - 76, W, 72, 0, H - off + 144, W, 72); }
    c.drawImage(BUF, 0, 0, 380, 112, 0, 0, 380, 112);
  }
  function shotWipe(c, t) {   // b08: the side view (frozen hold) and the deck view; a ragged frost line climbs from the bottom and reveals the deck
    BG.clearRect(0, 0, W, H); clip(BG, 'b08', 3050 + t * 0.6); clip(c, 'b08', 3300 + t * 0.3);
    var yl = R((1 - eo(seg(t, 0, 360))) * 190) * 4;
    c.save(); c.beginPath(); c.rect(0, 0, W, yl); c.clip(); c.drawImage(BUF, 0, 0); c.restore();
    for (var x = 0; x < W; x += 8) { var j = R(hash(x, R(t / 66)) * 3) * 4; c.fillStyle = '#E8FFF9'; c.fillRect(x, yl - 4 - j, 8, 4); c.fillStyle = '#8FF5E8'; c.fillRect(x, yl - j, 8, 4); }
  }

  /* ================================================= THE BIG LUCK (owner 188 + 190): every time LUCK rises it comes to the CENTRE, huge,
     the cause tag slams in and multiplies it, the reels roll and lock digit by digit (a slot shows only a blur until its TRUE digit lands: b12's
     honest reel), it pops, and only then flies to its dock. LUCK = the chest's luck: KRAKEN'S x1,000 (b12's centre moment) -> MYTHICAL x2 -> x2,000
     -> CALAMITY x10 -> x20,000 = the end card's "1 in 20,000". Drawn at 4 screen px per art px over the held, slowed scene. */
  var OV4 = mk(320, 180), O4 = OV4.getContext('2d');
  var PAL = { green: ['#E2FFB0', '#B4F57A', '#72E05E', '#0B2414'], teal: ['#E8FFF9', '#8FF5E8', '#19D3C5', '#0B1026'] };
  function glyph(ch, F, pal) { var p = PAL[pal]; return text('lk' + pal + F + ch, ch, F, p[0], p[1], p[2], p[3], F > 30 ? 2 : 1); }
  function adv(gl, F) { return gl.width - (F > 30 ? 12 : 9); }
  function numW(str, F, pal) { var w = 0; for (var i = 0; i < str.length; i++) w += adv(glyph(str[i], F, pal), F); return w; }
  function drawNum(g, str, F, pal, cx, cy, lockN, t) {   /* lockN: digits locked so far (-1 = all plain) */
    var x = R(cx - numW(str, F, pal) / 2), di = 0, ref = glyph('0', F, pal), p = PAL[pal];
    for (var i = 0; i < str.length; i++) { var ch = str[i], gl = glyph(ch, F, pal), isD = ch >= '0' && ch <= '9';
      if (isD && lockN >= 0 && di >= lockN) {   // a spinning reel: a dark slot with moving streaks, never a digit
        var sw = R(F * 0.5), sh = R(F * 0.74), sy = R(cy - sh / 2), x0 = R(x + (adv(gl, F) - sw) / 2) + 2; x = x0 - 2; g.fillStyle = p[3]; g.fillRect(x + 2, sy, sw, sh); g.fillStyle = '#12301C';
        if (pal === 'teal') g.fillStyle = '#0E2A44'; g.fillRect(x + 4, sy + 2, sw - 4, sh - 4);
        for (var k = 0; k < 3; k++) { var yy = sy + 3 + ((R(t / 22) * 3 + k * 9 + i * 5) % Math.max(4, sh - 6)); g.fillStyle = k ? p[2] : p[0]; g.fillRect(x + 5, yy, sw - 6, 1); }
      } else { var hop = isD && lockN >= 0 && di === lockN - 1 && (t % 1000) < 0 ? 0 : 0; g.drawImage(gl, x, R(cy - gl.height / 2) - hop); }
      if (isD && lockN >= 0 && di >= lockN) x = x0 - R((adv(gl, F) - sw) / 2) - 2; if (isD) di++; x += adv(gl, F); }
  }
  function shotLuck(c, t, L) {
    var D = 2600; BG.clearRect(0, 0, W, H);
    clip(c, L.bg, L.bgAt + t * 0.15);   // the scene behind keeps breathing, slowly
    var dim = t < 250 ? t / 250 : t > D - 400 ? (D - t) / 400 : 1; c.fillStyle = 'rgba(5,7,18,' + (0.55 * clamp(dim, 0, 1)).toFixed(3) + ')'; c.fillRect(0, 0, W, H);
    var g = O4; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 180);
    var SZ = [12, 24, 40, 58], CX = 160, CY = 84, dock = L.dock, F, cx, cy, str = L.from, lockN = -1, nd = L.to.replace(/[^0-9]/g, '').length;
    if (t < 250) { var st = Math.min(3, Math.floor(t / 70)), u = eo(t / 250); F = SZ[st]; cx = dock[0] + (CX - dock[0]) * u; cy = dock[1] + (CY - dock[1]) * u - Math.sin(u * Math.PI) * 20; }
    else if (t < 2200) { F = SZ[3]; cx = CX; cy = CY + (t < 500 ? R(Math.sin(t / 30) * 1) : 0); }
    else { var st2 = Math.min(3, Math.floor((t - 2200) / 90)), u2 = ei((t - 2200) / 400); F = SZ[3 - st2]; cx = CX + (dock[0] - CX) * u2; cy = CY + (dock[1] - CY) * u2 - Math.sin(u2 * Math.PI) * 16; }
    if (t >= 1050) { str = L.to; lockN = Math.min(nd, Math.max(0, Math.floor((t - 1150) / 140) + 1)); if (t >= 1150 + nd * 140 + 60) lockN = -1; }
    var popT = 1150 + nd * 140 + 80, pu = t - popT, lift = pu > 0 && pu < 300 ? R(Math.sin(pu / 300 * Math.PI) * 7) : 0, sq = t >= 1050 && t < 1116;
    /* rays + burst at the pop */
    if (pu > 0 && t < 2250) { var rl = 40 + 90 * eo(seg(pu, 0, 300)); g.fillStyle = PAL[L.pal][2]; for (var r = 0; r < 16; r++) { var an = r / 16 * Math.PI * 2 + t / 2400; for (var q = 22; q < rl; q += 2) g.fillRect(R(cx + Math.cos(an) * q * 1.7), R(cy + Math.sin(an) * q * 0.9), 2, 1); }
      for (var b = 0; b < 26; b++) { var ba = b / 26 * Math.PI * 2, br = eo(seg(pu, 0, 600)) * (50 + hash(b, 4) * 60); if (pu < 650) { g.fillStyle = b % 3 ? PAL[L.pal][1] : PAL[L.pal][0]; g.fillRect(R(cx + Math.cos(ba) * br * 1.6), R(cy + Math.sin(ba) * br * 0.8 + pu * 0.02), 2, 2); } } }
    /* LUCK label above */
    var lab = glyph(F >= 40 ? 'LUCK' : 'LUCK', Math.max(8, R(F * 0.3)), L.pal); g.drawImage(lab, R(cx - lab.width / 2), R(cy - F * 0.62 - lab.height / 2) - lift);
    g.save(); if (sq) { g.translate(cx, cy); g.scale(1, 1); g.translate(-cx, -cy); } drawNum(g, str, F, L.pal, cx, cy - lift + (sq ? 3 : 0), lockN, t); g.restore();
    /* the cause tag: slams in from the right under the number, then flies INTO it */
    if (t >= 450 && t < 1080) { var tg = text('tag' + L.tag, L.tag, 26, '#FFFFFF', L.tagCol[0], L.tagCol[1], L.tagCol[2], 2), tx = R(CX + 80 - 80 * eo(seg(t, 450, 560)) + (t < 560 ? 160 * (1 - seg(t, 450, 560)) : 0)), ty = 138;
      if (t > 900) { var fu = ei(seg(t, 900, 1060)); ty = R(138 + (CY - 138) * fu); }
      var sk = t > 560 && t < 760 ? R(Math.sin(t / 18) * 2) : 0; g.drawImage(tg, R(tx - tg.width / 2) + sk, R(ty - tg.height / 2));
      if (t > 560 && t < 860) { var rr = eo((t - 560) / 300); g.strokeStyle = L.tagCol[0]; g.globalAlpha = 1 - rr; g.lineWidth = 1; g.strokeRect(R(CX - 50 - rr * 30), R(ty - 12 - rr * 8), R(100 + rr * 60), R(24 + rr * 16)); g.globalAlpha = 1; } }
    c.imageSmoothingEnabled = false; c.drawImage(OV4, 0, 0, 1280, 720);
  }
  function shotLuckM(c, t) { shotLuck(c, t, { bg: 'b04n', bgAt: 6430, from: 'x1,000', to: 'x2,000', tag: 'MYTHICAL x2', tagCol: ['#FFC8D4', '#FF2E63', '#2A0410'], pal: 'green', dock: [40, 22] }); }
  function shotLuckC(c, t) { shotLuck(c, t, { bg: 'b08', bgAt: 5250, from: 'x2,000', to: 'x20,000', tag: 'CALAMITY x10', tagCol: ['#E8FFF9', '#19D3C5', '#0B1026'], pal: 'teal', dock: [160, 162] }); }

  /* ================================================= THE EDIT: [clip, from, to, rate] or [fn, dur]. Times in each piece's own ms. */
  var CAL = [
    ['GAME', shotGame, 3000],                 // the real fight, the Warden's last seconds, 1:1 (the rest of the last blow plays slow in EXIT)
    ['EXIT', shotExit, EXIT_D],               // THE KILL (slow blow, freeze hit, the fall, the HUD leaves, BOSS DEFEATED); VICTORY (SEA 1 CLEARED, gold and XP tick); THE CHEST (REWARD!, CLAIM, tap); night falls
    ['b15', 950, 11000],                      // the KRAKEN'S arrival: lights under the sea, the eye, the arm in the moon, the set-down, the plate
    ['b12', 1450, 3300], ['b12', 10400, 10950], // THE BIG LUCK 1 (owner 188/190): the chest's own luck, KRAKEN'S CHEST x1,000, in the centre, huge; then it docks
    ['b11', 900, 4900],                       // the seals: the DOUBLE (COMMON -> RARE in one snap, certain)
    ['b10', 1000, 4300],                      // EPIC: gravity lets go, the slam
    ['b14', 1700, 3400],                      // omen: the gold fish across the sun (LEGENDARY is certain)
    ['b01', 1600, 4450], ['b01', 4450, 4900, 2], ['b01', 4900, 8500], ['b01', 9250, 9950], ['b01', 9950, 10500, 2], ['b01', 10500, 11700],   // LEGENDARY: the ascension and back (the weak cloud and muddy sky played at 2x)
    ['b04', 900, 1700],                       // the LEGENDARY afterglow strains (identical for every outcome)
    ['b14', 7200, 9000],                      // resolve MYTHICAL: the kraken's eyes under the hull snap onto us
    ['b04', 1700, 6430], ['LUCK1', shotLuckM, 2600], ['b04', 6430, 7400], ['TILT', shotTilt, 500],   // THE BIG LUCK 2: MYTHICAL x2 -> x2,000                      // MYTHICAL: the print tears; the chest bursts through before the red moon
    ['b06', 1600, 2400]                       // the MYTHICAL hold strains (identical for both outcomes up to here)
  ];
  var RESOLVE_AT = 0; CAL.forEach(function (e) { RESOLVE_AT += typeof e[1] === 'function' ? e[2] : (e[2] - e[1]) / (e[3] || 1); });
  if (!STAY) CAL = CAL.concat([
    ['b14', 12750, 14550],                    // RESOLVE CALAMITY: panic fish, then the sea empties and greys, one last fish frozen
    ['b06', 2560, 12580],                     // THE BREAK: the freeze, the counter shatters, glass, the last red pixel, black, the teal pixel, the fall
    ['b08', 1000, 1070], ['b08', 1400, 3050], ['WIPE', shotWipe, 360], ['b08', 3410, 5100], ['b08', 5100, 5250, 2], ['LUCK2', shotLuckC, 2600], ['b08', 5400, 7400],   // THE BIG LUCK 3: CALAMITY x10 -> x20,000   // THE CALAMITY ARRIVAL: the sea stands up and freezes, the throne, the word, the ice counter
    ['w2', 850, 3650], ['w2', 3650, 4450, 2], ['w2', 4450, 11300], ['w2', 13120, W2_BTN + 900],    // THE WEAPON: knocks, blast, silhouette, ignite, catch, THE TEMPER to S, crew, the card
    ['RET', shotReturn, RET_D]                // the tap, the cinematic drops away, the HUD comes back changed, STAGE II
  ]);
  else CAL = CAL.concat([['b06s', 2400, 4400], ['w1m', 6000, 19700]]);
  var TL = [], DUR = 0; CAL.forEach(function (e) { var d = typeof e[1] === 'function' ? e[2] : (e[2] - e[1]) / (e[3] || 1); TL.push({ e: e, t0: DUR, d: d }); DUR += d; }); DUR = R(DUR);

  var baked = false;
  function bake() { cut('a', PIECES_A, img('hud-a')); cut('c', PIECES_C, img('hud-c')); baked = true; }
  var r0 = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return r0() && imgOk() && Object.keys(CLIPS).every(clipReady); };
  window.F3 = { TL: TL, DUR: DUR, RESOLVE_AT: R(RESOLVE_AT) };
  window.PIECE = {
    dur: DUR,
    draw: function (c, t) {
      if (!imgOk() || !Object.keys(CLIPS).every(clipReady)) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; }
      if (!baked) bake();
      var e = TL[TL.length - 1]; for (var i = 0; i < TL.length; i++) if (t < TL[i].t0 + TL[i].d) { e = TL[i]; break; }
      var lt = t - e.t0, E = e.e;
      if (typeof E[1] === 'function') E[1](c, lt); else clip(c, E[0], E[1] + lt * (E[3] || 1));
    }
  };
})();
