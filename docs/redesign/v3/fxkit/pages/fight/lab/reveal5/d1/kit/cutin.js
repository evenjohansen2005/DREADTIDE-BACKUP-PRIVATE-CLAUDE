/* REVEALKIT / CUTIN: manga cut-in panels with crew busts, lit by the coming tier's light (REACTION FIRST). D1, brief 140.
   Beats on module 'CUTIN':
     panel { who: 'captain'|'brakka'|'tide'|'wren', expr: 'grin'|'wow'|'joy'|'terror'|'determined', light: 'goldlow'|'redtop'|null,
             slot: 'left'|'right'|'bottom'|'center'|'big', ms, col (speed lines), tilt (deg), shake }
           slides in along its diagonal edge (200 ms), holds (speed lines rushing behind the face), slides out (180 ms).
   Busts come from the artists (revealkit-art/busts: '<who>_<expr>' or '<who>_<expr>_<light>', 80-120 art px, shown at 2x);
   until they land, a placeholder: the game's own head (PEOPLE bust, 28 art px) shown big, with the light as hard bands.
   RK.CUTIN.draw(g, tl, t, hooks) with hooks.bust(g, who, x, y, k) for the placeholder. */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var CI = RK.CUTIN = {};
  var SLOT = { left: [40, 170, 470, 280, -1], right: [770, 150, 470, 280, 1], bottom: [330, 430, 520, 250, 0], center: [380, 200, 520, 300, 0], big: [330, 170, 620, 300, 0] };
  var LIGHT = { goldlow: { col: '#FFD23C', from: 'below' }, redtop: { col: '#FF2E63', from: 'above' } };
  var PANEL = U.canvas(8, 8);
  CI.draw = function (g, tl, t, hooks) {
    var L = tl.all('CUTIN', 'panel');
    for (var i = 0; i < L.length; i++) {
      var b = L[i], p = b.params, a = t - b.t, ms = p.ms || 800; if (a < 0 || a > ms) continue;
      var s = SLOT[p.slot || 'left'], x = s[0], y = s[1], w = s[2], h = s[3], dir = s[4];
      var inU = U.eo(a / 200), outU = a > ms - 180 ? U.ei((a - (ms - 180)) / 180) : 0, off = (1 - inU + outU) * (dir === 0 ? 720 : 1400);
      var ox = dir < 0 ? -off : dir > 0 ? off : 0, oy = dir === 0 ? off : 0;
      if (p.shake) { ox += (U.hash(Math.floor(t / 33), i) - 0.5) * p.shake * 2; oy += (U.hash(Math.floor(t / 33), i + 5) - 0.5) * p.shake * 2; }
      if (PANEL.width !== w + 40 || PANEL.height !== h + 40) { PANEL.width = w + 40; PANEL.height = h + 40; PANEL.g = PANEL.getContext('2d'); PANEL.g.imageSmoothingEnabled = false; }
      var P = PANEL.g, sk = R(h * 0.22); P.clearRect(0, 0, PANEL.width, PANEL.height);
      /* the panel shape: a parallelogram with a heavy black border */
      var poly = [[20 + sk, 20], [20 + w, 20], [20 + w - sk, 20 + h], [20, 20 + h]];
      P.save(); P.beginPath(); poly.forEach(function (q, j) { if (j) P.lineTo(q[0], q[1]); else P.moveTo(q[0], q[1]); }); P.closePath(); P.clip();
      var col = p.col || '#FFD23C', dark = U.mix(col, '#000000', 0.72);
      P.fillStyle = dark; P.fillRect(0, 0, PANEL.width, PANEL.height);
      for (var k = 0; k < 26; k++) { var an = U.hash(k, Math.floor(t / 66)) * U.PI2, r0 = 70 + U.hash(k, 3) * 60, len = 120 + U.hash(k, 4) * 260, cx = 20 + w * 0.5, cy = 20 + h * 0.48;
        P.strokeStyle = U.rgba(k % 3 ? col : '#FFFFFF', 0.55); P.lineWidth = 4 + (k % 2) * 4; P.beginPath(); P.moveTo(R(cx + Math.cos(an) * r0), R(cy + Math.sin(an) * r0)); P.lineTo(R(cx + Math.cos(an) * (r0 + len)), R(cy + Math.sin(an) * (r0 + len))); P.stroke(); }
      var EX = { joy: 'tears', determined: 'det' }, LI = { redtop: 'redhigh' }, ex = EX[p.expr] || p.expr || 'wow', li = LI[p.light] || p.light, name = p.who + '_' + ex, fr = null;
      if (ex === 'terror' && li === 'redhigh') fr = RK.ART.frame('busts', p.who + '_wind_redhigh', Math.floor(a / 125));   /* MYTHICAL: the wind cycle at 8 fps */
      if (!fr && li) fr = RK.ART.frame('busts', name + '_' + li, 0); if (!fr) fr = RK.ART.frame('busts', name, 0);
      var bx = 20 + w * 0.5, by = 20 + h;
      if (fr) { RK.ART.draw(P, fr, bx, by + 2, 2); }   /* the busts always at 2x (one size for every face) */
      else if (hooks && hooks.bust) hooks.bust(P, p.who, p.expr, bx, by, h, p.light);
      if (p.light && LIGHT[p.light] && !fr) { var lc = LIGHT[p.light]; P.globalCompositeOperation = 'source-atop';
        for (var band = 0; band < 3; band++) { P.fillStyle = U.rgba(lc.col, 0.28 - band * 0.08); var bh = h * (0.18 + band * 0.12); if (lc.from === 'below') P.fillRect(0, 20 + h - bh, PANEL.width, bh); else P.fillRect(0, 20, PANEL.width, bh); }
        P.globalCompositeOperation = 'source-over'; }
      P.restore();
      P.strokeStyle = '#07060E'; P.lineWidth = 10; P.beginPath(); poly.forEach(function (q, j) { if (j) P.lineTo(q[0], q[1]); else P.moveTo(q[0], q[1]); }); P.closePath(); P.stroke();
      P.strokeStyle = U.mix(col, '#FFFFFF', 0.35); P.lineWidth = 3; P.stroke();
      g.save(); var tx = R(x + ox - 20), ty = R(y + oy - 20);
      if (p.tilt) { g.translate(tx + PANEL.width / 2, ty + PANEL.height / 2); g.rotate(p.tilt * Math.PI / 180); g.drawImage(PANEL, -PANEL.width / 2, -PANEL.height / 2); }
      else g.drawImage(PANEL, tx, ty);
      g.restore();
    }
  };
})();
