/* REVEALKIT CAM (D2): the camera of a 2D pixel film.
   - ZOOM in whole steps only (1, 1.5, 2, 3: the 2-px world pixel stays whole: 3, 4, 6 px), switched at a beat that sits under an impact frame.
   - PUSH: a slow push-in done by PARALLAX (far layers drift, the subject stays sharp): returns dolly 0..1 for the scene to use.
   - TILT (a Dutch angle) swapped under a flash; SHAKE with a direction and a size (size = meaning), sampled on 33 ms steps, on the 2-px grid.
   - LETTERBOX: thin / thick / closed (a slam with a bounce).
   Beats (k = 'cam'): a = 'zoom' {z, cx, cy} | 'push' {to (0..1)} over d | 'tilt' {deg} | 'shake' {amp, dir (deg or null), hz} over d | 'lb' {h (px each bar), slam} over d
   RK.CAM = { state(S, t) -> {z, cx, cy, tilt, dx, dy, dolly, lb}, apply(g, scene, st), bars(g, st) } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R;
  function state(S, t) {
    var st = { z: 1, cx: 640, cy: 360, tilt: 0, dx: 0, dy: 0, dolly: 0, lb: 0 };
    var zb = S.last('cam', t, 'zoom'); if (zb) { st.z = zb.p.z; st.cx = zb.p.cx === undefined ? 640 : zb.p.cx; st.cy = zb.p.cy === undefined ? 360 : zb.p.cy; }
    var tb = S.last('cam', t, 'tilt'); if (tb) st.tilt = tb.p.deg;
    /* push: the latest push beat eases from the previous dolly to its target */
    var pushes = S.of('cam').filter(function (b) { return b.a === 'push' && b.t <= t; }), d = 0;
    pushes.forEach(function (b) { var from = d; d = U.lerp(from, b.p.to, U.eio((t - b.t) / Math.max(1, b.d))); });
    st.dolly = d;
    /* shakes add up; each decays; sampled on 33 ms steps so the shake reads as pixel jumps, never a blur */
    var tq = Math.floor(t / 33);
    S.active('cam', t).forEach(function (b) { if (b.a !== 'shake') return; var u = (t - b.t) / Math.max(1, b.d), k = b.p.amp * (1 - u) * (1 - u);
      if (b.p.dir === undefined || b.p.dir === null) { st.dx += (U.hash(tq, 11 + b.t) - 0.5) * 2 * k; st.dy += (U.hash(tq, 23 + b.t) - 0.5) * 2 * k; }
      else { var a = b.p.dir * Math.PI / 180, s = (tq % 2 ? 1 : -1) * k * (0.6 + 0.4 * U.hash(tq, b.t)); st.dx += Math.cos(a) * s; st.dy += Math.sin(a) * s; } });
    st.dx = U.snap(st.dx, 2); st.dy = U.snap(st.dy, 2);
    /* letterbox: the latest lb beat eases (a slam overshoots and bounces) */
    var lbs = S.of('cam').filter(function (b) { return b.a === 'lb' && b.t <= t; }), h = 0;
    lbs.forEach(function (b) { var from = h, u = (t - b.t) / Math.max(1, b.d); h = b.p.slam ? (u >= 1 ? b.p.h : U.lerp(from, b.p.h, U.eb(u, 2))) : U.lerp(from, b.p.h, U.eo(u)); });
    st.lb = Math.max(0, U.snap(h, 2));
    return st;
  }
  /* draw the scene canvas (1280x720) through the camera onto g */
  function apply(g, scene, st) {
    g.save(); g.imageSmoothingEnabled = false;
    g.translate(640 + st.dx, 360 + st.dy);
    if (st.tilt) g.rotate(st.tilt * Math.PI / 180);
    var z = st.z;
    g.drawImage(scene, R(-st.cx * z), R(-st.cy * z), R(1280 * z), R(720 * z));
    g.restore();
  }
  function bars(g, st, col) { if (st.lb <= 0) return; col = col || '#000000'; g.fillStyle = col; g.fillRect(0, 0, 1280, st.lb); g.fillRect(0, 720 - st.lb, 1280, st.lb); }
  RK.CAM = { state: state, apply: apply, bars: bars };
})();
