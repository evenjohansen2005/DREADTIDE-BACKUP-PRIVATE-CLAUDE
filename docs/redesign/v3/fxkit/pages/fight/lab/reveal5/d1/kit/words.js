/* REVEALKIT / WORDS: tier stamps, the evolving word, rollups, stickers, banners. D1 THE BLUEPRINT, brief 140.
   One pixel font (Jersey 25), rasterised crisp (U.text). Screen-space, pure function of (timeline, t).
   Beats on module 'WORDS':
     stamp   { tier: 0..6, y }        the rarity word, each tier with its own entrance (and size: ~5% of the height at UNCOMMON .. 25% at CALAMITY):
             COMMON fades in (3 steps) | UNCOMMON pops with a squash | RARE drops with a ring echo | EPIC cracks in with purple lightning |
             LEGENDARY slams from above (8 px overshoot) + a shine sweep | MYTHICAL shakes in, a crack runs through it, chips fall |
             CALAMITY is BUILT: two waves crash in from both sides and freeze into the letters, spray hangs in the air.
             THE WORD EVOLVES IN PLACE: a new stamp breaks the old word (it jitters and splits for 160 ms) in the same spot.
     clear   { ms }                   the word leaves (lifts and fades in 3 steps)
     sticker { text, col, dx, dy }    a small tilted sticker beside the word ("DOUBLE!", "NEW!") for 1.2 s
     banner  { text, col, y, ms }     a chest-type banner (REGULAR CHEST ...) with a shine sweep, held ms
   RK.WORDS.style(tier) -> text style;  RK.WORDS.draw(g, tl, t) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var W = RK.WORDS = {};
  var SIZE = [52, 64, 84, 108, 168, 196, 250];
  var STY = [
    { fill: [[0, '#FFFFFF'], [0.4, '#E4E8F0'], [0.8, '#B8C0CC']], o: 4, line: '#1A1C28', sh: 3, line2: '#6A7488' },
    { fill: [[0, '#E0FFE4'], [0.3, '#8CF098'], [0.62, '#5CE06A'], [0.85, '#2E9A3E']], o: 4, line: '#06240E', sh: 3, line2: '#A8F0B0' },
    { fill: [[0, '#E6F2FF'], [0.3, '#84C0FF'], [0.62, '#4AA0FF'], [0.85, '#1E58B8']], o: 5, line: '#081A3A', sh: 3, line2: '#A8D4FF' },
    { fill: [[0, '#F6EAFF'], [0.3, '#D0A0FF'], [0.62, '#B060FF'], [0.85, '#6A26B8']], o: 5, line: '#1A0636', sh: 4, line2: '#D8B0FF' },
    { fill: [[0, '#FFFBE0'], [0.25, '#FFE06A'], [0.55, '#FFD23C'], [0.82, '#E08A10']], o: 6, line: '#3A1C04', sh: 5, line2: '#FFF0A0' },
    { fill: [[0, '#FFE0E8'], [0.25, '#FF7A98'], [0.55, '#FF2E63'], [0.82, '#A00E36']], o: 6, line: '#1E0208', sh: 5, line2: '#FF9AB0' },
    { fill: [[0, '#E8FFF9'], [0.22, '#8EF0E0'], [0.5, '#19D3C5'], [0.8, '#0C6C7C']], o: 7, line: '#0B1026', sh: 6, line2: '#E8FFF9' }
  ];
  W.style = function (n) { return STY[n]; };
  W.size = function (n) { return SIZE[n]; };
  function wordOf(n) { return RK.RARN[n]; }
  W.draw = function (g, tl, t) {
    var S = tl.all('WORDS', 'stamp'), cur = null, prev = null;
    for (var i = 0; i < S.length; i++) { if (S[i].t > t) break; prev = cur; cur = S[i]; }
    var cl = tl.last('WORDS', 'clear', t);
    if (cur) { var CL = tl.all('WORDS', 'clear'); for (var ci = 0; ci < CL.length; ci++) { var c0 = CL[ci]; if (c0.t >= cur.t && c0.t <= t && t - c0.t > (c0.params.ms || 300) && !(c0.params.ms > 1 && c0.t - cur.t < (cur.params.tier >= 4 ? 1500 : 900))) { cur = null; break; } } }   /* once cleared, a word stays gone */
    if (cl && cur && cl.t >= cur.t && cl.t - cur.t < (cur.params.tier >= 4 ? 1500 : 900) && cl.params.ms > 1) cl = null;   /* a word is always held its minimum (900 ms; 1,500 from LEGENDARY) */
    if (cur && !(cl && cl.t >= cur.t && t - cl.t > (cl.params.ms || 300))) {
      var ca = cl && cl.t >= cur.t ? U.clamp((t - cl.t) / (cl.params.ms || 300), 0, 1) : 0;
      var a = t - cur.t;
      if (prev && a < 160 && !(cl && cl.t >= prev.t && cl.t < cur.t)) breakOld(g, prev, a, t);
      if (a >= (prev ? 120 : 0)) stamp(g, cur, a - (prev ? 120 : 0), t, ca);
    }
    /* stickers */
    var K = tl.all('WORDS', 'sticker');
    for (i = 0; i < K.length; i++) { var k = K[i], ka = t - k.t; if (ka < 0 || ka > 1400) continue; var sc = ka < 120 ? U.eBack(ka / 120, 3) : 1, al = ka > 1150 ? 1 - (ka - 1150) / 250 : 1;
      var st = { fill: [[0, '#FFFFFF'], [0.5, k.params.col || '#FFD23C']], o: 4, line: '#140C1C', sh: 3 };
      g.save(); g.globalAlpha = al; g.translate(R(640 + (k.params.dx || 330)), R((k.params.y || 110) + (k.params.dy || -40))); g.rotate(-0.12 * (U.R(1))); U.text(g, k.params.text, 54, st, 0, 0, 'c', sc, sc); g.restore(); }
    /* banners */
    var B = tl.all('WORDS', 'banner');
    for (i = 0; i < B.length; i++) { var bb = B[i], ba = t - bb.t, ms = bb.params.ms || 1400; if (ba < 0 || ba > ms + 300) continue;
      var bst = { fill: [[0, '#FFFFFF'], [0.45, bb.params.col || '#FFF4DA'], [0.85, U.mix(bb.params.col || '#FFF4DA', '#000000', 0.35)]], o: 4, line: '#140C1C', sh: 3, line2: U.mix(bb.params.col || '#FFF4DA', '#FFFFFF', 0.4) };
      var y = bb.params.y || 650, al2 = ba > ms ? 1 - (ba - ms) / 300 : 1, sy = ba < 90 ? U.lerp(1.6, 1, ba / 90) : 1, sx = ba < 90 ? U.lerp(0.7, 1, ba / 90) : 1;
      U.text(g, bb.params.text, bb.params.size || 52, bst, 640, y, 'c', sx, sy, al2, ba > 200 && ba < 700 ? (ba - 200) / 500 : null); }
  };
  function breakOld(g, b, a, t) {
    var n = b.params.tier, F = SIZE[n], y = b.params.y || 112, j = (U.hash(Math.floor(t / 33), 5) - 0.5) * 16;
    g.save(); g.globalAlpha = 1 - a / 160; U.text(g, wordOf(n), F, STY[n], 640 + j, y - a * 0.2, 'c', 1 + a / 400, 1 - a / 500); g.restore();
  }
  function stamp(g, b, a, t, ca) {
    var n = b.params.tier, F = SIZE[n], y = b.params.y || (n >= 6 ? 140 : n >= 4 ? 118 : 108), st = STY[n], word = wordOf(n), x = 640, sx = 1, sy = 1, al = 1, glint = null;
    if (ca > 0) { al *= 1 - Math.floor(ca * 3) / 3; y -= ca * 30; }
    switch (n) {
      case 0: al *= a < 300 ? Math.ceil(a / 100) / 3 : 1; break;
      case 1: if (a < 70) { sx = 1.25; sy = 0.6; } else if (a < 160) { sx = 0.9; sy = 1.18; } else if (a < 240) { sx = 1.04; sy = 0.96; } break;
      case 2: if (a < 140) y -= (1 - U.ei(a / 140)) * 160; else if (a < 220) sy = 0.9;
        if (a >= 140 && a < 600) for (var e = 0; e < 2; e++) { var ea = a - 140 - e * 120; if (ea < 0) continue; var k = 1 + ea / 500; g.save(); g.globalAlpha = 0.5 * (1 - ea / 460) * al; U.text(g, word, F, { fill: [[0, '#84C0FF']], o: 2, line: '#4AA0FF', sh: 0 }, x, y, 'c', k, k); g.restore(); }
        break;
      case 3: if (a < 200) { al *= a < 100 ? 0.5 : 1; x += (U.hash(Math.floor(a / 33), 1) - 0.5) * 20; }
        if (a < 700) bolts(g, a, x, y, F, word, st, '#D8B0FF', '#B060FF'); break;
      case 4: if (a < 150) y -= (1 - U.ei(a / 150)) * 260; else if (a < 260) { var u = (a - 150) / 110; y += 8 * Math.sin(Math.PI * u); sy = u < 0.4 ? 0.88 : 1; }
        if (a > 240 && a < 760) glint = (a - 240) / 520; else if (a > 1600) { var gc = ((a - 1600) % 2200) / 600; if (gc < 1) glint = gc; } break;
      case 5: if (a < 360) { x += (U.hash(Math.floor(a / 33), 2) - 0.5) * 26 * (1 - a / 360); y += (U.hash(Math.floor(a / 33), 3) - 0.5) * 18 * (1 - a / 360); al *= a < 66 ? 0.5 : 1; }
        break;
      case 6: break;
    }
    if (n === 6) { calamityWord(g, a, x, y, F, st, word, al); return; }
    g.save(); g.globalAlpha = al; var box = U.text(g, word, F, st, x, y, 'c', sx, sy, 1, glint); g.restore();
    if (n === 5) mythCrack(g, a, box, al);
  }
  function bolts(g, a, x, y, F, word, st, c1, c2) {
    var w = U.textW(word, F, st), x0 = x - w / 2;
    for (var i = 0; i < 4; i++) { var ph = Math.floor(a / 66) + i; if (U.hash(ph, i) < 0.4) continue; var bx = x0 + U.hash(ph, i + 9) * w, by = y - F * 0.5, px = bx, py = by;
      for (var s = 0; s < 5; s++) { var nx = px + (U.hash(ph, s + i * 5) - 0.5) * 30, ny = py + F * 0.22; U.pline(g, px, py, nx, ny, 4, s % 2 ? c1 : c2); px = nx; py = ny; } }
  }
  function mythCrack(g, a, box, al) {
    if (a < 200) return; var u = U.clamp((a - 200) / 260, 0, 1), x = box.x0 - 10, y = (box.y0 + box.y1) / 2 - 6, end = box.x0 + (box.x1 - box.x0 + 20) * u;
    g.save(); g.globalAlpha = al;
    for (var s = 0; x < end; s++) { var nx = Math.min(end, x + 26), ny = y + (U.hash(s, 41) - 0.5) * 22; U.pline(g, x, y, nx, ny, 6, '#1E0208'); U.pline(g, x, y - 4, nx, ny - 4, 2, '#FF9AB0'); x = nx; y = ny; }
    /* chips fall off the letters */
    for (var c = 0; c < 8; c++) { var ca = a - 260 - c * 70; if (ca < 0 || ca > 900) continue; var cx = box.x0 + U.hash(c, 8) * (box.x1 - box.x0), cy = box.y1 + 0.0009 * ca * ca; U.px(g, cx, cy, 6, c % 2 ? '#FF2E63' : '#A00E36'); }
    g.restore();
  }
  /* CALAMITY is built: two walls of water crash in from both sides; where they meet, the letters freeze out of them; spray hangs */
  var CC = U.canvas(8, 8);
  function calamityWord(g, a, x, y, F, st, word, al) {
    var r = U.raster(word, F, st), w = r.w, x0 = R(x - (r.ax + w / 2)), y0 = R(y - (r.capTop + r.cap / 2)), meet = U.clamp(a / 520, 0, 1), half = w / 2 * U.eo(meet);
    g.save(); g.globalAlpha = al;
    /* the revealed letters: from both edges toward the centre */
    var lx = x - w / 2, rx = x + w / 2;
    g.save(); g.beginPath(); g.rect(lx - 20, 0, half + 20, 720); g.rect(rx - half, 0, half + 20, 720); g.clip(); g.drawImage(r.c, x0, y0); g.restore();
    /* the wave fronts */
    if (meet < 1) [[lx + half, 1], [rx - half, -1]].forEach(function (f) { for (var j = 0; j < 10; j++) { var yy = y0 + r.capTop + j * r.cap / 9 - 10, cx = f[0] + f[1] * (Math.sin(j * 0.9 + a / 60) * 14); U.box(g, cx - 10, yy, 20, 18, j % 3 ? '#E8FFF9' : '#19D3C5', 2); } });
    /* hanging spray above and below the letters */
    if (a > 300) for (var i = 0; i < 40; i++) { var sx = lx + U.hash(i, 77) * w, up = U.hash(i, 78) < 0.5, sy = up ? y0 + r.capTop - 10 - U.hash(i, 79) * 60 : y0 + r.capTop + r.cap + 10 + U.hash(i, 80) * 40, drift = Math.sin(a / 700 + i) * 3;
      U.px(g, sx + drift, sy - (a - 300) * 0.004 * (up ? 1 : -1), i % 4 ? 4 : 8, i % 3 ? '#E8FFF9' : '#19D3C5'); }
    /* a slow current runs through the letters (the moving sea pattern) */
    if (meet >= 1) { var cc = CC; if (cc.width !== r.W || cc.height !== r.H) { cc.width = r.W; cc.height = r.H; cc.g = cc.getContext('2d'); } cc.g.globalCompositeOperation = 'source-over'; cc.g.clearRect(0, 0, r.W, r.H); cc.g.drawImage(r.fill, 0, 0); cc.g.globalCompositeOperation = 'source-in'; cc.g.fillStyle = 'rgba(232,255,249,0.75)';
      for (var l = 0; l < 5; l++) { var ph = ((a / 2400) + l / 5) % 1, ly = R(r.capTop + ph * r.cap); for (var xx = 0; xx < r.W; xx += 4) cc.g.fillRect(xx, ly + R(Math.sin(xx / 30 + l + a / 300) * 4), 4, 2); }
      g.drawImage(cc, x0, y0); }
    g.restore();
  }
})();
