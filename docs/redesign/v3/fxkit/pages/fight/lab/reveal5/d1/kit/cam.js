/* REVEALKIT / CAM and IMPACT. D1 THE BLUEPRINT, brief 140.
   CAM (beats on module 'CAM'):
     zoom   { z: 1|1.5|2, fx, fy }   a whole-step zoom about (fx, fy); INSTANT, so put it under an IMPACT frame (pixels stay square)
     push   { dur, px }              a slow parallax push-in: the far layers drift toward the focus by px (the chest stays sharp); returns with px: 0
     shake  { mag, ms, dir: 'o'|'v'|'h' }   directional shake; its SIZE is its meaning (2 small hit .. 12 the biggest event)
     tilt   { deg }                  the Dutch angle: the world layers swap to a pre-drawn tilted version (ZONE draws them); 0 = level
     bars   { h, ms, slam }          letterbox: h = bar height in px (0 off, 44 thin, 86 thick, 360 = closed); slam = overshoot
   RK.CAM.at(tl, t) -> { z, fx, fy, sx, sy, push, tilt, bars }        RK.CAM.blit(ctx, W, cam)  draws the world canvas through the camera
   IMPACT (beats on module 'IMPACT'):
     frame  { a, b, n: frames, inv: frames }   a TWO-TONE impact frame: background tone a, subjects in tone b for n frames (33 ms each),
                                             then inverted for inv frames. Never white full-screen. Demoted by the FLASH GUARD to an outline.
     hitstop { ms }                           the world freezes (TIMELINE.warp)
     flash  { col, ms, a }                    a tinted veil (max alpha 0.45, never white)
     outline { col, ms }                      a 2-px rim flash around the subjects (the safe flash)
   RK.IMPACT.at(tl, t) -> { frame: {a, b, inv} | null, flash: {col, a} | null, outline: {col, a} | null } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var CAM = RK.CAM = {};
  CAM.at = function (tl, t) {
    var c = { z: 1, fx: 640, fy: 400, sx: 0, sy: 0, push: 0, tilt: 0, bars: 0 };
    var z = tl.last('CAM', 'zoom', t); if (z) { c.z = z.params.z; c.fx = z.params.fx === undefined ? 640 : z.params.fx; c.fy = z.params.fy === undefined ? 400 : z.params.fy; }
    /* push: from the previous push value to this one over dur */
    var P = tl.all('CAM', 'push'), prev = 0;
    for (var i = 0; i < P.length; i++) { var p = P[i]; if (p.t > t) break; var u = U.eio((t - p.t) / (p.params.dur || 1)); c.push = U.lerp(prev, p.params.px, u); prev = c.push; if (u >= 1) prev = p.params.px; }
    var tt = tl.last('CAM', 'tilt', t); if (tt) c.tilt = tt.params.deg;
    /* bars */
    var B = tl.all('CAM', 'bars'), hb = 0;
    for (i = 0; i < B.length; i++) { var bb = B[i]; if (bb.t > t) break; var ms = bb.params.ms || 300, uu = U.clamp((t - bb.t) / ms, 0, 1), e = bb.params.slam ? U.eBack(uu, 2.2) : U.eio(uu); c.bars = U.lerp(hb, bb.params.h, e); if (uu >= 1) hb = bb.params.h; else hb = c.bars; }
    if (c.bars > 359) c.bars = 360;
    /* shake: sum of live shakes, deterministic per 33-ms bucket */
    var S = tl.all('CAM', 'shake'), q = Math.floor(t / 33);
    for (i = 0; i < S.length; i++) { var s = S[i], a = t - s.t, d = s.params.ms || 300; if (a < 0) break; if (a > d) continue;
      var m = s.params.mag * Math.pow(1 - a / d, 1.6), dir = s.params.dir || 'o';
      var hx = (U.hash(q, i * 7 + 1) - 0.5) * 2, hy = (U.hash(q, i * 7 + 2) - 0.5) * 2;
      if (dir === 'v') { c.sy += hy * m; c.sx += hx * m * 0.25; } else if (dir === 'h') { c.sx += hx * m; c.sy += hy * m * 0.25; } else { c.sx += hx * m; c.sy += hy * m; } }
    c.sx = R(c.sx / 2) * 2; c.sy = R(c.sy / 2) * 2;
    return c;
  };
  /* the world canvas (1280x720, 1x) through the camera onto ctx */
  CAM.blit = function (g, W, c) {
    g.save(); g.imageSmoothingEnabled = false;
    if (c.z === 1) g.drawImage(W, c.sx, c.sy);
    else { var vw = 1280 / c.z, vh = 720 / c.z, x0 = U.clamp(c.fx - vw / 2, 0, 1280 - vw), y0 = U.clamp(c.fy - vh * 0.55, 0, 720 - vh); x0 = R(x0 / 2) * 2; y0 = R(y0 / 2) * 2;
      g.drawImage(W, x0, y0, vw, vh, c.sx, c.sy, 1280, 720); }
    g.restore();
  };
  /* map a world point to the screen (for overlays that must sit on a world object) */
  CAM.toScreen = function (c, x, y) {
    if (c.z === 1) return [x + c.sx, y + c.sy];
    var vw = 1280 / c.z, vh = 720 / c.z, x0 = R(U.clamp(c.fx - vw / 2, 0, 1280 - vw) / 2) * 2, y0 = R(U.clamp(c.fy - vh * 0.55, 0, 720 - vh) / 2) * 2;
    return [(x - x0) * c.z + c.sx, (y - y0) * c.z + c.sy];
  };
  CAM.drawBars = function (g, h, col) { if (h <= 0) return; h = R(h / 2) * 2; g.fillStyle = col || '#000000'; g.fillRect(0, 0, 1280, Math.min(360, h)); g.fillRect(0, 720 - Math.min(360, h), 1280, Math.min(360, h)); };

  var IMPACT = RK.IMPACT = {};
  IMPACT.at = function (tl, t) {
    var o = { frame: null, flash: null, outline: null };
    var F = tl.all('IMPACT', 'frame');
    for (var i = F.length - 1; i >= 0; i--) { var f = F[i], a = t - f.t; if (a < 0) continue; var n = (f.params.n || 2) * 33, inv = (f.params.inv || 0) * 33;
      if (a < n + inv) { if (f.params.demoted) o.outline = { col: f.params.b, a: 1 - a / (n + inv) }; else o.frame = { a: a < n ? f.params.a : f.params.b, b: a < n ? f.params.b : f.params.a, k: f }; break; } }
    var L = tl.all('IMPACT', 'flash');
    for (i = L.length - 1; i >= 0; i--) { var l = L[i], a2 = t - l.t, ms = l.params.ms || 200; if (a2 >= 0 && a2 < ms) { o.flash = { col: l.params.col, a: Math.min(0.45, l.params.a || 0.4) * (1 - a2 / ms) }; break; } }
    var O = tl.all('IMPACT', 'outline');
    for (i = O.length - 1; i >= 0; i--) { var q = O[i], a3 = t - q.t, ms3 = q.params.ms || 160; if (a3 >= 0 && a3 < ms3) { o.outline = { col: q.params.col, a: 1 - a3 / ms3 }; break; } }
    return o;
  };
})();
