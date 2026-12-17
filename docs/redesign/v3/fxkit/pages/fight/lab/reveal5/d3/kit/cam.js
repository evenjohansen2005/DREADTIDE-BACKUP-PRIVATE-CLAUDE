/* REVEALKIT CAM (d3): the camera over a 640x360 world canvas shown on a 1280x720 screen.
   Beats (m: 'cam'):
     zoom  { S, fx, fy }      whole-step scale S (2 = the full world, 3, 4) centred on world point (fx, fy). Instant: place it under an impact frame.
     pan   { fx, fy }         ease the focus over d (no scale change: pixels stay one size)
     shake { amp, dx, dy, hz } directional shake (screen px), amp decays to 0 over d; dx/dy = direction (1,1 = both axes)
     tilt  { deg }            the Dutch angle: the world is re-rasterised rotated at ART resolution (nearest), so pixels stay one size. Instant (under a flash).
     bars  { to }             letterbox: fraction of the screen height per bar (0.06 thin, 0.08 LEGENDARY, 0.12 MYTHICAL, 0.5 closed = eyelids shut); eased over d with an overshoot when closing
     hitstop {}               the world clock freezes for d (RK.CAM.worldTime maps film time -> world time)
   RK.CAM.state(plan, t) -> { S, fx, fy, tilt, sx, sy, bars }
   RK.CAM.worldTime(plan, t) -> t minus all hit-stop time before t (animate the world with this; the UI keeps the film clock)
   RK.CAM.blit(ctx, worldCanvas, st)   draws the world through the camera
   RK.CAM.bars(ctx, st, col)           draws the letterbox (on top of everything but the black)
   RK.CAM.toScreen(st, x, y) / fromScreen   world <-> screen */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var WW = 640, WH = 360, SW = 1280, SH = 720;
  var ROT = null, RG = null;
  function state(plan, t) {
    var st = { S: 2, fx: WW / 2, fy: WH / 2, tilt: 0, sx: 0, sy: 0, bars: 0 };
    var z = plan.last(t, 'cam', 'zoom'); if (z) { st.S = z.b.p.S; st.fx = z.b.p.fx; st.fy = z.b.p.fy; }
    /* pans after the last zoom ease the focus */
    plan.all('cam', 'pan').forEach(function (b) {
      if (b.t > t || (z && b.t < z.b.t)) return;
      var u = U.eio((t - b.t) / b.d); st.fx = U.lerp(st.fx, b.p.fx, u); st.fy = U.lerp(st.fy, b.p.fy, u);
    });
    var tl = plan.last(t, 'cam', 'tilt'); if (tl) st.tilt = tl.b.p.deg;
    /* bars: each beat eases from the previous value */
    var bv = 0; plan.all('cam', 'bars').forEach(function (b) {
      if (b.t > t) return; var u = (t - b.t) / b.d, to = b.p.to;
      var e = to >= 0.45 ? Math.min(1, U.back(u, 1.2)) : U.eo(u);
      bv = u >= 1 ? to : U.lerp(bv, to, e);
    });
    st.bars = bv;
    /* shakes add */
    plan.on(t, 'cam', 'shake').forEach(function (s) {
      var p = s.b.p, k = (p.amp || 4) * Math.pow(1 - s.u, 1.6), hz = p.hz || 30, step = Math.floor(s.age / (1000 / hz));
      st.sx += (U.hash(step, s.b.t) - 0.5) * 2 * k * (p.dx === undefined ? 1 : p.dx);
      st.sy += (U.hash(step + 77, s.b.t) - 0.5) * 2 * k * (p.dy === undefined ? 1 : p.dy);
    });
    st.sx = R(st.sx / 2) * 2; st.sy = R(st.sy / 2) * 2;
    /* keep the view inside the world (a tilted world is allowed to show its corners: the rotated canvas is padded) */
    var vw = SW / st.S, vh = SH / st.S;
    st.fx = U.clamp(st.fx, vw / 2, WW - vw / 2); st.fy = U.clamp(st.fy, vh / 2, WH - vh / 2);
    st.fx = R(st.fx); st.fy = R(st.fy);
    return st;
  }
  function worldTime(plan, t) {
    var lost = 0; plan.all('cam', 'hitstop').forEach(function (b) { if (b.t < t) lost += Math.min(b.d, t - b.t); });
    return t - lost;
  }
  function blit(ctx, W, st) {
    ctx.imageSmoothingEnabled = false;
    var src = W;
    if (st.tilt) {
      if (!ROT) { ROT = document.createElement('canvas'); ROT.width = WW; ROT.height = WH; RG = ROT.getContext('2d'); RG.imageSmoothingEnabled = false; }
      RG.setTransform(1, 0, 0, 1, 0, 0); RG.fillStyle = '#05040A'; RG.fillRect(0, 0, WW, WH);
      /* rotate about the world centre, scaled up 4% so the corners never show */
      RG.translate(WW / 2, WH / 2); RG.rotate(st.tilt * Math.PI / 180); RG.scale(1.08, 1.08); RG.drawImage(W, -WW / 2, -WH / 2); RG.setTransform(1, 0, 0, 1, 0, 0);
      src = ROT;
    }
    var vw = SW / st.S, vh = SH / st.S, x0 = st.fx - vw / 2, y0 = st.fy - vh / 2;
    ctx.drawImage(src, x0, y0, vw, vh, st.sx, st.sy, SW, SH);
    /* fill the strip a shake uncovers */
    if (st.sx || st.sy) {
      ctx.fillStyle = '#05040A';
      if (st.sx > 0) ctx.fillRect(0, 0, st.sx, SH); if (st.sx < 0) ctx.fillRect(SW + st.sx, 0, -st.sx, SH);
      if (st.sy > 0) ctx.fillRect(0, 0, SW, st.sy); if (st.sy < 0) ctx.fillRect(0, SH + st.sy, SW, -st.sy);
    }
  }
  function bars(ctx, st, col) {
    if (st.bars <= 0.001) return; var h = R(st.bars * SH / 4) * 4; ctx.fillStyle = col || '#05040A';
    ctx.fillRect(0, 0, SW, h); ctx.fillRect(0, SH - h, SW, h);
  }
  function toScreen(st, x, y) { return [(x - st.fx) * st.S + SW / 2 + st.sx, (y - st.fy) * st.S + SH / 2 + st.sy]; }
  function fromScreen(st, x, y) { return [(x - SW / 2 - st.sx) / st.S + st.fx, (y - SH / 2 - st.sy) / st.S + st.fy]; }
  RK.CAM = { state: state, worldTime: worldTime, blit: blit, bars: bars, toScreen: toScreen, fromScreen: fromScreen, WW: WW, WH: WH, SW: SW, SH: SH };
})();
