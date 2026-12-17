/* REVEALKIT IMPACT (d3): two-tone impact frames, outline flashes and the FLASH GUARD.
   Beats (m: 'impact'):
     frame { A, B, swap }   a two-tone frame for d ms: the screen is tone A and the subjects are solid tone B (the anime hit).
                            swap: ms after which the tones swap (A <-> B) for the rest of the beat (the "reversed for 1 frame" kick). Never white on full screen.
     rim   { col }          a hard outline flash on the subjects (no fill) for d ms
   RK.IMPACT.PAIRS[tier]    the tier's tones: RARE blue/white-ish, EPIC purple/black, LEGENDARY gold/cream, MYTHICAL red/black, CALAMITY teal/navy
   RK.IMPACT.active(plan, t) -> { A, B } | null
   RK.IMPACT.draw(ctx, fr, subjects)     subjects = [{ img, x, y, w, h }] in screen px (the director knows where the chest and captain are)
   RK.IMPACT.guard(plan)    -> the frame beats that break the guard (more than 3 big flips in any 1 s window); the builder drops them */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P;
  var PAIRS = [
    null, ['#1E6A34', '#D8FFB8'], ['#1E3E7A', '#CDE8FF'], ['#B060FF', '#120A22'], ['#FFD23C', '#5A2E04'], ['#C0103A', '#100308'], ['#19D3C5', '#0B1026']];
  function active(plan, t) {
    var on = plan.on(t, 'impact', 'frame'); if (!on.length) return null;
    var f = on[on.length - 1], p = f.b.p, sw = p.swap !== undefined && f.age >= p.swap;
    return { A: sw ? p.B : p.A, B: sw ? p.A : p.B };
  }
  function draw(ctx, fr, subjects) {
    ctx.fillStyle = fr.A; ctx.fillRect(0, 0, 1280, 720);
    ctx.imageSmoothingEnabled = false;
    (subjects || []).forEach(function (s) { if (!s || !s.img) return; var sil = P.sil(s.img, fr.B); if (sil) ctx.drawImage(sil, Math.round(s.x), Math.round(s.y), Math.round(s.w), Math.round(s.h)); });
  }
  function rims(plan, t) { var on = plan.on(t, 'impact', 'rim'); return on.length ? on[on.length - 1].b.p.col : null; }
  function guard(plan) {
    var fr = plan.all('impact', 'frame').map(function (b) { return b.t; }).sort(function (a, b) { return a - b; }), bad = [];
    for (var i = 0; i < fr.length; i++) { var n = 0; for (var j = 0; j < fr.length; j++) if (fr[j] >= fr[i] && fr[j] < fr[i] + 1000) n++; if (n > 3) bad.push(fr[i]); }
    return bad;
  }
  RK.IMPACT = { PAIRS: PAIRS, active: active, draw: draw, rims: rims, guard: guard };
})();
