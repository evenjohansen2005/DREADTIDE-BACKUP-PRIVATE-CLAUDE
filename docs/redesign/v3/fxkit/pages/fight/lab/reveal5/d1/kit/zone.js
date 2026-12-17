/* REVEALKIT / ZONE: palette worlds. D1 THE BLUEPRINT, brief 140.
   The deck's four 640x360 layers (sky+sea, the far ship, our mast, the deck) are recoloured ONCE per zone by a gradient map
   (luminance -> the zone's stepped ramp), so a zone is a whole new light on the same world, in hard pixels.
   Zones: dusk (as drawn), night (the dead-calm black mirror before the kraken), gold (LEGENDARY's golden hour),
          blood (MYTHICAL's blood night), abyss (after CALAMITY: the teal-lit sea).
   A zone change is 3 HARD STEPS (the new zone laid over the old at 1/3, 2/3, 1), never a smooth fade.
   Beats: 'ZONE','set' { zone, ms }  (ms = the whole 3-step change).  TILT: blood (and abyss) have a pre-drawn 6-degree tilted version.
   RK.ZONE.bake(images) once;  RK.ZONE.at(tl, t) -> { from, to, step (0..3) };  RK.ZONE.layer(g, name, z, tilt, dx, dy) draws one layer at 2x. */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var ZONE = RK.ZONE = {};
  var RAMPS = {
    night: { r: ['#03050C', '#070C18', '#0E1628', '#18243E', '#2A3C5C', '#5A7498'], k: { sky: 0.92, ship: 0.85, us: 0.8, deck: 0.72 } },
    gold: { r: ['#2A0E06', '#5E2410', '#A44A18', '#E08A2A', '#FFC85A', '#FFF0B8'], k: { sky: 0.82, ship: 0.6, us: 0.55, deck: 0.5 } },
    blood: { r: ['#060104', '#1E040C', '#420816', '#701024', '#A41C30', '#E8505A'], k: { sky: 0.95, ship: 0.88, us: 0.84, deck: 0.78 } },
    abyss: { r: ['#020610', '#061428', '#0A2438', '#0E3E4E', '#167C7C', '#7AE6D6'], k: { sky: 0.85, ship: 0.7, us: 0.66, deck: 0.58 } }
  };
  ZONE.RAMPS = RAMPS;
  var L = { dusk: {} }, TILT = {}, LAYERS = ['sky', 'ship', 'us', 'deck'];
  function gmap(img, ramp, k) {
    var c = U.canvas(img.width, img.height, true); c.g.drawImage(img, 0, 0);
    var id = c.g.getImageData(0, 0, c.width, c.height), d = id.data, rr = ramp.map(U.hexRGB), n = rr.length;
    for (var i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; var lum = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255, j = Math.min(n - 1, Math.floor(Math.pow(lum, 0.8) * n * 1.08)), q = rr[j];
      d[i] = R(d[i] + (q[0] - d[i]) * k); d[i + 1] = R(d[i + 1] + (q[1] - d[i + 1]) * k); d[i + 2] = R(d[i + 2] + (q[2] - d[i + 2]) * k); }
    c.g.putImageData(id, 0, 0); return c;
  }
  function tilted(img, deg) {
    var c = U.canvas(img.width, img.height), g = c.g; g.save(); g.translate(320, 300); g.rotate(deg * Math.PI / 180); g.scale(1.14, 1.14); g.translate(-320, -300); g.drawImage(img, 0, 0); g.restore(); return c;
  }
  ZONE.bake = function (imgs) {
    LAYERS.forEach(function (n) { L.dusk[n] = imgs[n]; });
    Object.keys(RAMPS).forEach(function (z) { L[z] = {}; LAYERS.forEach(function (n) { L[z][n] = gmap(imgs[n], RAMPS[z].r, RAMPS[z].k[n]); }); });
    ['blood', 'abyss'].forEach(function (z) { TILT[z] = {}; LAYERS.forEach(function (n) { TILT[z][n] = tilted(L[z][n], -6); }); });
  };
  ZONE.at = function (tl, t) {
    var S = tl.all('ZONE', 'set'), from = 'dusk', to = 'dusk', step = 3;
    for (var i = 0; i < S.length; i++) { var s = S[i]; if (s.t > t) break; from = to; to = s.params.zone; var u = (t - s.t) / Math.max(1, s.params.ms || 300); step = u >= 1 ? 3 : Math.floor(u * 3) + 1; if (step >= 3) from = to; }
    return { from: from, to: to, step: step };
  };
  /* one layer through the zone state: the old zone, then the new one in hard alpha steps; dx/dy = parallax offset (screen px) */
  /* the artists' zone layers (revealkit-art/world) replace the gradient-mapped ones when they exist: gold = golden_sky + golden_deck
     (ship, deck and mast in one picture), blood = blood_sky + blood_deck (+ their pre-drawn 6-degree tilted versions) */
  var ART = { gold: { sky: 'golden_sky', deck: 'golden_deck', ship: null, us: null }, blood: { sky: 'blood_sky', deck: 'blood_deck', ship: null, us: null } };
  function pickOf(zn, name, tilt) {
    var A = ART[zn]; if (A && name in A && RK.ART.has('world', A.sky)) { var nm = A[name]; if (nm === null) return null; var c = tilt ? RK.ART.canvas('world', nm + '_tilt', 0) : null; return c || RK.ART.canvas('world', nm, 0); }
    return (tilt && TILT[zn]) ? TILT[zn][name] : L[zn][name];
  }
  ZONE.usesArt = function (zn) { return !!(ART[zn] && RK.ART.has('world', ART[zn].sky)); };
  ZONE.layer = function (g, name, z, tilt, dx, dy) {
    var a = pickOf(z.from, name, tilt), b = pickOf(z.to, name, tilt), x = R((dx || 0) / 2) * 2, y = R((dy || 0) / 2) * 2;
    g.imageSmoothingEnabled = false;
    if (z.step >= 3 || z.from === z.to) { if (b) g.drawImage(b, x, y, 1280, 720); return; }
    if (a) g.drawImage(a, x, y, 1280, 720); if (b) { g.save(); g.globalAlpha = z.step / 3; g.drawImage(b, x, y, 1280, 720); g.restore(); }
    else if (a) { /* the new zone has no such layer (it is inside its deck picture): this one leaves in the same 3 steps */ g.save(); g.globalCompositeOperation = 'destination-out'; g.restore(); }
  };
  ZONE.raw = function (zn, name) { return L[zn][name]; };
})();
