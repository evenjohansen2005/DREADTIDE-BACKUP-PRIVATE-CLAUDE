// bosses.js: the two deck bosses, drawn per frame from a pose (Fable, 2026-12-16). Art pixels; origin = feet centre; they face LEFT (the crew).
// OLD TOLL: a drowned salvage diver who wears a ship's bell as a helmet (story light + focal glow: the teal porthole).
// MOTHER LANTERN: an anglerfish bride, tall and thin (story light + focal glow: the ship's lantern on her lure).
(function () {
  'use strict';
  var H = PX.H, OL = PX.OL, W = 240, HH = 290, OX = 130, OY = 265;
  function X(x) { return OX + x; } function Y(y) { return OY + y; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ================================================================ OLD TOLL */
  var BZ = H('#D49A44'), BZ2 = H('#9A5E2A'), BZ3 = H('#5E3420'), BZH = H('#FFD98A'), VG = H('#58B09A'), VG2 = H('#2F7A6E'),
    SU = H('#58727C'), SU2 = H('#3A4E60'), SU3 = H('#7E9AA0'), LD = H('#8E98A8'), LD2 = H('#4E586C'), LDH = H('#D2DAE4'), WD = H('#7A4A2A'), WD2 = H('#4A2A1C'),
    GLS = H('#0B2A33'), TE = H('#19D3C5'), TE2 = H('#7CF5E4'), FOAM = H('#E8FFF9'), TN = H('#3D7F8C'), TN2 = H('#24506A'), TNB = H('#C9A0C0'), BRN = H('#E6DCC0'), WEED = H('#3F8F5A'), WEED2 = H('#2A6448');
  function bellHW(u) { if (u < 0.08) return lerp(8, 12, u / 0.08); if (u < 0.3) { var k = (u - 0.08) / 0.22; return lerp(12, 22, 1 - (1 - k) * (1 - k)); } if (u < 0.78) return lerp(22, 25, (u - 0.3) / 0.48); if (u < 0.94) { var k2 = (u - 0.78) / 0.16; return lerp(25, 31, k2 * k2); } return 31; }
  var CRACK = [[-11, 27], [-4, 20], [-7, 13], [2, 8], [0, 2]], CRACK2 = [[-11, 27], [-2, 33], [-6, 40], [3, 46], [1, 52]], CRACK3 = [[2, 8], [10, 12], [14, 20]];
  function tentacle(q, x0, y0, len, a0, curl, r0, t, ph) { var pts = [[x0, y0]], a = a0, x = x0, y = y0, n = 9; for (var i = 1; i <= n; i++) { a += curl + Math.sin(t / 260 + ph + i * 0.7) * 0.16; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; pts.push([x, y]); }
    q.curve(pts, r0, 1.2, TN); q.on(TN); for (i = 0; i < n; i++) { var k = r0 + (1.2 - r0) * i / n; q.ell(pts[i][0] + 1.5, pts[i][1] + k * 0.5, k * 0.7, k * 0.55, TN2); } for (i = 1; i < n - 1; i += 2) q.on(TN, TN2).rect(pts[i][0] - 1, pts[i][1] - 1, 2, 2, TNB); q.off(); }
  function drawToll(p) {
    var B = new PX(W, HH), t = p.t || 0, sq = Math.round(p.sq || 0), lean = p.lean || 0, cx = Math.round(-3 + lean * 0.8 + (p.hx || 0)), top = Math.round(-122 + sq + (p.hy || 0)), st2 = p.eye > 0 || p.tent > 0;
    var bob = Math.round(p.bob || 0), by = sq + bob;
    // back arm
    B.part(function (q) { q.limb(X(15 + lean * 0.5), Y(-68 + by), X(27 + lean * 0.3), Y(-44 + by), 7, 6, SU2); q.ell(X(28 + lean * 0.3), Y(-37 + by), 6, 6, BZ3); });
    // legs and lead boots (back, then front)
    [[11, 0], [-12, 1]].forEach(function (L) { var lx = L[0], fr = L[1]; B.part(function (q) { q.limb(X(lx * 0.7 + lean * 0.3), Y(-40 + by), X(lx), Y(-11), 9, 8, fr ? SU : SU2); if (fr) { q.on(SU).rect(X(lx + 2), Y(-46), 8, 40, SU2); q.on(SU).rect(X(lx - 7), Y(-30), 2, 14, SU3); q.off(); }
      q.rect(X(lx - 9), Y(-22), 18, 3, BZ2); });
      B.part(function (q) { q.rect(X(lx - 9), Y(-10), 19, 10, LD2); q.ell(X(lx - 9), Y(-5), 7, 5.5, LD2); q.rect(X(lx - 15), Y(-2), 25, 2, H('#2A3040')); if (fr) { q.on(LD2).rect(X(lx - 13), Y(-8), 16, 2, LD); q.on(LD2, LD).rect(X(lx - 12), Y(-9), 4, 1, LDH); q.off(); q.rect(X(lx + 2), Y(-9), 3, 3, BZ); } }); });
    // torso
    B.part(function (q) { var tx = lean * 0.4; q.ell(X(tx), Y(-57 + by), 27, 24, SU); q.on(SU).ell(X(tx + 12), Y(-54 + by), 19, 23, SU2); q.on(SU).ell(X(tx - 15), Y(-62 + by), 4, 11, SU3);
      q.on(SU, SU2, SU3).rect(X(tx - 30), Y(-43 + by), 60, 6, WD2); q.on(WD2).rect(X(tx - 30), Y(-43 + by), 60, 1, WD); q.off();
      [-17, -5, 7].forEach(function (wx) { q.rect(X(tx + wx), Y(-46 + by), 9, 12, LD); q.on(LD).rect(X(tx + wx + 5), Y(-46 + by), 4, 12, LD2); q.on(LD).rect(X(tx + wx + 1), Y(-45 + by), 2, 4, LDH); q.off(); });
      q.on(SU, SU2).line(X(tx - 20), Y(-36 + by), X(tx + 16), Y(-34 + by), 1.2, SU2); q.off(); });
    // tentacles from under the bell (stage 2)
    if (p.tent > 0) B.part(function (q) { var k = p.tent; tentacle(q, X(cx + 24), Y(top + 50), 70 * k, 0.75, -0.26, 5.5, t, 0); tentacle(q, X(cx + 16), Y(top + 52), 52 * k, 1.35, -0.2, 4.5, t, 2); tentacle(q, X(cx - 24), Y(top + 51), 50 * k, 2.2, 0.3, 4.5, t, 4); });
    // brass collar plate
    B.part(function (q) { var tx = lean * 0.6; q.ell(X(tx - 1), Y(-74 + by), 29, 9, BZ2); q.on(BZ2).ell(X(tx - 5), Y(-76 + by), 22, 5, BZ); q.on(BZ2, BZ).rect(X(tx - 22), Y(-70 + by), 3, 3, BZH); q.on(BZ2, BZ).rect(X(tx - 8), Y(-68 + by), 3, 3, BZH); q.on(BZ2, BZ).rect(X(tx + 8), Y(-69 + by), 3, 3, BZ3); q.off(); });
    // the bell
    var px = cx - 11, py = top + 27;
    B.part(function (q) { var hgt = 54, y, x;
      q.ring(X(cx), Y(top - 5), 6, 2.4, BZ2); q.rect(X(cx - 4), Y(top - 1), 8, 3, BZ2);
      for (y = 0; y < hgt; y++) { var u = y / (hgt - 1), hw = Math.round(bellHW(u)); for (x = -hw; x < hw; x++) { var r = x / hw, c = BZ; if (r > 0.68) c = BZ3; else if (r > 0.28) c = BZ2; if (r > -0.62 && r < -0.46 && u > 0.14 && u < 0.72) c = BZH; if (u > 0.94) c = r > 0.3 ? BZ3 : BZ2; if (u > 0.9 && u <= 0.94) c = r > 0.3 ? BZ2 : BZH; if ((y === 19 || y === 22) && c !== BZH) c = c === BZ ? BZ2 : BZ3; q.set(X(cx + x), Y(top + y), c); } }
      // verdigris, drips, barnacles
      q.on(BZ, BZ2, BZ3); q.ell(X(cx + 14), Y(top + 14), 7, 5, VG); q.ell(X(cx + 19), Y(top + 36), 6, 8, VG2); q.ell(X(cx - 2), Y(top + 45), 8, 3, VG); q.rect(X(cx + 12), Y(top + 18), 2, 7, VG); q.rect(X(cx + 17), Y(top + 17), 2, 4, VG); q.rect(X(cx - 4), Y(top + 47), 2, 4, VG2); q.off();
      [[9, 5], [15, 8], [5, 9], [22, 46], [-18, 44]].forEach(function (b) { q.rect(X(cx + b[0]), Y(top + b[1]), 3, 3, BRN); q.set(X(cx + b[0] + 1), Y(top + b[1] + 1), BZ3); });
      for (x = -26; x <= 26; x += 6) q.set(X(cx + x), Y(top + 52), BZH);
      // porthole
      q.ell(X(px), Y(py), 11, 11, BZH); q.ell(X(px + 0.6), Y(py + 0.6), 9.4, 9.4, BZ3);
      if (p.eye > 0) { q.ell(X(px), Y(py), 8, 8, FOAM); q.ell(X(px + (p.lookx || 0)), Y(py + (p.looky || 0)), 5.4, 5.4, TE); if (p.round) q.ell(X(px + (p.lookx || 0)), Y(py + (p.looky || 0)), 2.6, 2.6, OL); else q.rect(X(px + (p.lookx || 0) - 1), Y(py + (p.looky || 0) - 5), 2, 10, OL);
        q.set(X(px + (p.lookx || 0) - 3), Y(py + (p.looky || 0) - 3), FOAM); var lid = Math.round((1 - p.eye) * 9); if (lid > 0) { q.on(FOAM, TE, OL); q.rect(X(px - 9), Y(py - 9), 18, lid, TN2); q.rect(X(px - 9), Y(py + 9 - lid), 18, lid, TN2); q.off(); } }
      else { var g = p.glow == null ? 1 : p.glow; q.ell(X(px), Y(py), 8, 8, g > 0.15 ? TE : GLS); if (g > 0.5) q.ell(X(px), Y(py), 5.2, 5.2, TE2); if (g > 0.8) q.ell(X(px - 0.5), Y(py - 0.5), 2.6, 2.6, FOAM); q.on(TE, TE2, GLS, FOAM).rect(X(px - 8), Y(py - 1), 16, 2, BZ3); q.on(TE, TE2, GLS, FOAM).rect(X(px - 1), Y(py - 8), 2, 16, BZ3); q.off(); }
      [[-9, -9], [9, -9], [-9, 9], [9, 9]].forEach(function (b) { q.rect(X(px + b[0] * 0.9 - 1), Y(py + b[1] * 0.9 - 1), 2, 2, BZ2); });
      // the crack (stage change)
      if (p.crack > 0) { [CRACK, CRACK2, CRACK3].forEach(function (cr, ci) { var k = Math.max(0, Math.min(1, p.crack * 1.3 - ci * 0.15)), n = (cr.length - 1) * k; for (var i = 0; i < n; i++) { var f = Math.min(1, n - i), a = cr[i], b = cr[i + 1]; q.line(X(cx + a[0]), Y(top + a[1]), X(cx + lerp(a[0], b[0], f)), Y(top + lerp(a[1], b[1], f)), 3.4, OL); }
        if (p.crack > 0.6) for (i = 0; i < n; i++) { f = Math.min(1, n - i); a = cr[i]; b = cr[i + 1]; q.line(X(cx + a[0]), Y(top + a[1]), X(cx + lerp(a[0], b[0], f)), Y(top + lerp(a[1], b[1], f)), 1.2, p.crackHot ? FOAM : TE); } }); }
      if (p.flash) q.tint(p.flashCol || FOAM, p.flash);
    });
    // seaweed on the lip and shoulder
    B.part(function (q) { [[24, 52, 13, 0], [-27, 52, 9, 1.4], [14, 53, 8, 2.6]].forEach(function (s) { var sw = Math.round(Math.sin(t / 380 + s[3]) * 1.6); q.curve([[X(cx + s[0]), Y(top + s[1])], [X(cx + s[0] + sw), Y(top + s[1] + s[2] * 0.5)], [X(cx + s[0] + sw * 2), Y(top + s[1] + s[2])]], 1.6, 1, WEED); }); });
    // front arm and the hammer
    var hm = p.ham || { x: -30, y: -52, a: -100 }, ar = hm.a * Math.PI / 180, dx = Math.cos(ar), dy = Math.sin(ar), hx = hm.x, hy = hm.y + by, hdx = hx + dx * 52, hdy = hy + dy * 52;
    B.part(function (q) { q.line(X(hx - dx * 15), Y(hy - dy * 15), X(hdx), Y(hdy), 4, WD); q.on(WD).line(X(hx - dx * 15 + 1), Y(hy - dy * 15 + 1), X(hdx + 1), Y(hdy + 1), 1.5, WD2); q.off(); q.rect(X(hx - dx * 15) - 2, Y(hy - dy * 15) - 2, 5, 5, BZ2); });
    B.part(function (q) { q.ell(X(hdx), Y(hdy), 10.5, 10.5, LD); q.on(LD).ell(X(hdx + 3), Y(hdy + 3), 8.5, 8.5, LD2); q.on(LD, LD2).ell(X(hdx - 4), Y(hdy - 4), 2.6, 2.6, LDH); q.off(); q.limb(X(hdx - dx * 9), Y(hdy - dy * 9), X(hdx - dx * 14), Y(hdy - dy * 14), 4.5, 3.5, BZ); if (p.flash) q.tint(FOAM, p.flash * 0.6); });
    B.part(function (q) { var sx = -17 + lean * 0.5, sy = -68 + by, ex = (sx + hx) / 2 + 2, ey = (sy + hy) / 2 + 9; q.limb(X(sx), Y(sy), X(ex), Y(ey), 7.5, 6.5, SU); q.limb(X(ex), Y(ey), X(hx), Y(hy), 6.5, 5.5, SU); q.on(SU).limb(X(sx + 3), Y(sy + 3), X(ex + 3), Y(ey + 3), 5, 4, SU2); q.on(SU).ell(X(sx - 3), Y(sy - 2), 2.5, 3.5, SU3); q.off(); q.ell(X(sx), Y(sy - 1), 9, 8, BZ2); q.on(BZ2).ell(X(sx - 2), Y(sy - 3), 6, 4.5, BZ); q.off(); });
    B.part(function (q) { q.ell(X(hx), Y(hy), 7, 6.5, BZ2); q.on(BZ2).ell(X(hx - 1.5), Y(hy - 2), 4.5, 3, BZ); q.off(); q.rect(X(hx - 4), Y(hy + 3), 2, 1, BZ3); q.rect(X(hx), Y(hy + 4), 2, 1, BZ3); });
    var gl = p.eye > 0 ? p.eye : (p.glow == null ? 1 : p.glow);
    if (gl > 0.2) B.rim(X(px - 10), Y(py + 4), 46, p.crackHot ? FOAM : TE2, [TE, TE2, FOAM, GLS]);
    return { px: B, ox: OX, oy: OY, glow: { x: px, y: py }, ring: { x: cx, y: top - 8 }, head: { x: hdx, y: hdy }, bell: { x: cx - 20, y: top + 28 } };
  }

  /* ================================================================ MOTHER LANTERN */
  var D1 = H('#E6EFE4'), D2 = H('#AFC8C4'), D3 = H('#7493A2'), D4 = H('#4A6480'), V1 = H('#F6F8EE'), V2 = H('#C9DAD4'), K1 = H('#557C88'), K2 = H('#33526A'), K3 = H('#1E3048'),
    MO = H('#6A1238'), MO2 = H('#2C0A22'), TEETH = H('#FFF6D6'), BR = H('#B8802E'), BR2 = H('#6B4226'), AM = H('#FFA62E'), AM2 = H('#FFE08A'), AMW = H('#FFFBE0'), CR = H('#FF3E5A'), CR2 = H('#FF9AA6'), DEAD = H('#3A3048');
  var EYES = [[0.78, -0.1], [0.62, 0.35], [0.5, -0.3], [0.4, 0.15], [0.3, 0.6], [0.26, -0.5], [0.16, 0.1], [0.12, -0.75], [0.66, -0.55]];
  function drawLantern(p) {
    var B = new PX(W, HH), t = p.t || 0, rise = p.rise || 0, lean = p.lean || 0, jaw = p.jaw || 0, spread = p.spread || 0, Hh = Math.round(100 + rise), red = p.col === 'c';
    var EP = [], GL = red ? CR : AM, GL2 = red ? CR2 : AM2, lit = p.lit == null ? 1 : p.lit;
    function cxu(u) { return -(7 + 20 * lean) * u * u + Math.sin(t / 420 + u * 3.2) * 2.2 * (1 - u); }
    function hwu(u) { return 8.5 + (15 + 9 * spread) * Math.pow(1 - u, 1.25) + (u > 0.55 && u < 0.8 ? -1.5 : 0); }
    var S = { x: cxu(1), y: -Hh }, hd = { x: S.x - 14 - 7 * lean + (p.hx || 0), y: S.y - 13 + 5 * lean + (p.hy || 0) };
    function arm(q, back) { var up = p.arm || 0, sx = S.x - (back ? -3 : 4), sy = S.y + 7, hxx = lerp(sx - 22, sx - 30, up) + (back ? 8 : 0) - 8 * lean, hyy = lerp(sy + 34, sy - 22, up) + (back ? -4 : 0), ex = (sx + hxx) / 2 + lerp(7, -3, up), ey = (sy + hyy) / 2 + lerp(2, 9, up), c = back ? K2 : K1;
      q.limb(X(sx), Y(sy), X(ex), Y(ey), 3, 2.4, c); q.limb(X(ex), Y(ey), X(hxx), Y(hyy), 2.4, 2, c); var a0 = Math.atan2(hyy - ey, hxx - ex); [-0.55, 0, 0.55].forEach(function (da) { q.limb(X(hxx), Y(hyy), X(hxx + Math.cos(a0 + da) * 9), Y(hyy + Math.sin(a0 + da) * 9), 1.6, 0.9, c); }); }
    B.part(function (q) { arm(q, true); });
    // the veil (behind the dress, down her back); stage 2 blows it off
    if (p.veil !== 0) B.part(function (q) { var fl = Math.sin(t / 330) * 3, pts = [[hd.x - 12, hd.y - 12], [hd.x + 4, hd.y - 17], [hd.x + 19, hd.y - 8], [S.x + 24, S.y + 18], [cxu(0.5) + hwu(0.5) + 15 + fl, -Hh * 0.5], [cxu(0.3) + hwu(0.3) + 12 + fl * 1.6, -Hh * 0.28], [cxu(0.4) + hwu(0.4) + 4, -Hh * 0.36], [cxu(0.5) + hwu(0.5) + 6 + fl, -Hh * 0.44], [S.x + 4, S.y + 6]].map(function (a) { return [X(a[0]), Y(a[1])]; });
      q.poly(pts, V1); q.on(V1).poly([[X(hd.x + 14), Y(hd.y - 6)], [X(S.x + 24), Y(S.y + 18)], [X(cxu(0.5) + hwu(0.5) + 15 + fl), Y(-Hh * 0.5)], [X(cxu(0.5) + hwu(0.5) + 9 + fl), Y(-Hh * 0.5)], [X(S.x + 17), Y(S.y + 16)]], V2); q.off(); });
    if (spread > 0) B.part(function (q) { for (var i = 0; i < 6; i++) { var u = 0.92 - i * 0.11, bx = cxu(u) + hwu(u) - 2, by2 = -Hh * u, L = (13 - i) * spread; q.poly([[X(bx), Y(by2 - 5)], [X(bx + L + 4), Y(by2 - 9 - L * 0.5)], [X(bx), Y(by2 + 6)]], K1); q.on(K1).poly([[X(bx), Y(by2 + 1)], [X(bx + L + 4), Y(by2 - 9 - L * 0.5)], [X(bx), Y(by2 + 6)]], K2); q.off(); } });
    // the dress
    B.part(function (q) { for (var y = -Hh; y <= 8; y++) { var u = Math.max(0, -y / Hh), c0 = Math.round(cxu(u)), hw = Math.round(hwu(u)); for (var x = -hw; x <= hw; x++) { var r = x / hw; if (y > 0) { var tat = Math.floor(rnd(Math.floor((x + 40) / 3)) * 9); if (y > tat) continue; }
          var c = r < -0.45 ? D1 : r < 0.3 ? D2 : D3; if (u < 0.2) c = c === D1 ? D2 : c === D2 ? D3 : D4; else if (u < 0.24 && ((x + y) & 1)) c = c === D1 ? D2 : c === D2 ? D3 : D4;
          if (Math.abs(r + 0.12) < 0.035 || Math.abs(r - 0.55) < 0.03) c = c === D1 ? D2 : c === D2 ? D3 : D4; q.set(X(c0 + x), Y(y), c); } }
      // sash + a strand of weed
      var uw = 0.72, yw = Math.round(-Hh * uw); q.on(D1, D2, D3).rect(X(cxu(uw) - 14), Y(yw), 28, 3, D4); q.off();
      q.curve([[X(cxu(0.7) + 5), Y(-Hh * 0.7)], [X(cxu(0.55) + 8), Y(-Hh * 0.55)], [X(cxu(0.4) + 6), Y(-Hh * 0.42)]], 1.4, 1, WEED);
      // eyes on the dress (stage 2)
      if (p.eyes) EYES.forEach(function (e, i) { var o = p.eyes[i] || 0; if (o <= 0) return; var ex = X(cxu(e[0]) + e[1] * hwu(e[0]) * 0.8), ey = Y(-Hh * e[0]); EP.push({ x: ex - OX, y: ey - OY, o: o }); if (o < 0.5) { q.rect(ex - 3, ey, 6, 1, MO2); return; } q.ell(ex, ey, 3.6, 2.6, MO2); q.ell(ex, ey, 2.8, 1.8, CR); if (p.round) q.rect(ex - 1, ey - 1, 2, 2, AMW); else q.rect(ex + (p.lookx || 0) - 0.5, ey - 1.5, 1, 3, MO2); }); });
    // head: an anglerfish
    B.part(function (q) { var a = jaw * 0.8, hgx = hd.x + 6, hgy = hd.y + 4, ca = Math.cos(a), sa = Math.sin(a);
      function J(lx, ly) { return [X(hgx - lx * ca + ly * sa), Y(hgy + lx * sa + ly * ca)]; }   // lower jaw space: lx forward (left), ly down
      // mouth inside
      q.poly([[X(hgx), Y(hgy)], [X(hd.x - 26), Y(hd.y + 1)], J(30, 1)], MO); q.on(MO).poly([[X(hgx), Y(hgy)], [X(hd.x - 10), Y(hd.y + 3)], J(13, 1)], MO2); q.off();
      // lower jaw
      q.poly([J(-5, 0), J(31, 0), J(34, -6), J(29, 7), J(10, 12), J(-6, 9)], K1); q.on(K1).poly([J(-5, 5), J(29, 7), J(10, 12), J(-6, 9)], K2); q.off();
      for (var i = 0; i < 5; i++) { var lx = 6 + i * 5.4, ln = 9 + (i % 2) * 4; q.poly([J(lx - 1.6, 1), J(lx + 1.6, 1), J(lx + 0.4, -ln)], TEETH); }
      // skull
      q.ell(X(hd.x), Y(hd.y - 4), 21, 14.5, K1); q.poly([[X(hd.x - 28), Y(hd.y + 1)], [X(hd.x - 12), Y(hd.y - 14)], [X(hd.x + 6), Y(hd.y + 4)]], K1);
      q.on(K1).ell(X(hd.x + 7), Y(hd.y + 2), 13, 8, K2); q.on(K1).ell(X(hd.x - 8), Y(hd.y - 10), 7, 2.5, H('#7CA2A8')); q.off();
      for (i = 0; i < 5; i++) { var tx = hd.x - 25 + i * 5.6, ty = hd.y + 1 + i * 0.55, l2 = 8 + ((i + 1) % 2) * 4; q.poly([[X(tx - 1.6), Y(ty)], [X(tx + 1.8), Y(ty)], [X(tx + 0.6), Y(ty + l2)]], TEETH); }
      q.rect(X(hd.x - 15), Y(hd.y - 10), 4, 4, K3); q.rect(X(hd.x - 14), Y(hd.y - 9), 2, 2, p.round ? AMW : H('#CFE6E0'));
      [[2, -13], [8, -11], [-3, -14]].forEach(function (b) { q.rect(X(hd.x + b[0]), Y(hd.y + b[1]), 2, 2, K2); }); });
    // the hood of the veil over the skull
    if (p.veil !== 0) B.part(function (q) { q.poly([[X(hd.x - 10), Y(hd.y - 18)], [X(hd.x + 6), Y(hd.y - 22)], [X(hd.x + 23), Y(hd.y - 11)], [X(hd.x + 24), Y(hd.y + 7)], [X(hd.x + 12), Y(hd.y + 2)], [X(hd.x + 4), Y(hd.y - 11)]], V1); q.on(V1).poly([[X(hd.x + 13), Y(hd.y - 16)], [X(hd.x + 23), Y(hd.y - 11)], [X(hd.x + 24), Y(hd.y + 7)], [X(hd.x + 16), Y(hd.y + 3)]], V2); q.off(); });
    // the lure: stalk + the ship's lantern
    var lu = p.lure || { x: -50, y: -96 }, lx0 = hd.x - 10, ly0 = hd.y - 17, mxx = (lx0 + lu.x) / 2 - 4, myy = Math.min(ly0, lu.y) - 22 - (p.arc || 0), pts = [];
    for (var i = 0; i <= 10; i++) { var k = i / 10, a1 = (1 - k) * (1 - k), b1 = 2 * k * (1 - k), c1 = k * k; pts.push([X(a1 * lx0 + b1 * mxx + c1 * lu.x), Y(a1 * ly0 + b1 * myy + c1 * lu.y)]); }
    B.part(function (q) { q.curve(pts, 2.2, 1.3, K2); });
    var lnx = Math.round(lu.x), lny = Math.round(lu.y) + 3;
    B.part(function (q) { q.rect(X(lnx - 1), Y(lny - 3), 2, 4, BR2); q.rect(X(lnx - 5), Y(lny), 10, 3, BR); q.rect(X(lnx - 3), Y(lny - 1), 6, 1, BR); q.rect(X(lnx - 5), Y(lny + 13), 10, 3, BR); q.on(BR).rect(X(lnx + 1), Y(lny), 4, 3, BR2); q.on(BR).rect(X(lnx + 1), Y(lny + 13), 4, 3, BR2); q.off();
      q.rect(X(lnx - 4), Y(lny + 3), 8, 10, lit > 0.15 ? GL : DEAD); if (lit > 0.5) q.rect(X(lnx - 3), Y(lny + 5), 6, 7, GL2); if (lit > 0.8) q.rect(X(lnx - 2), Y(lny + 7), 4, 4, AMW); q.rect(X(lnx - 5), Y(lny + 3), 1, 10, BR2); q.rect(X(lnx + 4), Y(lny + 3), 1, 10, BR2); });
    B.part(function (q) { arm(q, false); });
    if (lit > 0.2) B.rim(X(lnx), Y(lny + 8), 84, GL2, [GL, GL2, AMW, TEETH, CR, MO2]);
    return { px: B, ox: OX, oy: OY, glow: { x: lnx, y: lny + 8 }, head: { x: hd.x - 8, y: hd.y + 6 }, top: -Hh - 26, eyes: EP };
  }
  window.BOSSES = { toll: drawToll, lantern: drawLantern };
})();
