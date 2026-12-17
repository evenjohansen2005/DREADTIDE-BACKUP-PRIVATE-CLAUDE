/* REVEALKIT ZONE (d3): palette worlds. Each deck layer (sky, ship, us, deck: 640x360) is re-coloured ONCE at load into every zone
   (one getImageData per layer per zone, never per frame), and a zone change crossfades in 3 HARD steps (the pixel way, no smooth fade).
   Zones: dusk (as drawn), gold (LEGENDARY golden hour), drain (the gold drains out: MYTHICAL's charge), blood (MYTHICAL blood night),
          teal (after CALAMITY: the afterglow, the sea stays teal), night (the KRAKEN'S delivery: dead calm black water).
   Beats (m: 'zone'): set { z } (d = the change time, default 300 ms)
   RK.ZONE.bake(imgs)                       imgs = { sky, ship, us, deck } loaded images
   RK.ZONE.layer(g, name, plan, t, dx, dy)  draws one layer in the current zone (3-step crossfade during a change)
   RK.ZONE.current(plan, t) -> zone name
   RK.ZONE.ZONES                            the list */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U;
  var ZONES = ['dusk', 'gold', 'drain', 'blood', 'teal', 'night'];
  var BAKED = {};
  function hx(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function ramp(stops) { stops = stops.map(hx); return function (l) { var f = U.clamp(l, 0, 0.9999) * (stops.length - 1), i = Math.floor(f), u = f - i; u = u < 0.5 ? 0 : 1; var a = stops[i], b = stops[Math.min(stops.length - 1, i + 1)]; return [U.lerp(a[0], b[0], u), U.lerp(a[1], b[1], u), U.lerp(a[2], b[2], u)]; }; }
  var RAMPS = {
    gold: ramp(['#2A1404', '#6A3A0E', '#B0661A', '#E0A040', '#FFD27A', '#FFF0C0']),
    drain: ramp(['#0A0C14', '#1E2434', '#363E52', '#566078', '#8A92A6']),
    blood: ramp(['#050108', '#12030A', '#260612', '#44081A', '#7A0E2A', '#C8204A']),
    teal: ramp(['#050A16', '#0B1026', '#0E3A4A', '#147A80', '#19D3C5', '#C8FFF4']),
    night: ramp(['#020308', '#070A16', '#10162A', '#1E2840', '#3A4660'])
  };
  var MIX = { gold: 0.62, drain: 0.78, blood: 0.84, teal: 0.45, night: 0.8 };
  function recolor(img, z) {
    var c = RK.P.canvas(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    if (z === 'dusk') return c;
    var id = g.getImageData(0, 0, c.width, c.height), d = id.data, rf = RAMPS[z], m = MIX[z];
    for (var i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue; var l = (0.3 * d[i] + 0.55 * d[i + 1] + 0.15 * d[i + 2]) / 255;
      if (z === 'gold') l = Math.min(1, l * 1.18 + 0.04); if (z === 'drain' || z === 'night') l *= 0.85; if (z === 'blood') l *= 0.8;
      var q = Math.round(l * 7) / 7, o = rf(q);
      d[i] = U.lerp(d[i], o[0], m); d[i + 1] = U.lerp(d[i + 1], o[1], m); d[i + 2] = U.lerp(d[i + 2], o[2], m);
    }
    g.putImageData(id, 0, 0); return c;
  }
  function bake(imgs) {
    Object.keys(imgs).forEach(function (name) { BAKED[name] = {}; ZONES.forEach(function (z) { BAKED[name][z] = recolor(imgs[name], z); }); });
  }
  function current(plan, t) { var s = plan.last(t, 'zone', 'set'); return s ? s.b.p.z : 'dusk'; }
  function prevOf(plan, b) { var p = 'dusk'; plan.all('zone', 'set').forEach(function (o) { if (o.t < b.t) p = o.p.z; }); return p; }
  function layer(g, name, plan, t, dx, dy) {
    var L = BAKED[name]; if (!L) return; dx = dx || 0; dy = dy || 0;
    var s = plan.last(t, 'zone', 'set'), z = s ? s.b.p.z : 'dusk';
    g.imageSmoothingEnabled = false;
    if (s && s.age < s.b.d) {
      var from = prevOf(plan, s.b), step = Math.floor(s.age / s.b.d * 3);   // 0, 1, 2: three hard steps
      g.drawImage(L[from], dx, dy);
      g.globalAlpha = [0.34, 0.67, 1][step]; g.drawImage(L[z], dx, dy); g.globalAlpha = 1;
    } else g.drawImage(L[z], dx, dy);
  }
  /* one baked layer in one zone (no crossfade) */
  function ZL(g, name, z) { var L = BAKED[name]; if (L) g.drawImage(L[z] || L.dusk, 0, 0); }
  RK.ZONE = { ZL: ZL, ZONES: ZONES, bake: bake, layer: layer, current: current, BAKED: BAKED };
})();
