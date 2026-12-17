/* f3 COPY of army/b08/piece.js with f3 edits (tools/mkcopies.py lists every one). */
/* b08 THE CALAMITY ARRIVAL (army round 2, Opus 5.5 soldier b08, 2026-12-16).
   0.0-1.0 s  lead-in: one second of a04's break (the chest bursting out of the maelstrom's eye), as filmed frames.
   1.0-3.3 s  SHOT W (k=4): impact, then the world seen from the SIDE: our ship on the rim of the maelstrom, a pillar of water
              erupts from the eye carrying the chest, the far sea STANDS UP as two walls, the camera tilts up, then everything FREEZES.
   3.3-10.6 s SHOT D (k=4): from our own deck: the crew in silhouette against teal light, the chest (284 px) rises onto a throne of
              frozen waves between the frozen walls; CALAMITY drops like a stone lintel onto the walls' crests and cracks them;
              the luck counter re-forms from sea spray as ice; the crew cheer; the hold never stops moving.
   Palette: navy #0B1026, teal #19D3C5, foam #E8FFF9 and the ramps between them, plus near-black. */
(function () {
  'use strict';
  var W = 320, H = 180, K4 = 4;
  var T_W = 1000, T_D = 3300, DUR = 10600;
  function hex(h) { var n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | (n >> 16) & 255) >>> 0; }
  var C = {
    K: '#04060D', N0: '#070A18', N1: '#0B1026', N2: '#101A3A', N3: '#13284A', N4: '#17395C', N5: '#145A70',
    T0: '#0F7C86', T1: '#19D3C5', T2: '#8FF5E8', F: '#E8FFF9'
  };
  var U = {}; for (var k in C) U[k] = hex(C[k]);
  function h2(a, b) { var v = Math.sin(a * 127.1 + b * 311.7 + 0.123) * 43758.5453; return v - Math.floor(v); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k; }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function eback(k) { var s = 2.2; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  var R = Math.round;

  var lead = [], NLEAD = 24, loaded = 0, stageReady = false, baked = false;
  for (var i = 0; i < NLEAD; i++) { var im = new Image(); im.onload = im.onerror = function () { loaded++; go(); }; im.src = 'lead/m' + (i < 9 ? '0' : '') + (i + 1) + '.jpg'; lead.push(im); }
  STAGE.ready(function () { stageReady = true; go(); });

  var B = {}; // baked things
  var imgD, buf, mask;
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }

  /* silhouette from a boolean grid: fill col, rim (1 px) on the sides listed */
  function sil(w, h, fn, fill, rim, rimSides) {
    var c = mk(w, h), x = c.getContext('2d'), id = x.createImageData(w, h), d = new Uint32Array(id.data.buffer), m = new Uint8Array(w * h);
    for (var y = 0; y < h; y++) for (var xx = 0; xx < w; xx++) m[y * w + xx] = fn(xx, y) ? 1 : 0;
    function on(a, b) { return a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]; }
    for (y = 0; y < h; y++) for (xx = 0; xx < w; xx++) if (m[y * w + xx]) {
      var r = false; rimSides.forEach(function (s) { if (!on(xx + s[0], y + s[1])) r = true; });
      d[y * w + xx] = r ? hex(rim) : hex(fill);
    }
    x.putImageData(id, 0, 0); return c;
  }

  function bake(S) {
    var chest = S.chest('r2d', 7); B.chest = chest; B.cw = chest.width; B.ch = chest.height;
    B.chT1 = K.tint(chest, C.T1); B.chF = K.tint(chest, C.F); B.chN = K.tint(chest, C.N0);
    // mini chest light (1/3 size) for the wide shot
    var cc = mk(chest.width, chest.height), cx = cc.getContext('2d'); cx.drawImage(chest, 0, 0);
    var cd = cx.getImageData(0, 0, chest.width, chest.height).data, mw = Math.ceil(chest.width / 3), mh = Math.ceil(chest.height / 3);
    var mm = []; for (var y = 0; y < mh; y++) for (var x = 0; x < mw; x++) { var on = 0; for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) { var X = x * 3 + i, Y = y * 3 + j; if (X < chest.width && Y < chest.height && cd[(Y * chest.width + X) * 4 + 3] > 100) on++; } mm[y * mw + x] = on >= 4; }
    var hw = Math.ceil(chest.width / 2), hh = Math.ceil(chest.height / 2), hc = mk(hw + 2, hh + 2), hx = hc.getContext('2d'), hid = hx.createImageData(hw + 2, hh + 2), hd = new Uint32Array(hid.data.buffer), hm = new Uint8Array((hw + 2) * (hh + 2));
    for (y = 0; y < hh; y++) for (x = 0; x < hw; x++) { var best = -1; for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) { var X2 = x * 2 + 1 - i, Y2 = y * 2 + 1 - j; if (X2 < chest.width && Y2 < chest.height && cd[(Y2 * chest.width + X2) * 4 + 3] > 100) { best = (Y2 * chest.width + X2) * 4; } }
      if (best >= 0) { hm[(y + 1) * (hw + 2) + x + 1] = 1; hd[(y + 1) * (hw + 2) + x + 1] = (255 << 24 | cd[best + 2] << 16 | cd[best + 1] << 8 | cd[best]) >>> 0; } }
    for (y = 0; y < hh + 2; y++) for (x = 0; x < hw + 2; x++) if (!hm[y * (hw + 2) + x]) { var nb = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var a = x + o[0], b = y + o[1]; if (a >= 0 && b >= 0 && a < hw + 2 && b < hh + 2 && hm[b * (hw + 2) + a]) nb = 1; }); if (nb) hd[y * (hw + 2) + x] = hex(C.F); }
    hx.putImageData(hid, 0, 0); B.half = hc;
    B.mini = sil(mw + 2, mh + 2, function (x, y) { x--; y--; return x >= 0 && y >= 0 && x < mw && y < mh && mm[y * mw + x]; }, C.F, C.T1, [[1, 0], [-1, 0], [0, 1], [0, -1]]);
    // the ship (listing toward the eye): hull, two masts, torn sails
    var SW = 64, SH = 56;
    B.ship = sil(SW, SH, function (x, y) {
      var sh = R((x - 32) * 0.16); y -= sh; // list to the right
      if (y >= 42 && y <= 52) { var l = 4 + (52 - y) * 0.2, r = 58 - (y - 42) * 0.9; if (x >= l + (y > 48 ? (y - 48) * 1.5 : 0) && x <= r) return true; }
      if (y >= 38 && y < 42 && x >= 6 && x <= 14) return true; // stern castle
      if ((x === 24 || x === 25) && y >= 4 && y < 42) return true;
      if ((x === 42 || x === 43) && y >= 10 && y < 42) return true;
      if (y >= 8 && y <= 24 && x >= 14 && x <= 34 && !(y > 20 && h2(x, 3) > 0.5)) return true;
      if (y >= 14 && y <= 30 && x >= 34 && x <= 52 && !(y > 27 && h2(x, 5) > 0.45)) return true;
      if (y >= 2 && y <= 5 && x >= 25 && x <= 31 - (y - 2)) return true; // flag
      if (y === 36 && x >= 6 && x <= 56 && x % 3 === 0) return true; // rail posts
      return false;
    }, C.K, C.T0, [[1, 0], [0, -1]]);
    // crew silhouettes (seen from behind) in 3 arm poses: 0 down, 1 half, 2 up
    B.crew = [];
    var defs = [
      { w: 70, h: 82, hx: 35, hy: 18, hr: 9, sw: 22, sy: 30, hat: 'tri' },   // captain
      { w: 60, h: 66, hx: 30, hy: 20, hr: 8, sw: 18, sy: 30, hat: 'band' },  // brakka
      { w: 44, h: 46, hx: 22, hy: 16, hr: 6, sw: 12, sy: 24, hat: 'none' }   // wren
    ];
    defs.forEach(function (d) {
      var poses = [];
      for (var p = 0; p < 3; p++) {
        poses.push(sil(d.w, d.h, function (x, y) {
          var dx = x - d.hx;
          if ((dx * dx + (y - d.hy) * (y - d.hy)) <= d.hr * d.hr) return true; // head
          if (y >= d.hy + d.hr - 2 && y < d.sy && Math.abs(dx) <= 4) return true; // neck
          if (y >= d.sy) { var wv = d.sw + (y - d.sy) * 0.25; if (Math.abs(dx) <= wv - (y - d.sy < 4 ? (4 - (y - d.sy)) * 1.5 : 0)) return true; }
          if (d.hat === 'tri') { if (y >= d.hy - d.hr - 1 && y <= d.hy - d.hr + 2 && Math.abs(dx) <= 16 - (y - (d.hy - d.hr - 1))) return true; if (y >= d.hy - d.hr - 7 && y < d.hy - d.hr - 1 && Math.abs(dx) <= 8 - (d.hy - d.hr - 1 - y) * 0.6) return true; }
          if (d.hat === 'band') { if (y >= d.hy - 2 && y <= d.hy + 6 && dx >= d.hr - 1 && dx <= d.hr + 4 + (y - d.hy) * 0.4 && (y + x) % 4 !== 0) return true; }
          // arms: from shoulders (±sw-3, sy+3) to the hand
          for (var s = -1; s <= 1; s += 2) {
            var ax = d.hx + s * (d.sw - 3), ay = d.sy + 3, hxp, hyp;
            if (p === 0) { hxp = ax + s * 3; hyp = ay + 22; }
            else if (p === 1) { hxp = ax + s * 14; hyp = ay - 10; }
            else { hxp = ax + s * 8; hyp = 2 + (d.hat === 'none' ? 2 : 0); }
            var vx = hxp - ax, vy = hyp - ay, L2 = vx * vx + vy * vy, tt = cl(((x - ax) * vx + (y - ay) * vy) / L2, 0, 1);
            var qx = ax + vx * tt - x, qy = ay + vy * tt - y, aw = d.w > 50 ? 3.2 : 2.4;
            if (qx * qx + qy * qy <= aw * aw) return true;
            if (p > 0 && (x - hxp) * (x - hxp) + (y - hyp) * (y - hyp) <= (aw + 1.2) * (aw + 1.2)) return true; // fist
          }
          return false;
        }, C.K, C.T1, [[0, -1], [1, 0], [-1, 0]]));
      }
      B.crew.push({ d: d, p: poses });
    });
    // the word, per letter, and the counter glyphs (hard pixels, a10's raster)
    B.word = 'CALAMITY'.split(''); B.wF = 52; B.wSp = 5;
    var tot = 0; B.wAdv = B.word.map(function (ch) { var a = R(K.advance(ch, B.wF)); tot += a + B.wSp; return a; }); tot -= B.wSp; B.wTot = tot;
    B.cnt = 'x20,000'.split(''); B.cF = 30;
    var ct = 0; B.cAdv = B.cnt.map(function (ch) { var a = R(K.advance(ch, B.cF)) + 1; ct += a; return a; }); B.cTot = ct;
    B.foamSt = K.ST.word(C.F, 2);
    // warm caches
    B.word.forEach(function (ch) { [[1, 1], [1.12, 0.78], [0.96, 1.08]].forEach(function (s) { K.raster(ch, B.wF, K.ST.cal, s[0], s[1]); K.raster(ch, B.wF, B.foamSt, s[0], s[1]); }); });
    B.cnt.forEach(function (ch) { [[1, 1], [1.15, 0.8], [0.92, 1.12]].forEach(function (s) { K.raster(ch, B.cF, K.ST.cal, s[0], s[1]); }); K.raster(ch, B.cF, B.foamSt, 1, 1); });
    K.raster('LUCK', 16, K.ST.cal); K.clover(11, 'teal');
    // the crack paths (from the two crest points downward)
    B.cracks = [];
    [[66, 34, 1], [254, 34, -1]].forEach(function (o, n) {
      for (var b = 0; b < 3; b++) { var pts = [[o[0] + (b - 1) * 6, o[1]]], x = pts[0][0], y = pts[0][1]; for (var s = 0; s < 9; s++) { x += o[2] * (-3 + h2(n * 9 + b, s) * 5) - o[2] * 1.2; y += 6 + h2(b, s + n * 7) * 6; pts.push([x, y]); } B.cracks.push(pts); }
    });
    B.tmp = mk(320, 60);
    baked = true;
  }
  function go() {
    if (!stageReady || loaded < NLEAD || window.PIECE) return;
    bake(STAGE); window.PIECE = P;
  }

  /* ---------------- pixel buffer ---------------- */
  function begin(sc) {
    if (!imgD) { imgD = sc.createImageData(W, H); buf = new Uint32Array(imgD.data.buffer); mask = new Uint8Array(W * H); }
  }
  function px(x, y, c) { x = x | 0; y = y | 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; }
  function dith(x, y, a) { // 4x4 bayer, a in 0..1
    var m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; return a * 16 > m[(y & 3) * 4 + (x & 3)];
  }

  /* ======================= SHOT W: the wide side view ======================= */
  var HY = 226, WH = 300, EYE = 160;
  function wideState(u) {
    var yTop = u < 120 ? WH : WH - (WH - 92) * eo(sg(u, 120, 1250));
    var cam = cl(R(yTop - 52), 50, 120);
    var wallH = 168 * eio(sg(u, 280, 1450));
    var yF = u < 1500 ? 9999 : WH - (WH - 40) * ei(sg(u, 1500, 2000)); // freeze front (world y)
    return { yTop: yTop, cam: cam, wallH: wallH, yF: yF, frozen: u >= 1500 };
  }
  /* a breaking wave seen from the side (left one; mirror for the right). xm = x, v = 0 base .. 1 crest; s scales the width.
     returns null or { de: distance to the lit face, db: distance to the back, top: distance to the crest surface, v } */
  function waveAt(xm, v, s) {
    if (v < 0 || v > 1) return null;
    var back = (24 + 62 * Math.pow(v, 1.3) + (v > 0.82 ? 36 * Math.pow((v - 0.82) / 0.18, 2) : 0)) * s, face, F0 = 92 + 16 * Math.pow(0.8, 2.5);
    if (v < 0.8) face = (92 + 16 * Math.pow(v, 2.5)) * s;
    else face = (F0 + 34 * Math.sqrt((v - 0.8) / 0.2)) * s;
    var inBody = xm >= back && xm <= face;
    if (!inBody) { // the drooping tip of the curl
      var tipX0 = (F0 + 20) * s, tipX1 = (F0 + 34) * s;
      if (v > 0.64 && v <= 0.8 && xm >= tipX0 + (0.8 - v) * 70 * s && xm <= tipX1) return { de: tipX1 - xm, db: 9, top: 9, v: v };
      return null;
    }
    return { de: face - xm, db: xm - back, top: (1 - v) * 170, v: v };
  }
  function drawWide(sc, u, t) {
    begin(sc); var st = wideState(u), cam = st.cam, phase = Math.min(u, 1500);
    for (var sy = 0; sy < H; sy++) {
      var wy = sy + cam;
      for (var x = 0; x < W; x++) {
        var c;
        // sky
        var band = wy < 70 ? 0 : wy < 130 ? 1 : wy < 190 ? 2 : 3;
        var nb = wy < 70 ? 70 : wy < 130 ? 130 : wy < 190 ? 190 : 999;
        var skyC = [U.K, U.N0, U.N1, U.N2][band]; if (nb - wy < 4 && dith(x, wy, (4 - (nb - wy)) / 5)) skyC = [U.N0, U.N1, U.N2, U.N2][band];
        c = skyC;
        if (wy < 170 && h2(x, wy) > 0.9965) c = (h2(x + R(t / 300), wy) > 0.5) ? U.F : U.N4;
        // glow of the eye on the sky (behind everything)
        var gdx = x - EYE, gdy = (wy - WH) * 0.55, gd = Math.sqrt(gdx * gdx + gdy * gdy);
        var gr = 70 + 60 * sg(u, 60, 900);
        if (gd < gr && dith(x, wy, (1 - gd / gr) * 0.55)) c = U.N4;
        if (gd < gr * 0.6 && dith(x, wy, (1 - gd / (gr * 0.6)) * 0.6)) c = U.N5;
        // far walls (the sea standing up)
        if (st.wallH > 1) {
          var xm = x < 160 ? x : 319 - x, wh = st.wallH * (x < 160 ? 1 : 0.88);
          var wv = waveAt(xm, (HY - wy) / wh, 1);
          if (wv) {
            var de = wv.de, v = wv.v, frozen = wy >= st.yF;
            var ph = frozen ? 1500 : phase;
            var streak = h2(R(de / 3), Math.floor((wy + ph * 0.07) / 6));
            c = streak > 0.74 ? U.N4 : U.N3;
            if (frozen) { c = ((R(de) * 2 + wy) % 15 < 2) ? U.N5 : (streak > 0.7 ? U.N4 : U.N3); }
            if (wv.db < 1.5) c = U.N5;
            if (de < 8 && dith(x, wy, (8 - de) / 8)) c = U.T0;
            if (de < 2.5) c = frozen ? U.T2 : U.T1;
            if (de < 1 || wv.top < 1.5) c = U.F;
            if (!frozen && v > 0.86 && wv.db < 6 && h2(x, R(t / 40) + wy) > 0.6) c = U.F; // spray on the crest
          } else if (!(wy >= st.yF)) { // spray thrown off the lip while liquid
            var lv = (HY - wy) / wh; if (lv > 0.75 && lv < 1.05 && xm > 120 && xm < 150 && h2(x + R(t / 33), wy) > 0.93) c = U.T2;
          }
        }
        // the near sea and the funnel
        var dx = Math.abs(x - EYE), sY = dx < 96 ? HY + (WH - 2 - HY) * Math.pow(1 - dx / 96, 1.8) : HY;
        if (wy >= sY) {
          var dd = wy - sY, spd = 0.02 + 1.4 / (dx + 18), dir = x < EYE ? 1 : -1, ph2 = Math.min(u, 1500);
          var frozen2 = wy >= st.yF;
          var off = frozen2 ? 1500 * spd : ph2 * spd;
          var dash = h2(Math.floor((x - dir * off * 3) / 6), wy);
          c = dd < 2 ? U.T0 : U.N2;
          if (dd < 1) c = frozen2 ? U.T2 : U.T1;
          if (dd >= 2 && dash > 0.86) c = dx < 96 ? U.N5 : U.N3;
          if (dd >= 2 && dash > 0.965 && dx < 96) c = U.T1;
          if (dx >= 96 && dd > 18 && dith(x, wy, Math.min(1, (dd - 18) / 40))) c = dash > 0.9 ? U.N2 : U.N1;
        }
        // the eye
        var ex = x - EYE, ey = (wy - WH) * 1.6, ed = Math.sqrt(ex * ex + ey * ey), er = 10 + 8 * sg(u, 60, 300);
        if (ed < er) c = ed < er - 3 ? U.F : U.T1;
        // the pillar
        if (wy >= st.yTop - 1 && wy <= WH) {
          var span = (WH - st.yTop) || 1, fz = wy >= st.yF, ph3 = fz ? 1500 : phase;
          var pw = 9 + 8 * ((wy - st.yTop) / span) + (wy > WH - 16 ? (wy - (WH - 16)) * 0.9 : 0) + Math.sin(wy / 7 - ph3 / 70) * 1.6;
          var pdx = x - EYE - Math.sin(wy / 23 - ph3 / 300) * 2;
          if (Math.abs(pdx) <= pw) {
            var dsh = h2(R(pdx / 2) + 40, Math.floor((wy + ph3 * 0.45) / 7));
            c = dsh > 0.55 ? U.T1 : (pdx > pw * 0.35 ? U.T0 : U.N5);
            if (pdx < -pw * 0.45 && dsh > 0.5) c = U.T2;
            if (fz) { var fct = ((R(Math.abs(pdx)) * 3 + wy) % 11); c = fct < 2 ? U.F : (dsh > 0.6 ? U.T2 : (pdx > pw * 0.3 ? U.T0 : U.T1)); }
            if (pw - Math.abs(pdx) < 1.3) c = U.F;
          }
        }
        // the freeze front itself
        if (st.frozen && Math.abs(wy - st.yF) < 1 && c !== skyC) c = U.F;
        buf[sy * W + x] = c;
      }
    }
    // spray crown on the pillar's tip (liquid) or ice spikes (frozen)
    var ty = st.yTop - cam;
    if (u > 120) {
      if (!(st.yTop >= st.yF)) {
        var fr = Math.floor(u / 33);
        for (var i = 0; i < 40; i++) { var a = -Math.PI * (0.1 + 0.8 * h2(i, fr)), r = 4 + h2(i + 9, fr) * 18; px(EYE + Math.cos(a) * r * 1.3, ty + 6 + Math.sin(a) * r, h2(i, 3) > 0.5 ? U.F : U.T1); }
      } else {
        for (i = 0; i < 9; i++) { var bx = EYE - 16 + i * 4, hh = 3 + R(h2(i, 4) * 9); for (var yy = 0; yy < hh; yy++) { var w = Math.max(0, R((hh - yy) / 3)); for (var xx = -w; xx <= w; xx++) px(bx + xx, ty + 6 - yy, yy > hh - 2 ? U.F : U.T2); } }
      }
    }
    // falling spray drops (liquid) / snow (frozen)
    for (i = 0; i < 70; i++) {
      var sx0 = h2(i, 11) * W, sp = 0.03 + h2(i, 12) * 0.05, age = (u * sp + h2(i, 13) * 180) % 180;
      if (u < 1500) { if (u > 300) px(EYE + (sx0 - 160) * 0.5 + Math.sin(i + u / 200) * 3, ty + age, U.T1); }
      else { var sy2 = ((u - 1500) * sp * 0.6 + h2(i, 14) * 180) % 180; px(sx0 + Math.sin(i + u / 400) * 4, sy2, h2(i, 15) > 0.5 ? U.F : U.T2); }
    }
    sc.putImageData(imgD, 0, 0);
    // ship on the rim
    var bob = st.frozen ? 0 : R(Math.sin(u / 260) * 1), creep = R(6 * eo(sg(u, 0, 1500)));
    sc.drawImage(B.ship, 4 + creep, HY - 50 - cam + bob);
    // the chest's light riding the pillar
    if (u > 120) {
      var pul = st.frozen ? (Math.sin(u / 90) > 0 ? 1 : 0) : 0;
      sc.drawImage(B.half, R(EYE - B.half.width / 2), R(ty - B.half.height + 4) - pul);
      if (u > 2050) K.ring(sc, u, 2050, EYE, ty - 6, 6, 40, 300, C.F, 1, 1, 18);
    }
  }
  function drawImpactW(sc, u) {
    sc.fillStyle = u < 34 ? C.N1 : C.K; sc.fillRect(0, 0, W, H);
    sc.drawImage(u < 34 ? B.chT1 : B.chF, R(160 - B.cw / 2), R(92 - B.ch / 2));
  }

  /* ======================= SHOT D: from our deck ======================= */
  var CX = 160, CY = 86, CH_BOT = 124;
  function leftEdge(y) { // the inner face of the left frozen wave (x)
    if (y < 40) return -1;
    if (y < 56) return 104 - (y - 40) * 2.0;
    return 72 - 7 * Math.sin((y - 56) / 124 * Math.PI);
  }
  function deckFace(y) { return y >= 64 ? 60 + 12 * Math.pow((y - 64) / 116, 2) : 60 + 40 * Math.pow((64 - y) / 64, 1.7); }
  function deckWave(xm, y) { // the left frozen wall on the deck shot: towers past the top of the frame and curls over the gap
    var f = deckFace(y); if (xm > f) return null; return { de: f - xm, db: 99 };
  }
  var LIPU = []; function lipUnder(xm) { // underside y of the overhang at xm (for icicles), or 0
    xm = R(xm); if (LIPU[xm] != null) return LIPU[xm];
    var r = 0; for (var y = 1; y < 64; y++) { if (!deckWave(xm, y) && deckWave(xm, y - 1)) { r = y; break; } } LIPU[xm] = r; return r;
  }
  function throneCurl(xm, y, vt) { // vt = deck time; the curls grow up as the chest arrives
    var g = eo(sg(vt, 0, 380)); if (g <= 0) return null;
    var top = 128 - 54 * g, v = (128 - y) / (128 - top); if (v < 0 || v > 1) return null;
    var back = 98 + 16 * Math.pow(v, 1.5), face = v < 0.75 ? 110 + 5 * v * v : 112.8 + 14 * Math.sqrt((v - 0.75) / 0.25);
    if (xm < back || xm > face) return null; return { de: face - xm, db: xm - back };
  }
  var CURLS = [[110, 12, 22], [132, 19, 24], [160, 13, 30], [188, 19, 24], [210, 12, 22]];
  function drawDeck(sc, v, t) {
    begin(sc);
    var WORD_HIT = 1180;
    // rays: length and brightness by beat
    var rl = 40 + 140 * eo(sg(v, 0, 600));
    if (v > 820) rl -= 110 * eio(sg(v, 820, 1050));
    if (v > WORD_HIT) rl = 70 + 200 * eo(sg(v, WORD_HIT, WORD_HIT + 250)) - 50 * sg(v, WORD_HIT + 400, WORD_HIT + 1400);
    var hot = v > WORD_HIT ? 1 - sg(v, WORD_HIT, WORD_HIT + 900) : 0;
    var rot = t / 5200;
    var shineP = -999; if (v > 4900 && v < 5800) shineP = -60 + (v - 4900) * 0.6;
    var crackK = sg(v, WORD_HIT, WORD_HIT + 220);
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var c;
        var band = y < 46 ? 0 : y < 96 ? 1 : y < 140 ? 2 : 3, nb = [46, 96, 140, 999][band];
        c = [U.K, U.N0, U.N1, U.N2][band]; if (nb - y < 4 && dith(x, y, (4 - (nb - y)) / 5)) c = [U.N0, U.N1, U.N2, U.N2][band];
        if (y < 60 && h2(x, y) > 0.996) c = (h2(x + R(t / 350), y) > 0.45) ? U.F : U.N4;
        // rays + halo around the chest
        var dx = x - CX, dy = y - CY, d = Math.sqrt(dx * dx + dy * dy);
        var a = (Math.atan2(dy, dx) / (Math.PI * 2) + rot) * 14, fa = a - Math.floor(a);
        if (d < rl && fa < 0.34) { var k2 = 1 - d / rl; if (dith(x, y, k2 * 0.9 + 0.1)) c = (k2 > 0.55 || hot > 0.5) ? U.T0 : U.N4; if (hot > 0.2 && fa < 0.08 && d < rl * 0.9) c = U.T1; }
        if (d < 58 && dith(x, y, (1 - d / 58) * 0.7)) c = U.N5;
        if (d < 46 && dith(x, y, (1 - d / 46) * 0.8)) c = U.T0;
        // the frozen walls (mirror)
        var xm = x < 160 ? x : 319 - x, dw = deckWave(xm, y);
        if (dw) {
          var de = dw.de, fac = ((R(de) * 2 + y) % 19);
          c = fac < 2 ? U.N5 : (h2(R(de / 4), R(y / 9)) > 0.72 ? U.N4 : U.N3);
          if (dw.db < 2) c = dw.db < 1 ? U.T2 : U.N5;
          if (de < 10 && dith(x, y, (10 - de) / 10)) c = U.T0;
          if (de < 3) c = U.T1;
          if (de < 1.2) c = U.F;
          var sp = xm + y - shineP; if (sp >= 0 && sp < 4) c = sp < 2 ? U.F : U.T2;
        } else if (xm > 60 && xm < 101 && y < 76) { // icicles hanging from the overhang's underside
          var u0 = lipUnder(xm); if (u0 > 0) { var il = h2(xm, 7) > 0.5 ? 2 + R(h2(xm, 8) * 8) : 0; if (y >= u0 && y < u0 + il) c = y >= u0 + il - 2 ? U.F : U.T2; }
        }
        // the throne: two frozen wave curls rising either side of the chest, curling in
        var tw2 = throneCurl(xm, y, v);
        if (tw2) { c = tw2.de < 1.2 ? U.F : tw2.de < 3 ? U.T2 : ((R(tw2.de) + y) % 6 < 2 ? U.T2 : U.T1); if (tw2.db < 1.2) c = U.N5; }
        // the throne pillar (frozen water) under the chest
        var pdx = Math.abs(x - CX), pw = 20 + (y - 124) * 0.35;
        if (y >= 120 && pdx <= pw) { c = ((x + y * 2) % 13 < 2) ? U.T2 : (h2(R(x / 3), R(y / 7)) > 0.6 ? U.T1 : U.T0); if (pw - pdx < 3) c = U.N5; if (pw - pdx < 1.2) c = U.F; }
        var msh = ((x + y * 0.62 + t * 0.012) % 74 + 74) % 74, inSh = msh < 11 && y < 165;
        if (inSh) { var ef = 1 - msh / 11; if (dw && dw.de < 14) c = dw.de < 5 ? U.F : (dith(x, y, 0.55 * ef + 0.2) ? U.T2 : c); else if (dw) { if (dith(x, y, 0.35 * ef)) c = U.T2; } else if (!tw2 && y < 150 && dith(x, y, 0.18 * ef * (1 - y / 165))) c = U.N5; }
        if (dw && h2(x * 7 + R(t / 260), y * 3) > 0.9965) c = U.F;
        buf[y * W + x] = c;
      }
    }
    // cracks in the walls after the word lands
    if (crackK > 0) B.cracks.forEach(function (pts) {
      var n = (pts.length - 1) * crackK;
      for (var s = 0; s < n; s++) { var p0 = pts[s], p1 = pts[s + 1], fr = Math.min(1, n - s), x1 = p0[0] + (p1[0] - p0[0]) * fr, y1 = p0[1] + (p1[1] - p0[1]) * fr;
        var L = Math.max(Math.abs(x1 - p0[0]), Math.abs(y1 - p0[1])) | 0; for (var q = 0; q <= L; q++) { var xx = R(p0[0] + (x1 - p0[0]) * q / (L || 1)), yy = R(p0[1] + (y1 - p0[1]) * q / (L || 1)); px(xx, yy, U.F); px(xx + 1, yy, U.T1); } }
    });
    // snow / frozen spray drifting
    for (var i = 0; i < 90; i++) {
      var sx = h2(i, 21) * (W + 20) - 10, spd = 0.006 + h2(i, 22) * 0.012, yy2 = (v * spd + h2(i, 23) * 190) % 190 - 5;
      if (v > 900 && v < WORD_HIT) yy2 = (900 * spd + h2(i, 23) * 190) % 190 - 5; // the breath: snow hangs
      px(sx + Math.sin(v / 700 + i) * 3, yy2, h2(i, 24) > 0.6 ? U.F : U.T0);
    }
    imgDDone(sc, v, t, WORD_HIT);
  }
  function imgDDone(sc, v, t, WORD_HIT) {
    // crest of curls (behind the chest) - drawn into the buffer before put
    function curls(front) {
      CURLS.forEach(function (cu, n) {
        if ((n === 2) === front) return;
        var grow = eo(sg(v, 0 + n * 40, 260 + n * 40)), hh = cu[1] * grow, ww = cu[2];
        for (var x = -ww / 2; x <= ww / 2; x++) {
          var q = x / (ww / 2), top = CH_BOT + 4 - hh * (1 - q * q), lean = (n < 2 ? -1 : n > 2 ? 1 : 0);
          for (var y = R(top); y <= CH_BOT + 6; y++) {
            var X = R(cu[0] + x + lean * (CH_BOT + 4 - y) * 0.25);
            var c = y < top + 1.5 ? U.F : (y < top + 4 ? U.T2 : ((X + y) % 7 < 2 ? U.T2 : U.T1));
            px(X, y, c);
          }
        }
      });
    }
    curls(false);
    sc.putImageData(imgD, 0, 0);
    // the chest rises into its throne
    var rise = v < 0 ? 1 : 1 - eback(sg(v, 40, 520)), bob = v > 3600 ? (Math.sin((v - 3600) / 520) > 0.3 ? -1 : 0) : 0;
    var flinch = (v > WORD_HIT && v < WORD_HIT + 120) ? 1 : 0;
    var cy = R(CH_BOT - B.ch + rise * 64) + bob + flinch;
    sc.save(); sc.beginPath(); sc.rect(0, 0, W, CH_BOT + 2); sc.clip();
    sc.drawImage(B.chest, R(CX - B.cw / 2), cy);
    sc.restore();
    // the gem's pulse
    var gp = (v - 700) % 1300; if (v > 700 && gp < 260) { var gs = gp < 130 ? 2 : 1; K.plus(sc, CX, cy + 40, gs + 1, C.F, C.F); }
    if (v > 700 && gp > 620 && gp < 760) K.plus(sc, CX, cy + 21, 2, C.F, C.F);
    // front curl over the chest's foot
    begin(sc); // (buffer already sent; draw the front curl straight onto the canvas with small rects)
    (function () { var cu = CURLS[2], grow = eo(sg(v, 80, 340)), hh = cu[1] * grow, ww = cu[2];
      for (var x = -ww / 2; x <= ww / 2; x++) { var q = x / (ww / 2), top = R(CH_BOT + 6 - hh * 0.55 * (1 - q * q));
        sc.fillStyle = C.F; sc.fillRect(R(cu[0] + x), top, 1, 1); sc.fillStyle = C.T2; sc.fillRect(R(cu[0] + x), top + 1, 1, 2); sc.fillStyle = C.T1; sc.fillRect(R(cu[0] + x), top + 3, 1, CH_BOT + 8 - top); } })();
    // arrival burst
    K.ring(sc, v, 330, CX, CH_BOT, 10, 90, 520, C.F, 2, 0.35, 22);
    K.burst(sc, v, 330, CX, CH_BOT - 10, 26, 7, { sp: 0.16, g: 0.0003, life: 700, cols: [C.F, C.T2, C.T1], s: 2, a0: -Math.PI, spread: Math.PI });
    // ---------- the word: a stone lintel of ice dropped onto the crests
    var wy = 22, dropK = sg(v, 1090, WORD_HIT);
    if (v >= 860) {
      var off = 0, sx = 1, sy = 1;
      if (v < 1030) off = R(-62 + 44 * eo(sg(v, 860, 1030)));           // lowers into view
      else if (v < 1090) off = -18 + ((Math.floor(v / 33) % 2) ? 1 : 0);  // hangs, trembling
      else if (v < WORD_HIT) off = R(-18 * (1 - ei(dropK)));             // the slam
      if (v >= WORD_HIT + 66 && v < WORD_HIT + 160) { sx = 1.12; sy = 0.78; }
      else if (v >= WORD_HIT + 160 && v < WORD_HIT + 260) { sx = 0.96; sy = 1.08; }
      var hit = v >= WORD_HIT && v < WORD_HIT + 66, st = hit ? B.foamSt : K.ST.cal;
      var x0 = 160 - B.wTot * sx / 2, pen = x0;
      var yb = wy + off + (sy !== 1 ? R(16 * (1 - sy)) : 0);
      for (var i = 0; i < B.word.length; i++) {
        var w = B.wAdv[i] * sx;
        if (v >= 1090 && v < WORD_HIT) { // speed streaks above each letter
          sc.fillStyle = C.T2; for (var s = 0; s < 3; s++) { var lx = R(pen + w * (0.2 + 0.3 * s)); sc.fillRect(lx, R(yb - 30 - h2(i, s) * 10), 1, R(10 + 14 * dropK)); }
        }
        K.text(sc, B.word[i], B.wF, st, pen, yb, 'l', sx, sy);
        pen += w + B.wSp * sx;
      }
      // word shine at the hold
      if (v > 5700 && v < 6300) { var shx = -40 + (v - 5700) * 0.7; var tc = B.tmp, tx = tc.getContext('2d'); tx.clearRect(0, 0, 320, 60); pen = x0;
        for (i = 0; i < B.word.length; i++) { var r = K.raster(B.word[i], B.wF, K.ST.cal, 1, 1); tx.drawImage(r.mask, R(pen - r.ax), R(wy - r.cy)); pen += B.wAdv[i] + B.wSp; }
        tx.globalCompositeOperation = 'source-in'; tx.fillStyle = C.F; tx.beginPath(); tx.moveTo(shx, 0); tx.lineTo(shx + 10, 0); tx.lineTo(shx - 20, 60); tx.lineTo(shx - 30, 60); tx.fill(); tx.globalCompositeOperation = 'source-over';
        sc.drawImage(tc, 0, 0); }
    }
    // the hit: dust bursts from the two crests + falling ice chunks
    [[52, 36], [268, 36]].forEach(function (p, n) {
      K.burst(sc, v, WORD_HIT, p[0], p[1], 22, 30 + n, { sp: 0.14, g: 0.00035, life: 800, cols: [C.F, C.T2, C.T1], s: 2 });
      for (var j = 0; j < 7; j++) { var age = v - WORD_HIT - j * 60; if (age < 0 || age > 1500) continue; var cx2 = p[0] + (h2(j, n) - 0.5) * 30, cy2 = p[1] + 4 + 0.00012 * age * age; if (cy2 > 160) continue; sc.fillStyle = C.T2; sc.fillRect(R(cx2), R(cy2), 2, 2); sc.fillStyle = C.F; sc.fillRect(R(cx2), R(cy2), 1, 1); }
    });
    // ---------- the luck counter returns, re-formed from sea spray as ice
    drawCounter(sc, v);
    // ---------- the rail and the crew (foreground)
    sc.fillStyle = C.K; sc.fillRect(0, 162, W, 18); sc.fillStyle = C.T0; sc.fillRect(0, 161, W, 1); sc.fillStyle = C.N1;
    for (var bx = 6; bx < W; bx += 14) sc.fillRect(bx, 166, 6, 14);
    sc.fillStyle = C.K; sc.fillRect(0, 165, W, 1);
    var cheer = v > 3500, crewPos = [[44, 180], [278, 180], [98, 180]];
    B.crew.forEach(function (cr, n) {
      var pose = 0;
      if (v > 330 && v < 1000) pose = 1;
      if (cheer) pose = (Math.floor((v - 3500 + n * 140) / 300) % 2) ? 2 : 1;
      if (v >= 3500 && v < 3640) pose = 1;
      var dip = (v > WORD_HIT && v < WORD_HIT + 200) ? 2 : (cheer && pose === 2 ? -1 : 0);
      var p = crewPos[n], im = cr.p[pose];
      sc.drawImage(im, R(p[0] - im.width / 2), p[1] - im.height + dip + (n === 2 ? 4 : 0));
    });
  }
  function drawCounter(sc, v) {
    var base = 2100, cx = 160, cy = 145, x0 = cx - B.cTot / 2;
    // droplets fly up from the sea behind the rail into each slot
    var pen = x0;
    for (var i = 0; i < B.cnt.length; i++) {
      var gx = pen + B.cAdv[i] / 2, lock = base + 420 + i * 70;
      for (var j = 0; j < 5; j++) {
        var t0 = base + i * 50 + j * 30, age = v - t0, fl = lock - t0;
        if (age < 0 || age > fl) continue;
        var k = age / fl, sx = 40 + h2(i, j) * 240, sy = 182;
        var X = sx + (gx - sx) * eo(k), Y = sy + (cy - sy) * k - Math.sin(k * Math.PI) * (26 + h2(j, i) * 20);
        var k0 = Math.max(0, k - 0.06), X0 = sx + (gx - sx) * eo(k0), Y0 = sy + (cy - sy) * k0 - Math.sin(k0 * Math.PI) * (26 + h2(j, i) * 20);
        K.line(sc, X0, Y0, X, Y, C.T0, 1); sc.fillStyle = j % 2 ? C.F : C.T2; sc.fillRect(R(X) - 1, R(Y) - 1, 3, 3); sc.fillStyle = C.F; sc.fillRect(R(X), R(Y), 1, 1);
      }
      pen += B.cAdv[i];
    }
    if (v < base + 420) return;
    var pop = v - (base + 420 + B.cnt.length * 70 + 260), sx2 = 1, sy2 = 1, lift = 0;
    if (pop >= 0 && pop < 90) { sx2 = 1.15; sy2 = 0.8; }
    else if (pop >= 90 && pop < 260) { sx2 = 0.92; sy2 = 1.12; lift = -R(6 * Math.sin((pop - 90) / 170 * Math.PI)); }
    else if (pop >= 260 && pop < 330) { sx2 = 1.06; sy2 = 0.92; }
    var shake = (pop >= 0 && pop < 300) ? ((Math.floor(pop / 33) % 2) ? 1 : -1) : 0;
    pen = cx - B.cTot * sx2 / 2;
    for (i = 0; i < B.cnt.length; i++) {
      var lk = v - (base + 420 + i * 70);
      if (lk >= 0) {
        var jump = lk < 140 ? -R(4 * Math.sin(lk / 140 * Math.PI)) : 0;
        K.text(sc, B.cnt[i], B.cF, lk < 50 ? B.foamSt : K.ST.cal, pen + shake, cy + lift + jump, 'l', sx2, sy2);
        if (lk < 160) K.burst(sc, v, base + 420 + i * 70, pen + B.cAdv[i] / 2, cy, 6, 50 + i, { sp: 0.08, g: 0.0002, life: 300, cols: [C.F, C.T2], s: 1 });
      }
      pen += B.cAdv[i] * sx2;
    }
    var lab = v - (base + 420 + B.cnt.length * 70);
    if (lab >= 0) { var ly = cy - 20 + lift + (lab < 120 ? R(-3 * Math.sin(lab / 120 * Math.PI)) : 0);
      K.text(sc, 'LUCK', 16, K.ST.cal, cx, ly, 'c'); K.drawClover(sc, cx - 24, ly, 11, 'teal'); K.drawClover(sc, cx + 24, ly, 11, 'teal'); }
    if (pop >= 0) { K.ring(sc, v, base + 420 + B.cnt.length * 70 + 260, cx, cy, 30, 110, 500, C.T1, 2, 0.4, 24); K.burst(sc, v, base + 420 + B.cnt.length * 70 + 260, cx, cy, 28, 77, { sp: 0.2, g: 0.0002, life: 650, cols: [C.F, C.T2, C.T1], s: 2 }); }
  }
  function drawImpactD(sc, v) { // the word's two-tone impact frames
    sc.fillStyle = v < 33 ? C.N1 : C.K; sc.fillRect(0, 0, W, H);
    sc.drawImage(v < 33 ? B.chT1 : B.chN, R(CX - B.cw / 2), CH_BOT - B.ch);
    var pen = 160 - B.wTot / 2; for (var i = 0; i < B.word.length; i++) { K.text(sc, B.word[i], B.wF, v < 33 ? B.foamSt : K.ST.cal, pen, 22, 'l'); pen += B.wAdv[i] + B.wSp; }
  }

  var P = {
    dur: DUR,
    draw: function (ctx, t, S) {
      if (!baked) return;
      ctx.fillStyle = C.K; ctx.fillRect(0, 0, S.W, S.H);
      if (t < T_W) { // lead-in: a04's last second before the landing (filmed frames), stretched to 1.0 s
        var f = Math.min(NLEAD - 1, Math.floor(t / T_W * NLEAD)); ctx.imageSmoothingEnabled = true; ctx.drawImage(lead[f], 0, 0, S.W, S.H); ctx.imageSmoothingEnabled = false; return;
      }
      var sc = S.shot(K4), ox = 0, oy = 0;
      if (t < T_D) {
        var u = t - T_W;
        if (u < 67) drawImpactW(sc, u); else drawWide(sc, u, t);
        if (u >= 67 && u < 400) { var a = R(10 * (1 - (u - 67) / 333)); ox = (Math.floor(u / 33) % 2 ? a : -a); oy = (Math.floor(u / 50) % 2 ? a : -a) >> 1; }
      } else {
        var v = t - T_D, HIT = 1180;
        if (v >= HIT && v < HIT + 66) drawImpactD(sc, v - HIT);
        else drawDeck(sc, v, t);
        if (v >= HIT + 100 && v < HIT + 600) { var b = R(14 * (1 - (v - HIT - 100) / 500)); ox = (Math.floor(v / 33) % 2 ? b : -b); oy = (Math.floor(v / 45) % 2 ? b : -b); }
        if (v >= 330 && v < 600) { var c2 = R(5 * (1 - (v - 330) / 270)); oy = (Math.floor(v / 33) % 2 ? c2 : -c2); }
        var cpop = v - (2100 + 420 + 8 * 70 + 260); if (cpop >= 0 && cpop < 200) { ox = (Math.floor(cpop / 33) % 2 ? 4 : -4); }
      }
      S.present(ctx, K4, ox, oy);
    }
  };
})();
