/* REVEALKIT / TRANSITIONS: the big-moment vocabulary. D1 THE BLUEPRINT, brief 140.
   Beats on module 'TRANS':
     black   { ms }            TOTAL black: no counter, no UI, nothing (input is frozen by TIMELINE.freeze for the same window)
     lamp    { ms, col }       THE QUIET LAMP: one pixel (4x4) of col in the exact centre, lit in a single frame
     line    { ms, col }       the pixel stretches sideways into a 2-px horizon line across the full width
     eyelid  { ms, col }       the line splits open top and bottom like an EYE OPENING; whatever is drawn under it is the iris
     blackout{ ms }            (toolkit) the slot-machine collapse: the picture squeezes into a line, a star, black
     shatter { ms }            (toolkit, D2's choice) the frame freezes grey, cracks and falls away in shards (here: a cheap version)
   RK.TRANS.at(tl, t) -> { black: 0..1 cover, lamp, line: u, lid: u (0 shut .. 1 open), col } ;  RK.TRANS.draw(g, st) draws the cover. */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var TR = RK.TRANS = {};
  function live(tl, act, t) { var b = tl.last('TRANS', act, t); if (!b) return null; var a = t - b.t, ms = b.params.ms || 300; return a < ms ? { a: a, u: a / ms, p: b.params } : null; }
  TR.at = function (tl, t) {
    var s = { black: 0, lamp: false, line: -1, lid: -1, col: '#19D3C5' }, b;
    if ((b = live(tl, 'black', t))) s.black = 1;
    if ((b = live(tl, 'lamp', t))) { s.black = 1; s.lamp = true; s.col = b.p.col || s.col; s.y = b.p.y; }
    if ((b = live(tl, 'line', t))) { s.black = 1; s.line = U.eio(b.u); s.col = b.p.col || s.col; s.y = b.p.y; }
    if ((b = live(tl, 'eyelid', t))) { s.lid = U.eio(b.u); s.col = b.p.col || s.col; s.y = b.p.y; }
    if ((b = live(tl, 'blackout', t))) { s.blackout = b.u; }
    return s;
  };
  TR.active = function (st) { return st.black > 0 || st.lid >= 0 || st.blackout !== undefined; };
  TR.draw = function (g, st, t) {
    if (st.black) { g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720);
      var ly = st.y || 360; if (st.lamp) { g.fillStyle = st.col; g.fillRect(638, ly - 2, 4, 4); }
      if (st.line >= 0) { var w = R(U.lerp(4, 1280, st.line) / 2) * 2; g.fillStyle = st.col; g.fillRect(640 - w / 2, ly - 1, w, 2); g.fillStyle = U.rgba('#E8FFF9', 0.9); g.fillRect(640 - Math.min(w, 80) / 2, ly - 1, Math.min(w, 80), 2); }
      return; }
    if (st.lid >= 0) {   /* the eye: an almond opening; black above and below, a teal rim on the lid edges */
      var open = st.lid * 520, cy = st.y || 360;
      for (var x = 0; x < 1280; x += 4) { var u = (x + 2 - 640) / 640, hh = open * Math.pow(Math.max(0, 1 - u * u), 0.75) + (st.lid > 0.98 ? 720 : 0); hh = R(hh / 2) * 2;
        g.fillStyle = '#000000'; g.fillRect(x, 0, 4, Math.max(0, cy - hh)); g.fillRect(x, cy + hh, 4, Math.max(0, 720 - cy - hh));
        if (st.lid < 0.98) { g.fillStyle = st.col; g.fillRect(x, cy - hh - 2, 4, 2); g.fillRect(x, cy + hh, 4, 2); } }
    }
    if (st.blackout !== undefined) { var k = st.blackout, h2 = R(360 * (1 - U.ei(Math.min(1, k * 1.4))) / 2) * 2; g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 360 - h2); g.fillRect(0, 360 + h2, 1280, 360 - h2); }
  };
})();
