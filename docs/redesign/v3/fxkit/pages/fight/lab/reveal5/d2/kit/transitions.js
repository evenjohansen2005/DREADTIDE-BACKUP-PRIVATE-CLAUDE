/* REVEALKIT TRANSITIONS (D2): the vocabulary of big moments.
   SHATTER (D2's black screen): the frame FREEZES, drains to grey (3 frames), cracks run across it like glass (300 ms), then the pieces fall away
            into the dark, tumbling, each still holding its piece of the frozen world. Then BLACK.
   OPEN-SHATTER (D2's way back): one teal pixel, a 1-px line (the sea line), teal cracks run out from the line through the black,
            and the BLACK itself shatters and falls away: behind it is the other world (the maelstrom).
   EYELID (D1's, kept as a switch): the line splits top and bottom like an eye opening.
   BLACKOUT (the slot machines' puchun): the picture collapses to a horizontal line with a star flash, then black.
   Beats (k = 'trans'): shatter over d (~1,100) | black over d | open {style: 'shatter'|'eyelid'} over d (~1,000) | blackout over d (~400)
   RK.TRANS = { SHARDS, shatterOut(g, frozen, a, seed), openIn(g, a, style, next), blackout(g, frozen, a) } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R;
  /* the shard pattern: radial cracks from an impact point and three rings -> quads */
  function shards(cx, cy, seed) { var n = 11, rings = [0, 120, 300, 620, 1400], angs = [], out = [], i, j;
    for (i = 0; i < n; i++) angs.push((i + (U.hash(i, seed) - 0.5) * 0.6) / n * Math.PI * 2);
    for (j = 0; j < rings.length - 1; j++) for (i = 0; i < n; i++) { var a0 = angs[i], a1 = angs[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0), r0 = rings[j] * (1 + (U.hash(i, j + seed) - 0.5) * 0.3), r1 = rings[j + 1] * (1 + (U.hash(i + 1, j + seed) - 0.5) * 0.3);
      var pts = j === 0 ? [[cx, cy], [cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1], [cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1]] : [[cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0], [cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1], [cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1], [cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0]];
      var mx = 0, my = 0; pts.forEach(function (p) { mx += p[0]; my += p[1]; }); out.push({ pts: pts, cx: mx / pts.length, cy: my / pts.length, ring: j, i: i }); }
    return { list: out, angs: angs, rings: rings }; }
  var SH = {};
  function getShards(cx, cy, seed) { var k = cx + '|' + cy + '|' + seed; return SH[k] || (SH[k] = shards(cx, cy, seed)); }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function cracks(g, P, u, col, w) { var cx = P.list[0].pts[0][0], cy = P.list[0].pts[0][1]; P.angs.forEach(function (a, i) { var L = 1400 * U.clamp(u * 1.3 - U.hash(i, 3) * 0.3, 0, 1), pts = [[cx, cy]]; for (var s = 1; s <= 8; s++) { var r = L * s / 8; pts.push([cx + Math.cos(a + (U.hash(i, s) - 0.5) * 0.08) * r, cy + Math.sin(a + (U.hash(i, s) - 0.5) * 0.08) * r]); } U.ppath(g, pts, w, col, 2); });
    P.rings.slice(1, 4).forEach(function (r, j) { if (u < 0.35 + j * 0.2) return; for (var i = 0; i < P.angs.length; i++) { var a0 = P.angs[i], a1 = P.angs[(i + 1) % P.angs.length] + (i === P.angs.length - 1 ? Math.PI * 2 : 0); U.pline(g, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, w, col, 2); } }); }
  /* a = ms since the shatter began; frozen = the frozen frame (1280x720 canvas) */
  function shatterOut(g, frozen, a, seed, cx, cy) {
    cx = cx || 640; cy = cy || 400; var P = getShards(cx, cy, seed || 5);
    if (a < 400) { g.drawImage(frozen, 0, 0); if (a >= 0) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.globalAlpha = U.step3(a / 100); g.fillRect(0, 0, 1280, 720); g.restore(); g.save(); g.globalAlpha = U.step3(a / 100) * 0.25; g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720); g.restore(); }
      if (a > 100) { var u = (a - 100) / 300; cracks(g, P, u, '#000000', 6); cracks(g, P, u, '#E8E8F0', 2); } return; }
    g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720);
    var f = (a - 400) / 1000; /* shards fall: inner ones first, each tumbles, shrinks a little and darkens */
    P.list.forEach(function (s, k) { var delay = s.ring * 0.08 + U.hash(k, 9) * 0.12, u = U.clamp((f - delay) / 0.7, 0, 1); if (u >= 1) return;
      var dx = (s.cx - cx) * 0.25 * u + (U.hash(k, 1) - 0.5) * 120 * u, dy = 900 * u * u + (s.cy - cy) * 0.2 * u, rot = (U.hash(k, 2) - 0.5) * 2.4 * u, sc = 1 - 0.35 * u;
      g.save(); g.translate(s.cx + dx, s.cy + dy); g.rotate(rot); g.scale(sc, sc); g.translate(-s.cx, -s.cy); poly(g, s.pts); g.save(); g.clip(); g.drawImage(frozen, 0, 0);
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, 1280, 720); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(0,0,0,' + (0.25 + u * 0.6).toFixed(3) + ')'; g.fillRect(0, 0, 1280, 720); g.restore();
      g.strokeStyle = '#E8E8F0'; g.lineWidth = 2; poly(g, s.pts); g.stroke(); g.restore(); });
  }
  /* the way back. a = ms since the open began. next(g) draws the other world. pixel 0-300, line 300-520, then the open (520-1000) */
  function openIn(g, a, style, next, seed) {
    g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720);
    if (a < 0) return;
    if (a < 300) { U.rect(g, 638, 358, 4, 4, '#19D3C5'); if (a > 150) { U.rect(g, 636, 360, 8, 2, U.rgba('#19D3C5', 0.5)); } return; }
    if (a < 520) { var w = 1280 * U.eo((a - 300) / 220); U.rect(g, U.snap(640 - w / 2, 2), 358, U.snap(w, 2), 4, '#19D3C5'); U.rect(g, U.snap(640 - w / 4, 2), 358, U.snap(w / 2, 2), 4, '#E8FFF9'); return; }
    var u = (a - 520) / 480;
    if (style === 'eyelid') { var h = 360 * U.eio(u); g.save(); g.beginPath(); g.rect(0, R(360 - h), 1280, R(h * 2)); g.clip(); next(g); g.restore(); U.rect(g, 0, U.snap(358 - h, 2), 1280, 4, '#19D3C5'); U.rect(g, 0, U.snap(358 + h, 2), 1280, 4, '#19D3C5'); return; }
    /* OPEN-SHATTER: teal cracks race out from the line, then the black shards fall away revealing the other world */
    var P = getShards(640, 360, (seed || 9) + 3);
    if (u < 0.35) { U.rect(g, 0, 358, 1280, 4, '#19D3C5'); cracks(g, P, u / 0.35, '#19D3C5', 4); cracks(g, P, u / 0.35, '#E8FFF9', 2); return; }
    next(g); var f = (u - 0.35) / 0.65;
    P.list.forEach(function (s, k) { var delay = s.ring * 0.1 + U.hash(k, 4) * 0.1, uu = U.clamp((f - delay) / 0.6, 0, 1); if (uu >= 1) return; var dx = (s.cx - 640) * 0.6 * uu, dy = (s.cy - 360) * 0.6 * uu + 300 * uu * uu, rot = (U.hash(k, 5) - 0.5) * 2 * uu, sc = 1 - 0.5 * uu;
      g.save(); g.translate(s.cx + dx, s.cy + dy); g.rotate(rot); g.scale(sc, sc); g.translate(-s.cx, -s.cy); poly(g, s.pts); g.fillStyle = '#000000'; g.fill(); g.strokeStyle = '#19D3C5'; g.lineWidth = 4; g.stroke(); g.restore(); });
  }
  function blackout(g, frozen, a) { var u = U.clamp(a / 300, 0, 1), h = 720 * (1 - U.ei(u)); g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720); if (h > 4) g.drawImage(frozen, 0, R(360 - h / 2), 1280, R(h)); else { var s = a < 400 ? 1 - (a - 300) / 100 : 0; if (s > 0) { U.rect(g, 0, 358, 1280, 4, '#19D3C5'); U.wedge(g, 640, 360, 0, 0.05, 0, 200 * s, '#E8FFF9'); U.wedge(g, 640, 360, Math.PI, 0.05, 0, 200 * s, '#E8FFF9'); } } }
  RK.TRANS = { shatterOut: shatterOut, openIn: openIn, blackout: blackout };
})();
