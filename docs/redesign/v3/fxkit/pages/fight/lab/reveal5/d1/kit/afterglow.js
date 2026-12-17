/* REVEALKIT / AFTERGLOW: the world stays changed after a big result (loop 4, question 13). D1 THE BLUEPRINT, brief 140.
   RK.AFTERGLOW.set(tier, t)  remembers the result;  RK.AFTERGLOW.draw(g, t, layer) draws what stays, fading over `life` ms:
     LEGENDARY+  coin piles on the deck (they stay) and golden lanterns on the rail (they glow for a while)
     MYTHICAL+   the sky keeps a red rim at the horizon that fades
     CALAMITY    the sea stays teal and calm, foam on the deck, the moon keeps a teal ring
   In the game this would fade over minutes; on this page it fades over 40 s so it can be seen. */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var AG = RK.AFTERGLOW = { tier: -1, t0: 0, life: 40000 };
  AG.set = function (tier, t) { AG.tier = tier; AG.t0 = t; };
  AG.clear = function () { AG.tier = -1; };
  AG.k = function (t) { if (AG.tier < 0) return 0; return U.clamp(1 - (t - AG.t0) / AG.life, 0, 1); };
  AG.draw = function (g, t, layer) {
    var k = AG.k(t); if (k <= 0) return; var n = AG.tier;
    if (layer === 'sky' && n >= 6) { g.fillStyle = U.rgba('#19D3C5', 0.28 * k); g.fillRect(0, 310, 1280, 130); for (var i = 0; i < 20; i++) { var x = (U.hash(i, 3) * 1280 + t * 0.02 * (i % 3 + 1)) % 1280; U.box(g, x, 330 + U.hash(i, 4) * 90, 16, 2, U.rgba('#8EF0E0', 0.7 * k), 2); } }
    if (layer === 'sky' && n === 5) { g.fillStyle = U.rgba('#FF2E63', 0.18 * k); g.fillRect(0, 290, 1280, 30); }
    if (layer === 'deck' && n >= 4) {
      /* coin piles stay on the deck */
      [[420, 676, 5], [860, 690, 6], [1010, 668, 4], [330, 700, 3]].forEach(function (p, j) { for (var c = 0; c < p[2]; c++) RK.FX.coin(g, p[0] + (c % 3) * 20 - 20, p[1] - Math.floor(c / 3) * 14, 2 + (c % 2), 4); });
      /* golden lanterns hang on the rail and glow */
      for (var l = 0; l < 4; l++) { var lx = 470 + l * 170, ly = 396, on = 0.6 + 0.4 * Math.sin(t / 400 + l); U.glow(g, lx, ly, 40, '#FFD23C', 0.5 * k * on); U.box(g, lx - 6, ly - 10, 12, 20, '#3A1C04', 2); U.box(g, lx - 4, ly - 8, 8, 16, U.mix('#C8860E', '#FFF6B0', on * k), 2); }
    }
    if (layer === 'deck' && n >= 6) for (var f = 0; f < 26; f++) { var fx = U.hash(f, 9) * 1280, fy = 470 + U.hash(f, 10) * 230; U.box(g, fx, fy, 12 + (f % 3) * 8, 4, U.rgba('#E8FFF9', 0.55 * k), 2); }
  };
})();
