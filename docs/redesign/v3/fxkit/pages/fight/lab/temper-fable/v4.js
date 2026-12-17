/* V4 THE HATCH (the egg games' hatch, done with the grade letter itself).
   A giant letter stands on the deck, made of the grade's own material: F driftwood, E driftwood, D iron, C iron, B steel, A silver.
   The weapon strikes it THREE times, always three. Strike one cracks it, strike two cracks it more, strike three decides:
   the shell BURSTS and a bigger, better letter was inside it, or the shell HOLDS and the cracks run full of gold (the letter is set for good).
   S = the silver A bursts, a white-hot S stands there, and the cracks do not stop at the letter: they run across the screen and it breaks.
   HONEST: the first two strikes always crack, the third always has the same held breath; nothing differs before it lands. */
(function () {
  'use strict';
  window.TEMPER.names[4] = 'HATCH';
  var GL = { F: '11111100001000011110100001000010000', E: '11111100001000011110100001000011111', D: '11110100011000110001100011000111110', C: '01111100001000010000100001000001111', B: '11110100011000111110100011000111110', A: '01110100011000111111100011000110001', S: '01111100001000001110000010000111110' };
  window.TEMPER.variants[4] = function (C, U) {
    var R = U.R, wp = C.wp, G = C.grade, RR = C.RR, P = 4, isS = G === 6, LX = 196, LY = 88, WX = 62, WY = 134, lets = [], steps = [{ t: 1150, g: 0 }], t = 1150, k, i;
    for (k = 0; k <= Math.min(G, 5); k++) { var iv = 400 + 50 * k, L = { k: k, tb: t, h: [t + 520, t + 520 + iv, t + 520 + iv * 2 + 240 + 70 * k], ok: k < G }; t = L.h[2]; if (L.ok) steps.push({ t: t, g: k + 1 }); lets.push(L); }
    if (isS) lets.push({ k: 6, tb: t, h: [1e12, 1e12, 1e12], ok: false });
    var tRes = t, tEnd = tRes + 750, tCrack = tRes + 900, tBreak = tRes + 1500, dur = isS ? tBreak + (C.rar >= 6 ? 6600 : 5600) : tEnd + U.END_HOLD + 900;
    function cell(k2) { return 9 + k2; }
    function on(ch, x, y) { return x >= 0 && x < 5 && y >= 0 && y < 7 && GL[ch][y * 5 + x] === '1'; }
    /* three crack walks per letter, in glyph units (0..5, 0..7) */
    var CR = []; for (k = 0; k < 7; k++) { var set = []; for (i = 0; i < 3; i++) { var pts = [], x = 0.5 + U.hh(k * 7 + i, 51) * 4, y = i === 0 ? 0 : i === 1 ? 7 : 3.5, a = i === 0 ? 1.5 : i === 1 ? -1.6 : 0.2, n; for (n = 0; n < 44; n++) { pts.push([x, y]); a += (U.hh(n + i * 50 + k * 300, 52) - 0.5) * 1.5; x += Math.cos(a) * 0.17; y += Math.sin(a) * 0.17; if (x < 0 || x > 5) a = Math.PI - a; } set.push(pts); } CR.push(set); }
    function letter(g, k2, cx, cy, c, st) { var ch = U.GR[k2], m = U.MAT[k2], x0 = R(cx - c * 2.5), y0 = R(cy - c * 3.5), gx, gy, e = Math.max(1, R(c / 5)); g.fillStyle = U.INK; for (gy = 0; gy < 7; gy++) for (gx = 0; gx < 5; gx++) if (on(ch, gx, gy)) g.fillRect(x0 + gx * c - 2, y0 + gy * c - 2, c + 4, c + 4);
      for (gy = 0; gy < 7; gy++) for (gx = 0; gx < 5; gx++) { if (!on(ch, gx, gy)) continue; var px = x0 + gx * c, py = y0 + gy * c; g.fillStyle = st.flash ? '#FFFFFF' : m[1]; g.fillRect(px, py, c, c); if (st.flash) continue;
        if (!on(ch, gx, gy + 1)) { g.fillStyle = m[0]; g.fillRect(px, py + c - e, c, e); } if (!on(ch, gx + 1, gy)) { g.fillStyle = m[0]; g.fillRect(px + c - e, py, e, c); } if (!on(ch, gx, gy - 1)) { g.fillStyle = m[3]; g.fillRect(px, py, c, e); } if (!on(ch, gx - 1, gy)) { g.fillStyle = m[2]; g.fillRect(px, py, e, c); }
        if (k2 < 2) { g.fillStyle = m[0]; g.fillRect(px + 1 + R(U.hh(gx + gy * 5, 61) * 3), py + 3 + R(U.hh(gx + gy * 5, 62) * (c - 6)), c - 4, 1); g.fillStyle = m[2]; g.fillRect(px + 2, py + 2 + R(U.hh(gx + gy * 5, 63) * (c - 5)), c - 5, 1); }
        else if (k2 < 5) { g.fillStyle = m[0]; g.fillRect(px + (c >> 1), py + (c >> 1), 2, 2); g.fillStyle = m[3]; g.fillRect(px + (c >> 1) - 1, py + (c >> 1) - 1, 1, 1); if (k2 === 4) { g.fillStyle = m[2]; g.fillRect(px + e + 1, py + e + 1, c - e * 2 - 2, 1); } }
        else { var sv = (gx + gy + Math.floor((st.t || 0) / 110)) % 9; if (sv === 0) { g.fillStyle = '#FFFFFF'; g.fillRect(px + e, py + e, c - e * 2, c - e * 2); } else if (sv === 1 || sv === 8) { g.fillStyle = m[2]; g.fillRect(px + e, py + e, c - e * 2, c - e * 2); } else if (k2 === 6) { g.fillStyle = m[2]; g.fillRect(px + e, py + e, c - e * 2, c - e * 2); } } }
      /* cracks: only where the letter is */ if (st.cr && !st.flash) { var nset = st.cr === 1 ? 1 : 3, s, q, frac = st.crU === undefined ? 1 : st.crU; for (s = 0; s < nset; s++) { var pts = CR[k2][s], lim = R(pts.length * (s === 0 && st.cr > 1 ? 1 : frac)); for (q = 0; q < lim; q++) { var gx2 = pts[q][0], gy2 = pts[q][1]; if (!on(ch, Math.floor(gx2), Math.floor(gy2))) continue; var cxp = R(x0 + gx2 * c), cyp = R(y0 + gy2 * c);
            if (st.gold) { g.fillStyle = '#8A5A0C'; g.fillRect(cxp - 1, cyp - 1, 4, 4); g.fillStyle = (q + Math.floor((st.t || 0) / 90)) % 7 === 0 ? '#FFFFFF' : '#FFD23C'; g.fillRect(cxp, cyp, 2, 2); } else { g.fillStyle = st.cr > 1 ? RR.hi : U.INK; if (st.cr > 1) g.fillRect(cxp - 1, cyp - 1, 4, 4); g.fillStyle = U.INK; g.fillRect(cxp, cyp, 2, 2); } } } } }
    function shards(g, k2, tt, t0) { var dt = tt - t0; if (dt < 0 || dt > 900) return; var ch = U.GR[k2], m = U.MAT[k2], c = cell(k2), s = dt / 1000, gx, gy; for (gy = 0; gy < 7; gy++) for (gx = 0; gx < 5; gx++) { if (!on(ch, gx, gy)) continue; var id = gx + gy * 5, a = Math.atan2(gy - 3, gx - 2) + (U.hh(id, 71) - 0.5) * 0.9, sp = 150 + U.hh(id, 72) * 230, x = LX + (gx - 2) * c + Math.cos(a) * sp * s, y = LY + (gy - 3) * c + Math.sin(a) * sp * s + 420 * s * s, sz = Math.max(2, R(c * (1 - s * 0.9)));
        g.fillStyle = U.INK; g.fillRect(R(x) - (sz >> 1) - 1, R(y) - (sz >> 1) - 1, sz + 2, sz + 2); g.fillStyle = id % 3 ? m[1] : m[2]; g.fillRect(R(x) - (sz >> 1), R(y) - (sz >> 1), sz, sz); } }
    function scene(tt, F) { var cur = lets[0], gn = U.gradeNow(steps, tt), gi = gn[0], gts = gn[1], sh = [0, 0], j; lets.forEach(function (L) { if (tt >= L.tb) cur = L; L.h.forEach(function (h, n) { sh = U.addv(sh, U.shake(tt, h, n === 2 ? (L.ok ? 4 + L.k : 3) : 1.5 + n + L.k * 0.3, n === 2 ? 380 : 180)); }); });
      var k2 = cur.k, nh = 0; cur.h.forEach(function (h) { if (tt >= h) nh++; }); var held = !cur.ok && nh === 3 && !isS, lastHit = nh ? cur.h[nh - 1] : -1e9, sinceHit = tt - lastHit, next = nh < 3 ? cur.h[nh] : 1e12, charge = nh < 3 ? U.seg(tt, Math.max(cur.tb + 200, next - (nh === 2 ? 600 + 70 * k2 : 380)), nh === 2 ? 560 + 70 * k2 : 340) : 0;
      F.layer(P, function (g, bw, bh) { U.deck(g, bw, bh, 170, 132); U.dim(g, bw, bh, U.INK, 0.62);
        var rc = k2 >= 5 ? '#C4CADA' : RR.f[2]; g.globalAlpha = 0.16 + k2 * 0.035; U.rays(g, LX, LY, 8 + k2 * 2, Math.floor(tt / 80) * 0.016, 360, k2 === 6 ? '#FFF8DC' : RR.f[3], 0.42); g.globalAlpha = 0.3; U.disc(g, LX, LY, 50 + k2 * 5, RR.f[2]); g.globalAlpha = 0.35; U.disc(g, LX, LY, 36 + k2 * 4, k2 === 6 ? '#FFE9A0' : RR.f[3]); g.globalAlpha = 1;
        /* the weapon strikes: a lunge and a bolt */ var lunge = sinceHit < 200 ? R(8 * (1 - sinceHit / 200)) : -R(charge * 5), wa = 0.32 + (sinceHit < 200 ? 0.2 * (1 - sinceHit / 200) : -charge * 0.2), wy = WY + R(Math.sin(tt / 380) * 2);
        if (charge > 0.2) U.wAura(g, wp, charge > 0.8 ? '#FFFFFF' : RR.c, WX + lunge, wy, wa, 2, 2); U.wDraw(g, wp, wp.norm, WX + lunge, wy, wa, 2);
        if (charge > 0 && nh < 3) U.stream(g, tt, next - 500, next, 60 + k2 * 12, function (tb, n) { var a2 = U.hh(n, 7) * 6.28, r2 = 40 * (1 - (tt - tb) / 320); return [WX + 26 + Math.cos(a2) * r2, wy - 60 + Math.sin(a2) * r2]; }, { sp: 0, life: 320, cols: [RR.hi, RR.c, '#FFFFFF'], seed: 44, s: 2 });
        if (sinceHit >= 0 && sinceHit < 110) { var bx = WX + 40, by = wy - 86, ex = LX - cell(k2) * 2.5, n2; g.fillStyle = '#FFFFFF'; for (n2 = 0; n2 <= 12; n2++) { var u = n2 / 12; g.fillRect(R(U.lerp(bx, ex, u)), R(U.lerp(by, LY, u) + (n2 % 2 ? 5 : -5) * (n2 > 0 && n2 < 12 ? 1 : 0)), R((ex - bx) / 12) + 1, 3); } }
        /* the letter (and the last one's shards) */ var born = tt - cur.tb, cc = cell(k2), pop = k2 === 0 ? 1 : (born < 260 ? U.lerp(0.45, 1, U.back(U.seg(tt, cur.tb, 260))) : 1), c = Math.max(2, R(cc * pop)), jx = sinceHit < 160 ? R(Math.sin(tt / 14) * (3 + nh) * (1 - sinceHit / 160)) : (charge > 0.5 && nh === 2 ? R(Math.sin(tt / 20) * 1.4) : 0);
        lets.forEach(function (L) { if (L.ok) { shards(g, L.k, tt, L.h[2]); U.pulse(g, tt, L.h[2], LX, LY, 20, 150 + L.k * 14, 520, '#FFFFFF', 4); U.pulse(g, tt, L.h[2] + 90, LX, LY, 20, 110 + L.k * 10, 560, RR.c, 3); U.burst(g, tt, L.h[2], { x: LX, y: LY, n: 30 + L.k * 10, sp: 200 + L.k * 20, life: 700, grav: 200, cols: ['#FFFFFF', RR.hi, RR.c], seed: 80 + L.k, s: 2, drag: 1.2 }); }
          L.h.forEach(function (h, n) { if (n < 2 || !L.ok) { U.pulse(g, tt, h, LX, LY, 10, 50 + n * 16, 280, n === 2 ? '#FFD23C' : '#FFFFFF', 2); U.burst(g, tt, h, { x: LX - cell(L.k) * 2, y: LY, n: 8 + n * 5, sp: 110, life: 360, grav: 240, cols: n === 2 ? ['#FFD23C', '#FFFFFF'] : ['#FFFFFF', U.MAT[L.k][2]], seed: 60 + n + L.k * 3 }); } }); });
        letter(g, k2, LX + jx, LY, c, { flash: sinceHit >= 0 && sinceHit < 60, cr: held ? 3 : nh, crU: nh === 1 ? U.seg(tt, cur.h[0], 120) : 1, gold: held && sinceHit > 60, t: tt });
        if (held) { U.pulse(g, tt, tRes + 80, LX, LY, 30, 120, 520, '#FFD23C', 3); }
        if (isS && k2 === 6) { for (j = 0; j < 3; j++) U.pulse(g, tt, cur.tb + j * 220, LX, LY, 30, 200, 600, j % 2 ? RR.hi : '#FFFFFF', 4); } }, sh[0], sh[1]);
      var g2 = F.g; U.header(g2, C);
      /* three strike pips under the letter */ if (k2 < 6 && tt < tEnd + 200) { var py = (LY + cell(k2) * 3.5 + 9) * P; for (j = 0; j < 3; j++) { var hit = j < nh, pw = hit && j === nh - 1 ? 1 + 0.6 * (1 - U.eo(U.seg(tt, lastHit, 200))) : 1, sz = R(12 * pw); g2.fillStyle = U.INK; g2.fillRect(LX * P - 60 + j * 60 - sz - 4, py - sz - 4, sz * 2 + 8, sz * 2 + 8); g2.fillStyle = hit ? (held ? '#FFD23C' : U.CREAM) : '#3A3258'; g2.fillRect(LX * P - 60 + j * 60 - sz, py - sz, sz * 2, sz * 2); } }
      if (held && tt > tRes + 200 && tt < tEnd + 400) U.slam(g2, 'IT HOLDS', LX * P, 108, 64, '#FFD23C', tt, tRes + 200, { ol: 5 });
      lets.forEach(function (L) { if (L.ok && tt >= L.h[2] && tt < L.h[2] + 620) U.slam(g2, 'IT HATCHED!', LX * P, 104, 48 + L.k * 3, '#FFFFFF', tt, L.h[2], { ol: 5, olc: RR.f[1] }); });
      U.ladder(g2, 640, 676, gi, tt, gts); U.power(g2, 1100, 150, U.powerNow(C, steps, tt), C.pow[0], tt, gts, { size: 68 });
      U.title(g2, tt, 'THREE STRIKES. WHAT IS INSIDE?');
      if (!isS) U.endCard(F, C, tt, tEnd, { sx: 1100, sy: 336, r: 24, px: 1056, py: 456, noWord: true, wy: 1e5 }); }
    return { dur: dur, marks: { letters: lets.map(function (L) { return R(L.tb); }), resolve: R(tRes), end: R(isS ? tBreak : tEnd) }, draw: function (tt, F) {
      if (!isS || tt < tCrack) { scene(tt, F); return; } var ix = LX * P, iy = LY * P;
      if (tt < tBreak) { scene(tt, F); U.cracks(F.g, ix, iy, U.eo(U.seg(tt, tCrack, 500)) * 1000, '#FFFFFF', 4); return; }
      var s = U.snap(function (FS) { scene(tBreak, FS); U.cracks(FS.g, ix, iy, 1000, '#FFFFFF', 4); }); U.plate(F, C, tt - tBreak); U.shatter(F.g, s, tt, tBreak, ix, iy, { edge: '#FFFFFF' }); } };
  };
})();
