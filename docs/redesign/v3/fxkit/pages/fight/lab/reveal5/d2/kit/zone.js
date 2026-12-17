/* REVEALKIT ZONE (D2): palette WORLDS for the sky, the sea and the deck, switched in 3 hard steps (never a smooth fade).
   Uses the artists' world layers (revealkit-art/world, 640x360 at 2x) when present, placeholders otherwise.
   Each zone owns one element only it has: GOLDEN = god-rays from the top-left; DAWN (premium) = a low pink sun; BLOOD = the red moon (48 -> 72 -> 104,
   swapped under flashes), the storm clouds sliding in from both sides, the risen sea wall (3 heights, then heaving), lightning DOWN into the sea, the TILTED world;
   WOOD = the woodblock print; ABYSS = the after-CALAMITY night (teal-ringed moon, a glowing teal sea); STORM = THUNDERSTRUCK clouds.
   Beats (k = 'zone'): set {z} over d | rise {h: 0..3} over d (wall height steps) | moon {size: 48|72|104} | bolt {x, seed, art: 0..2} (~260 ms) | tilt {on}
   RK.ZONE = { sky(g, S, t, o), deck(g, S, t, o), front(g, S, t, o), current(S, t), HZ, RAIL } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, A = RK.ART;
  var HZ = 310, RAIL = 398;
  var SKY = { golden: ['#3A2A5A', '#6A3A5A', '#B0584A', '#E88A3A', '#FFB848', '#FFD878'], dawn: ['#2A2A5A', '#5A4A8A', '#B87AA8', '#F0A0A0', '#FFC8A0', '#FFE8C8'],
    blood: ['#0A0206', '#1A040A', '#2E0610', '#4A0A16', '#6A0E1E', '#3A0A12'], abyss: ['#030614', '#060C20', '#0A1226', '#0B1A30', '#0E2238', '#0B1026'], storm: ['#0E0E1A', '#16162A', '#1E1E36', '#2A2840', '#3A3450', '#2A2440'] };
  var SEA = { golden: ['#7A4A3A', '#B8703A', '#E8A040'], dawn: ['#6A5A8A', '#A87A9A', '#E0A0A0'], blood: ['#2A0408', '#4A0810', '#7A0E1A'], abyss: ['#061A2A', '#0B2A3A', '#0B3A4A'], storm: ['#1A1A2E', '#24243A', '#30304A'] };
  var CACHE = {};
  function bandSky(z) { if (CACHE[z]) return CACHE[z]; var cols = SKY[z], sea = SEA[z]; return (CACHE[z] = U.bake(1280, RAIL, function (g) {
    var bh = HZ / cols.length; for (var i = 0; i < cols.length; i++) { g.fillStyle = cols[i]; g.fillRect(0, R(i * bh / 2) * 2, 1280, R(bh / 2) * 2 + 2); }
    for (i = 1; i < cols.length; i++) { var y = R(i * bh / 2) * 2; g.fillStyle = cols[i]; for (var x = 0; x < 1280; x += 4) g.fillRect(x + ((y / 2) % 2 ? 2 : 0), y - 4, 2, 2); }
    var sh = RAIL - HZ; for (i = 0; i < 3; i++) { g.fillStyle = sea[i]; g.fillRect(0, HZ + R(i * sh / 3 / 2) * 2, 1280, R(sh / 3 / 2) * 2 + 2); }
    var r = U.rng(z.length * 99); g.fillStyle = sea[2]; for (i = 0; i < 40; i++) g.fillRect(R(r() * 640) * 2, HZ + 4 + R(r() * (sh - 10) / 2) * 2, 2 * (3 + R(r() * 8)), 2);
    if (z === 'abyss') { g.fillStyle = '#19D3C5'; for (i = 0; i < 60; i++) g.fillRect(R(r() * 640) * 2, HZ + R(r() * sh / 2) * 2, 2 * (2 + R(r() * 6)), 2); }
    if (z !== 'golden' && z !== 'dawn') { g.fillStyle = z === 'abyss' ? '#8AF0E4' : '#E8C8C8'; g.globalAlpha = 0.6; for (i = 0; i < 50; i++) g.fillRect(R(r() * 640) * 2, R(r() * HZ * 0.6 / 2) * 2, 2, 2); g.globalAlpha = 1; } })); }
  function art(g, name, i, x, y, k, flip) { var f = A.frame('world', name, i) || A.frame('creatures', name, i); if (!f) return false; k = k || 2; g.save(); if (flip) { g.translate(R(x) + f.w * k, 0); g.scale(-1, 1); x = 0; } g.drawImage(f.img, f.sx, f.sy, f.w, f.h, R(x - (flip ? 0 : f.ax * k)), R(y - f.ay * k), f.w * k, f.h * k); g.restore(); return true; }
  function moonP(g, x, y, r, col, ring) { U.pdisc(g, x, y, r + 4, '#140C1C', 2); U.pdisc(g, x, y, r, col, 2); U.pdisc(g, x - r * 0.3, y - r * 0.3, r * 0.45, U.mix(col, '#FFFFFF', 0.35), 2); U.pdisc(g, x + r * 0.25, y + r * 0.2, r * 0.18, U.mix(col, '#000000', 0.25), 2); if (ring) U.pring(g, x, y, r * 1.5, 4, ring, 2); }
  function clouds(g, t, cols, y0, n, sp, seed, a) { var r = U.rng(seed); for (var i = 0; i < n; i++) { var w = 120 + r() * 220, x = ((r() * 1600 + t * sp * (0.5 + r())) % 1700) - 200, y = y0 + r() * 120; g.save(); g.globalAlpha = a; U.rect(g, U.snap(x, 2), U.snap(y, 2), U.snap(w, 2), 18, cols[0]); U.rect(g, U.snap(x + 20, 2), U.snap(y - 12, 2), U.snap(w * 0.6, 2), 14, cols[1]); U.rect(g, U.snap(x + 10, 2), U.snap(y + 18, 2), U.snap(w * 0.8, 2), 6, cols[2]); g.restore(); } }
  function claw(g, x, y, r, hi, dk) { for (var i = 0; i < 4; i++) { var a = Math.PI + i * 0.45, px = x + Math.cos(a) * r * (1 - i * 0.15), py = y + Math.sin(a) * r * 0.6; U.prect(g, px, py, 6, 6, hi); U.prect(g, px + 4, py + 6, 4, 4, dk); } U.prect(g, x - r - 8, y + 2, 10, 6, hi); }
  /* the state of the world at t */
  function state(S, t) {
    var sets = S.of('zone').filter(function (b) { return b.a === 'set' && b.t <= t; }), z = 'dusk', prev = 'dusk', b = null;
    for (var i = 0; i < sets.length; i++) { prev = z; z = sets[i].p.z; b = sets[i]; }
    var u = b ? U.step3((t - b.t) / Math.max(1, b.d)) : 1;
    var rise = 0, rb = S.last('zone', t, 'rise'); if (rb) rise = (t - rb.t) >= rb.d ? rb.p.h : Math.min(rb.p.h, Math.floor((t - rb.t) / Math.max(1, rb.d) * (rb.p.h + 1)));
    if (rb && rb.p.h === 0) rise = 0;
    var mb = S.last('zone', t, 'moon'), moon = mb ? mb.p.size : 48;
    var tb = S.last('zone', t, 'tilt'), tilt = tb ? tb.p.on : 0;
    var wood = S.active('medium', t).filter(function (q) { return q.a === 'wood'; })[0];
    var bset = sets.filter(function (q) { return q.p.z === 'blood'; }).pop();
    var vs = S.last('zone', t, 'vsink'), vsink = vs ? U.clamp((t - vs.t) / Math.max(1, vs.d), 0, 1) : 0; vsink = U.ei(vsink);
    return { z: z, prev: prev, u: u, rise: rise, riseB: rb, moon: moon, tilt: tilt, wood: !!wood, bloodT: bset ? bset.t : null, calm: S.active('zone', t).some(function (q) { return q.a === 'calm'; }), vsink: vsink };
  }
  function skyOf(g, z, t, o, st) {
    var deck = A.deck;
    if (z === 'dusk') { if (deck.sky) g.drawImage(deck.sky, 0, 0, 1280, 720); return; }
    if (z === 'golden' && A.has('world', 'golden_sky')) { art(g, 'golden_sky', 0, 0, 0); return; }
    if (z === 'blood' && A.has('world', 'blood_sky')) { art(g, st.tilt ? 'blood_sky_tilt' : 'blood_sky', 0, 0, 0);
      var mn = 'blood_moon_' + st.moon; if (!st.tilt || true) art(g, mn, 0, 236 * 2, 58 * 2 + (st.tilt ? 22 : 0));
      if (st.bloodT !== null) { var cu = U.eo((t - st.bloodT) / 600); art(g, 'blood_clouds_left', 0, -640 * (1 - cu), 0); art(g, 'blood_clouds_right', 0, 640 * (1 - cu), 0); }
      return; }
    if (z === 'vortex') { vortex(g, t, st); return; }
    if (z === 'abyss' && deck.sky) { g.drawImage(deck.sky, 0, 0, 1280, 720); g.save(); g.globalAlpha = 0.66; g.fillStyle = '#060A1C'; g.fillRect(0, 0, 1280, RAIL); g.restore(); g.save(); g.globalAlpha = 0.5; g.fillStyle = '#0B3A4A'; g.fillRect(0, HZ, 1280, RAIL - HZ); g.restore();
      var r = U.rng(5); for (var i2 = 0; i2 < 50; i2++) U.rect(g, R(r() * 640) * 2, HZ + 4 + R(r() * (RAIL - HZ - 8) / 2) * 2, 2 * (2 + R(r() * 6)), 2, (i2 + Math.floor(t / 300)) % 5 ? '#19D3C5' : '#E8FFF9');
      moonP(g, 930, 110, 40, '#D8F4F0', '#19D3C5'); return; }
    g.drawImage(bandSky(z), 0, 0);
    if (z === 'golden' || z === 'dawn') { var sx = z === 'dawn' ? 980 : 220, sy = z === 'dawn' ? 290 : 60; if (z === 'dawn') { U.pdisc(g, sx, sy, 70, '#FFE8C8', 2); U.pdisc(g, sx, sy, 56, '#FFF4E0', 2); }
      for (var i = 0; i < 7; i++) { var a = (z === 'dawn' ? Math.PI + 0.25 : 0.35) + i * 0.16 + Math.sin(t / 2400 + i) * 0.02; g.save(); g.globalAlpha = 0.16 + 0.06 * (i % 2); U.wedge(g, sx, sy, a, 0.035 + 0.02 * (i % 3), 40, 1400, z === 'dawn' ? '#FFE8E0' : '#FFF4C0'); g.restore(); }
      clouds(g, t, z === 'dawn' ? ['#F0A0B0', '#FFD0C0', '#B87AA8'] : ['#FFB848', '#FFE8A0', '#C86A3A'], 40, 6, 0.004, 31, 0.9); }
    if (z === 'blood') { moonP(g, 930, 120, 44 + (st.moon - 48) / 2, '#E8283C'); clouds(g, t, ['#1A0408', '#2E0810', '#4A0A16'], 20, 9, 0.03, 77, 1); }
    if (z === 'abyss') moonP(g, 930, 110, 46, '#D8F4F0', '#19D3C5');
    if (z === 'storm') clouds(g, t, ['#16162A', '#2A2840', '#0E0E1A'], 10, 10, 0.02, 55, 1);
  }
  /* THE STANDING SEA (CALAMITY's new world, D2): the maelstrom has stood up into a wall of turning water that fills the whole sky; vsink lays it back down */
  function vortex(g, t, st) {
    g.fillStyle = '#060A1C'; g.fillRect(0, 0, 1280, RAIL + 4);
    var sink = st.vsink === undefined ? 0 : st.vsink, sy = 1 - sink, cy = U.lerp(250, HZ, sink), H = 720 * 1.15 * sy, Wd = 1280 * 1.15;
    if (H > 4) { g.save(); g.beginPath(); g.rect(0, 0, 1280, RAIL + 4); g.clip(); var drawn = false;
      [['maelstrom_base', 0], ['maelstrom_ring3', 4], ['maelstrom_ring2', 6], ['maelstrom_ring1', 10], ['maelstrom_ring0', 16]].forEach(function (r) { var f = A.frame('world', r[0], r[1] ? Math.floor(t / 1000 * r[1] * 1.6) % 12 : 0); if (!f) return; drawn = true; g.drawImage(f.img, f.sx, f.sy, f.w, f.h, R(640 - Wd / 2), R(cy - H * (184 / 360)), R(Wd / 2) * 2, R(H / 2) * 2); });
      if (!drawn) for (var k = 8; k >= 1; k--) U.pring(g, 640, cy, k * 70, 10, k % 2 ? '#19D3C5' : '#0B3A4A', 2, 0.55 * sy + 0.05);
      g.restore(); }
    U.rect(g, 0, HZ - 4, 1280, 6, U.rgba('#E8FFF9', 0.6));
  }
  /* the sky, the moon, the clouds and the rain (behind everything) */
  function sky(g, S, t, o) {
    var st = state(S, t); o = o || {};
    if (st.wood) { if (!art(g, 'woodblock_world', Math.floor(t / 250) % 3, 0, 0)) { U.rect(g, 0, 0, 1280, RAIL, RK.BONE); U.pdisc(g, 930, 150, 120, RK.BLOOD, 2); } return st; }
    if (st.u < 1) { skyOf(g, st.prev, t, o, st); g.save(); g.globalAlpha = st.u; skyOf(g, st.z, t, o, st); g.restore(); } else skyOf(g, st.z, t, o, st);
    if (st.z === 'blood') { var tq = Math.floor(t / 66); g.fillStyle = 'rgba(255,180,190,0.3)'; for (var k = 0; k < 60; k++) { var rx = (U.hash(k, 1) * 1400 + tq * 18 * (0.8 + U.hash(k, 2))) % 1400 - 60, ry = (U.hash(k, 3) * 720 + tq * 40) % 720; g.fillRect(U.snap(rx, 2), U.snap(ry, 2), 2, 14); } }
    return st;
  }
  /* the sea wall + the lightning (between the sea creatures and the deck) */
  function wall(g, S, t, o) {
    var st = state(S, t); if (st.wood) return st;
    if (st.z === 'blood' && st.rise > 0) { var risen = st.riseB && t - st.riseB.t > st.riseB.d + 200 && st.rise >= 3;
      if (risen && !st.tilt && A.has('world', 'blood_wall_high_loop')) art(g, 'blood_wall_high_loop', Math.floor(t / 166) % 4, 0, 0);
      else if (!art(g, st.tilt ? 'blood_wall_tilt' : 'blood_wall', Math.min(2, st.rise - 1), 0, 0)) { var h = [0, 60, 120, 170][st.rise]; for (var x = 0; x < 1280; x += 8) { var y = RAIL - h + Math.sin(x / 90 + t / 500) * 14; U.rect(g, x, U.snap(y, 2), 8, RAIL - y + 4, '#3A0610'); U.rect(g, x, U.snap(y + 20, 2), 8, 10, '#6A0E1E'); } } }
    S.active('zone', t).forEach(function (q) { if (q.a !== 'bolt') return; var a = t - q.t, f = Math.floor(a / 33); if (!(f < 3 || (f >= 4 && f < 6))) return; var x = q.p.x;
      if (art(g, 'blood_lightning', q.p.seed % 3, x, 200 * 2, 2, q.p.seed % 2 === 1)) return;
      var pts = [[x + (U.hash(q.p.seed, 0) - 0.5) * 200, 0]]; for (var j = 1; j <= 9; j++) pts.push([pts[j - 1][0] + (U.hash(q.p.seed, j) - 0.5) * 90, j * (HZ + 20) / 9]); U.ppath(g, pts, 10, '#FFC0CE', 2); U.ppath(g, pts, 4, '#FFF4F0', 2); });
    return st;
  }
  /* the deck (re-lit per zone) */
  function deck(g, S, t, o) {
    var st = state(S, t), d = A.deck;
    if (st.wood) { if (!art(g, 'woodblock_deck', 0, 0, 0)) { if (d.us) g.drawImage(U.sil(d.us, RK.WBLACK, 'usk'), 0, 0, 1280, 720); if (d.deck) g.drawImage(U.sil(d.deck, RK.WBLACK, 'dkk'), 0, 0, 1280, 720); } return st; }
    var z = st.u < 1 && st.u < 0.5 ? st.prev : st.z;
    if (z === 'golden' && A.has('world', 'golden_deck')) { art(g, 'golden_deck', 0, 0, 0); art(g, 'golden_rays', [0, 1, 2, 1][Math.floor(t / 250) % 4], 0, 0); return st; }
    if (z === 'blood' && A.has('world', 'blood_deck')) { art(g, st.tilt ? 'blood_deck_tilt' : 'blood_deck', 0, 0, 0); return st; }
    if (d.us) g.drawImage(d.us, 0, 0, 1280, 720); if (d.deck) g.drawImage(d.deck, 0, 0, 1280, 720);
    var light = { golden: ['#FFB848', 0.18], dawn: ['#FFB0A0', 0.16], blood: ['#B3122E', 0.3], storm: ['#0E0E2A', 0.35], abyss: ['#0B2A3A', 0.45], vortex: ['#061A2E', 0.62] }[z];
    if (z === 'vortex') { g.save(); g.globalAlpha = 0.62; g.fillStyle = '#061A2E'; g.fillRect(0, RAIL, 1280, 720 - RAIL); g.restore(); U.rect(g, 0, RAIL, 1280, 4, '#19D3C5'); for (var q = 0; q < 1280; q += 64) U.rect(g, q, RAIL + 4, 32, 2, '#0E8A8A'); return st; }
    if (light) { g.save(); g.globalAlpha = light[1]; g.fillStyle = light[0]; g.fillRect(0, RAIL, 1280, 720 - RAIL); g.restore(); }
    return st;
  }
  RK.ZONE = { sky: sky, wall: wall, deck: deck, state: state, art: art, HZ: HZ, RAIL: RAIL, moon: moonP, claw: claw, current: function (S, t) { return state(S, t).z; }, bandSky: bandSky };
})();
