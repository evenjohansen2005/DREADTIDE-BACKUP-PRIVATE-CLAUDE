/* REVEALKIT IMPACT (D2): the anime hit, in pixels.
   - TWO-TONE frames: the whole frame in colour A with the subjects (chest, captain, crew) as flat shapes in colour B, 1-3 frames (33 ms each),
     optionally reversed on the last frame. Pairs per tier (never a full-screen white): RARE navy/ice, EPIC purple/ink, LEGENDARY gold/pale gold, MYTHICAL ink/red, CALAMITY navy/teal.
   - the BLACK FLASH (MYTHICAL, D2): 6 frames that stay DARK on average (so it is one brightness flip in and one out, inside the flash guard):
       1 black + red silhouettes, 2 black + bone outlines, 3 a red crack across black with black silhouettes in a red disc, 4 red disc reversed,
       5 black + red radial speed lines, 6 black + bone silhouettes. Then the picture lands in its new medium.
   - OUTLINE flash: a white OUTLINE around the subject only (the soft version a demoted flash becomes; never a solid white fill).
   - HIT-STOP lives in the TIMELINE (k = 'hitstop'): the world holds its pose, the screen effects keep running.
   Beats (k = 'imp'): two {a, b, frames, rev, big} | black {big} | outline {col} over d
   RK.IMPACT = { PAIRS, draw(g, S, t, sils) -> true if a full-frame impact covered the screen }   sils = [{ img, x, y, w, h }] in screen px */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R;
  var PAIRS = { 2: ['#1E3E7A', '#C8E4FF'], 3: ['#B060FF', '#140C1C'], 4: ['#FFD23C', '#FFF4B0'], 5: ['#120408', '#FF2E63'], 6: ['#0B1026', '#19D3C5'], wood: ['#8A5A2C', '#140C1C'] };
  function sil(g, s, col) { g.drawImage(U.sil(s.img, col, s.key), R(s.x), R(s.y), R(s.w), R(s.h)); }
  function outl(g, s, col, th) { var sl = U.sil(s.img, col, s.key), k = s.w / s.img.width; for (var r = 1; r <= th; r++) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(sl, R(s.x + d[0] * k * r), R(s.y + d[1] * k * r), R(s.w), R(s.h)); }); }
  function speed(g, cx, cy, col, seed, n, r0) { for (var i = 0; i < n; i++) { var a = U.hash(i, seed) * Math.PI * 2, w = 0.006 + U.hash(seed, i) * 0.012; U.wedge(g, cx, cy, a, w, r0 + U.hash(i, seed + 1) * 120, 1500, col); } }
  function draw(g, S, t, sils) {
    var hit = false;
    S.active('imp', t).forEach(function (b) {
      var a = t - b.t, f = Math.floor(a / 33);
      if (b.a === 'two') { var n = b.p.frames || 2; if (f >= n) return; var rev = b.p.rev && f === n - 1, A = rev ? b.p.b : b.p.a, B = rev ? b.p.a : b.p.b;
        if (b.p.soft) { sils.forEach(function (s) { outl(g, s, '#FFFFFF', 2); g.drawImage(s.img, R(s.x), R(s.y), R(s.w), R(s.h)); }); return; }
        g.fillStyle = A; g.fillRect(0, 0, 1280, 720); if (b.p.lines) speed(g, sils[0] ? sils[0].x + sils[0].w / 2 : 640, sils[0] ? sils[0].y + sils[0].h / 2 : 360, U.rgba(B, 0.6), b.t, 40, 140); sils.forEach(function (s) { sil(g, s, B); }); hit = true; }
      if (b.a === 'black') { if (f >= 6) return; var c = sils[0], cx = c ? c.x + c.w / 2 : 640, cy = c ? c.y + c.h / 2 : 400;
        g.fillStyle = '#060204'; g.fillRect(0, 0, 1280, 720); hit = true;
        if (f === 0) sils.forEach(function (s) { sil(g, s, '#FF2E63'); });
        if (f === 1) sils.forEach(function (s) { outl(g, s, '#EDE3CC', 2); sil(g, s, '#060204'); });
        if (f === 2 || f === 3) { U.pdisc(g, cx, cy, 300, f === 2 ? '#B3122E' : '#060204', 4); var pts = [[-20, cy - 200]]; for (var j = 1; j < 10; j++) pts.push([j * 150, cy - 200 + j * 50 + (U.hash(j, b.t) - 0.5) * 120]); U.ppath(g, pts, 12, f === 2 ? '#FF2E63' : '#B3122E', 4); sils.forEach(function (s) { sil(g, s, f === 2 ? '#060204' : '#FF2E63'); }); }
        if (f === 4) { speed(g, cx, cy, '#B3122E', b.t + 7, 48, 180); sils.forEach(function (s) { sil(g, s, '#060204'); outl(g, s, '#FF2E63', 1); }); }
        if (f === 5) sils.forEach(function (s) { sil(g, s, '#EDE3CC'); }); }
      if (b.a === 'outline') { var u = a / Math.max(1, b.d); if (u >= 1) return; g.save(); g.globalAlpha = 1 - U.step3(u); sils.slice(0, 1).forEach(function (s) { outl(g, s, b.p.col || '#FFFFFF', 2); g.globalAlpha = 1; g.drawImage(s.img, R(s.x), R(s.y), R(s.w), R(s.h)); }); g.restore(); }
    });
    return hit;
  }
  RK.IMPACT = { PAIRS: PAIRS, draw: draw, speed: speed };
})();
