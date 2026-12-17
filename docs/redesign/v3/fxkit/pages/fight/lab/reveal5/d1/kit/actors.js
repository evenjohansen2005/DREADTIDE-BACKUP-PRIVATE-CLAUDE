/* REVEALKIT / ACTORS: creatures that ENTER, ACT and EXIT. Nothing is "there at all times" (his 182 on the tentacle). D1, brief 140.
   Beats on module 'ACTORS' (omens need params.certain === true: THE RATCHET, enforced by TIMELINE):
     shoal   { kind: 'gold'|'red'|'plain', ms, certain }   20-30 chunky fish in 3 rows at 3 speeds stream across the sea behind the rail
     shadow  { ms, certain }                            the kraken's GIANT SHADOW glides under the (red) shoal
     flee    { ms, certain }                            the fish FLEE the other way, fast; then the sea is EMPTY and still (before CALAMITY)
     eye     { ms, col }                                the kraken's eye opens in the risen sea wall (closed, opening, open, glint, closing)
     arms    { ms }                                     two arms rise at the screen sides, framing the scene; they sink at the end
     deliver { ms, to: [x, y] }                         KRAKEN'S delivery: far eye opens, an arm rises with the chest curled in its tip,
                                                        swings over the rail, sets it down gently, slides back, sinks; the eye closes (a bow)
     gulls   { ms }                                     gulls flee the mast (look-ahead)
   The artists' art replaces the placeholders by name (creatures: 'fish_plain', 'fish_gold', 'fish_red', 'kraken_eye', 'kraken_arm', 'kraken_shadow').
   RK.ACTORS.draw(g, tl, t, layer): layer 'sea' (behind the ship and rail), 'front' (over the deck: arms, delivery arm).
   RK.ACTORS.presence(tl, t) -> names of actors on screen now (the presence log for the tests). */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var A = RK.ACTORS = {};
  var FISH = { plain: ['#0E1628', '#3A5480', '#6A8CB8', '#B8D0E8'], gold: ['#3A1C04', '#C8860E', '#FFD23C', '#FFF6B0'], red: ['#1E0208', '#7A0A24', '#D01A44', '#FF8AA0'] };
  var FC = {};
  function fish(kind, f) {   // 9 x 5 art px, two tail frames
    var key = kind + f; if (FC[key]) return FC[key]; var P = FISH[kind], c = U.canvas(11, 7), g = c.g;
    var body = ['..####...', '.######.#', '########.', '.######.#', '..####...'], body2 = ['..####...', '.######..', '#########', '.######..', '..####...'], B = f ? body2 : body;
    for (var y = 0; y < 5; y++) for (var x = 0; x < 9; x++) if (B[y][x] === '#') { g.fillStyle = y === 0 || (y === 1 && x < 3) ? P[3] : y >= 3 ? P[1] : P[2]; g.fillRect(x + 1, y + 1, 1, 1); }
    var o = U.outline(c, P[0], 1), out = U.canvas(13, 9); out.g.drawImage(o, 0, 0); out.g.drawImage(c, 1, 1); out.g.fillStyle = P[0]; out.g.fillRect(9, 3, 1, 1);
    return (FC[key] = out);
  }
  function live(tl, act, t, dflt) { var L = tl.all('ACTORS', act), out = [], sh = tl.last('ACTORS', 'shut', t); for (var i = 0; i < L.length; i++) { var b = L[i], ms = b.params.ms || dflt; if (sh && sh.t > b.t && (act === 'eye' || act === 'arms')) ms = Math.min(ms, sh.t - b.t + 400); if (t >= b.t && t < b.t + ms) out.push({ b: b, a: t - b.t, ms: ms, u: (t - b.t) / ms }); } return out; }
  A.presence = function (tl, t) { var n = []; ['shoal', 'shadow', 'flee', 'eye', 'arms', 'deliver', 'gulls'].forEach(function (k) { if (live(tl, k, t, 2000).length) n.push(k); }); return n; };
  /* ---------------- the shoal: 3 rows, 3 speeds, behind the rail (screen y 330..410) */
  function shoal(g, a, ms, kind, dir) {
    var rows = [[338, 0.85, 9], [362, 1.0, 10], [388, 1.2, 9]], k = 4, sp = dir < 0 ? 2.4 : 1;
    rows.forEach(function (rw, j) { for (var i = 0; i < rw[2]; i++) {
      var lag = U.hash(i, j + 3) * 0.45 + j * 0.08, u = (a / ms) * rw[1] * sp * 1.25 - lag; if (u < 0 || u > 1) continue;
      var x = dir > 0 ? U.lerp(-80, 1360, u) : U.lerp(1360, -80, u), y = rw[0] + Math.sin(a / 160 + i * 1.7) * 6 + (U.hash(i, j) - 0.5) * 14;
      var fk = kind === 'plain' ? 'normal' : kind, art = RK.ART.frame('creatures', (j === 0 ? 'fry_' : 'fish_') + fk + '_swim', Math.floor(a / 100 + i));
      if (art) { RK.ART.draw(g, art, x, y, 2, dir < 0); if (kind !== 'plain' && (i + Math.floor(a / 90)) % 6 === 0) { var sp2 = RK.ART.frame('creatures', 'sparkle_' + fk, Math.floor(a / 60) % 4); if (sp2) RK.ART.draw(g, sp2, x + 10, y - 12, 2); } continue; }
      var f = fish(kind, Math.floor(a / 120 + i) % 2), kk = k - (j === 0 ? 1 : 0); g.save(); if (dir < 0) { g.translate(R(x), 0); g.scale(-1, 1); x = 0; } g.drawImage(f, R(x - 6 * kk), R(y - 4 * kk), 13 * kk, 9 * kk); g.restore();
      if (kind === 'gold' && (i + Math.floor(a / 100)) % 5 === 0) U.px(g, x + 16, y - 8, 4, '#FFF6B0');
    } });
  }
  function shadow(g, a, ms) {
    var u = a / ms, x = U.lerp(-500, 1700, u), y = 392, al = Math.sin(Math.PI * u) * 0.75;
    var art = RK.ART.frame('creatures', 'kraken_shadow', Math.floor(a / 160)); if (art) { RK.ART.draw(g, art, U.lerp(1800, -520, u), 388, 2); return; }
    g.fillStyle = U.rgba('#05010A', al);
    for (var i = -40; i <= 40; i++) { var w = Math.sqrt(1 - (i / 40) * (i / 40)) * 34; g.fillRect(R((x + i * 8) / 4) * 4, R((y - w) / 4) * 4, 8, R(w * 2 / 4) * 4); }
    for (var arm = 0; arm < 5; arm++) { var ax = x - 300 - arm * 20, ay = y + (arm - 2) * 10; for (var s = 0; s < 20; s++) { var sx = ax - s * 18, sy = ay + Math.sin(a / 300 + s * 0.4 + arm) * 10, w2 = 14 - s * 0.6; if (w2 > 0) g.fillRect(R(sx / 4) * 4, R((sy - w2 / 2) / 4) * 4, 16, R(w2 / 4) * 4 + 4); } }
  }
  /* ---------------- the kraken's eye in the sea wall (placeholder until creatures/kraken_eye lands) */
  function eye(g, a, ms, col) {
    var open = a < 500 ? U.eo(a / 500) : a > ms - 600 ? 1 - U.eio((a - (ms - 600)) / 600) : 1, cx = 640, cy = 236, rx = 150, ry = 70 * open;
    /* the artists' sequence: 0 (300) 1 (250) 2 (120) 3 hold, 4 a glint now and then, closing 5 (150) 1 (100) 0 */
    var fi = a < 300 ? 0 : a < 550 ? 1 : a < 670 ? 2 : 3; if (fi === 3 && (a - 670) % 1800 > 1700) fi = 4; var cl = ms - a; if (cl < 400) fi = cl < 150 ? 0 : cl < 250 ? 1 : 5;
    var fr = RK.ART.frame('creatures', 'kraken_eye', fi);
    if (fr) { RK.ART.draw(g, fr, 880, 236, 2); return; }
    if (ry < 3) { U.box(g, cx - rx, cy - 2, rx * 2, 4, '#1E0208', 4); return; }
    var C = col === 'teal' ? ['#04101C', '#0C6C7C', '#19D3C5', '#8EF0E0'] : ['#1E0208', '#7A0A24', '#FF2E63', '#FFB0C0'];
    for (var y = -ry - 8; y <= ry + 8; y += 4) for (var x = -rx - 8; x <= rx + 8; x += 4) {
      var q = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (q > 1.25) continue;
      var c = q > 1 ? C[0] : q > 0.78 ? C[1] : Math.abs(x) < 10 * open + 4 && q < 0.75 ? '#05010A' : (x * x + y * y < 70 * 70 ? C[2] : C[1]);
      if (q <= 0.78 && x * x + y * y < 40 * 40 && Math.abs(x) >= 14) c = C[3];
      g.fillStyle = c; g.fillRect(R(cx + x), R(cy + y), 4, 4);
    }
    U.box(g, cx - 44, cy - ry * 0.55, 12, 12, '#FFFFFF', 4); U.box(g, cx - 28, cy - ry * 0.55 + 12, 4, 4, '#FFFFFF', 4);
  }
  /* ---------------- framing arms (placeholder until creatures/kraken_arm lands) */
  function arm(g, side, a, ms, col) {
    var up = a < 700 ? U.eo(a / 700) : a > ms - 700 ? 1 - U.eio((a - (ms - 700)) / 700) : 1, sx = side < 0 ? 70 : 1210, base = 760, top = U.lerp(780, 140, up);
    var fr = RK.ART.frame('creatures', side < 0 ? 'kraken_arm_left' : 'kraken_arm_right', up < 1 ? (up < 0.5 ? 0 : 1) : 1 + (Math.floor(a / 700) % 2)); if (fr) { RK.ART.draw(g, fr, side < 0 ? 96 : 1184, 724 + R((1 - up) * 640 / 4) * 4, 2); return; }
    var C = col || ['#1E0620', '#5A0A28', '#9A1A40', '#FF6A86'];
    for (var s = 0; s <= 40; s++) { var u = s / 40, y = U.lerp(base, top, u), curl = Math.pow(u, 3) * 140, x = sx - side * (curl + Math.sin(a / 400 + u * 4) * 16 * u), w = U.lerp(64, 14, u);
      U.box(g, x - w / 2 - 4, y - 6, w + 8, 12, C[0], 4); U.box(g, x - w / 2, y - 4, w, 8, C[2], 4); U.box(g, x - w / 2, y - 4, w * 0.3, 8, C[3], 4);
      if (s % 4 === 0 && w > 20) U.box(g, x + side * w * 0.2 - 4, y - 4, 8, 8, '#FFB0C0', 4); }
  }
  /* ---------------- the KRAKEN'S delivery (7 s): eye far out, the arm rises with the chest, sets it down, bows away */
  A.deliverState = function (tl, t) { var d = live(tl, 'deliver', t, 7000)[0]; if (!d) return null; return d; };
  function farEye(g, a) {
    var eo = a < 500 ? 0 : a < 1000 ? U.eo((a - 500) / 500) : a < 4500 ? 1 : a < 5200 ? 1 - U.eio((a - 4500) / 700) : 0; if (eo <= 0) return;
    var ex = 300, ey = 356, rx = 46, ry = 18 * eo;
    for (var y = -ry; y <= ry; y += 2) for (var x = -rx; x <= rx; x += 2) { var q = x * x / (rx * rx) + y * y / (ry * ry + 0.1); if (q > 1) continue; g.fillStyle = q > 0.7 ? '#8A7440' : Math.abs(x) < 4 ? '#03050C' : '#F4E6A8'; g.fillRect(R(ex + x), R(ey + y), 2, 2); }
  }
  function deliver(g, a, ms, to, drawChest) {
    /* 1200-2400 the far eye opens (teal), suckers light under the water */
    var eo = a < 1200 ? 0 : a < 1800 ? U.eo((a - 1200) / 600) : a < 5400 ? 1 : a < 6200 ? 1 - U.eio((a - 5400) / 800) : 0;
    if (eo > 0) { var ex = 980, ey = 328, rx = 46, ry = 18 * eo;
      for (var y = -ry; y <= ry; y += 2) for (var x = -rx; x <= rx; x += 2) { var q = x * x / (rx * rx) + y * y / (ry * ry + 0.1); if (q > 1) continue; g.fillStyle = q > 0.7 ? '#8A7440' : Math.abs(x) < 4 ? '#03050C' : '#F4E6A8'; g.fillRect(R(ex + x), R(ey + y), 2, 2); }
      for (var k = 0; k < 10; k++) { var on = U.clamp((a - 1500 - k * 90) / 200, 0, 1) * eo; if (on <= 0) continue; U.box(g, 720 + k * 34, 352 + Math.sin(k * 0.7) * 10, 6, 4, U.rgba('#E8DCA8', on * 0.8), 2); } }
    /* the arm: rises 3000-4000 beside the ship (left of centre), swings over the rail 4000-4800, sets down at 4800, slides back 5400-6200 */
    var rise = U.eo((a - 3000) / 1000), swing = U.eio((a - 4000) / 800), back = U.eio((a - 5400) / 800);
    if (a < 3000 || back >= 1) return { chest: false };
    var baseX = 420, baseY = 470, tipX = U.lerp(360, to[0], swing), tipY = U.lerp(U.lerp(560, 200, rise), to[1] - 40, swing);
    if (back > 0) { tipX = U.lerp(to[0] - 60, 300, back); tipY = U.lerp(to[1] - 140, 520, back); }
    var C = ['#1E0620', '#6A1658', '#A82A80', '#DC58A6'];
    for (var s = 0; s <= 36; s++) { var u = s / 36, mx = U.lerp(baseX - 120, tipX, u) - Math.sin(Math.PI * u) * 120, my = U.lerp(baseY + 260, tipY, u) - Math.sin(Math.PI * u) * 160, w = U.lerp(70, 22, u);
      U.box(g, mx - w / 2 - 4, my - 7, w + 8, 14, C[0], 4); U.box(g, mx - w / 2, my - 5, w, 10, C[2], 4); U.box(g, mx - w / 2, my - 5, w * 0.3, 10, C[3], 4);
      if (s % 3 === 0 && w > 26) U.box(g, mx - 4, my + 2, 8, 6, U.rgba('#F4E6A8', 0.4 + 0.6 * Math.max(0, Math.sin(a / 200 - s * 0.4))), 4);
      if (a < 4600 && rise < 1) for (var d = 0; d < 2; d++) U.px(g, mx + (U.hash(s, d) - 0.5) * w, my + 10 + ((a / 3 + s * 13 + d * 40) % 80), 4, U.rgba('#8EF0E0', 0.7)); }
    var holding = a < 4800; if (holding && drawChest) drawChest(tipX, tipY + 40 + (a < 4000 ? 0 : 0));
    return { chest: holding, x: tipX, y: tipY + 40 };
  }
  /* the delivery with the artists' arm: it rises from the sea BEHIND the rail (drawn in the sea layer, so the deck hides its root),
     holds the chest high against the sky, passes it in a gentle arc onto the deck, and sinks */
  function deliverArt(g, a, ms, to, layer, drawChest) {
    a += 900; var fr = RK.ART.frame('creatures', 'kraken_arm_left', a < 3500 ? 0 : a < 5200 ? 1 : 2); if (!fr) return null;
    var rise = U.eo((a - 3000) / 900), sink = U.eio((a - 5300) / 900), ax = 470, base = 760 + R((1 - rise) * 700 / 4) * 4 + R(sink * 700 / 4) * 4, tipX = ax + 56, tipY = base - 500;
    var cx, cy; if (a < 4300) { cx = tipX; cy = tipY; } else { var u = U.eio((a - 4300) / 500); cx = U.lerp(tipX, to[0], u); cy = U.lerp(tipY, to[1], u) - Math.sin(Math.PI * u) * 90; }
    if (layer === 'sea') { if (a >= 3000 && sink < 1) RK.ART.draw(g, fr, ax, base, 2); if (a >= 3450 && a < 4300 && drawChest) drawChest(R(cx / 4) * 4, R(cy / 4) * 4); return null; }   /* rising behind the rail */
    if (a < 4300 || a >= 4800) return { chest: false };
    if (drawChest) drawChest(R(cx / 4) * 4, R(cy / 4) * 4);
    for (var d = 0; d < 6; d++) U.px(g, cx - 40 + d * 16, cy + ((a / 3 + d * 31) % 90), 4, U.rgba('#8EF0E0', 0.6));   /* seawater drips */
    return { chest: true, x: cx, y: cy };
  }
  A.draw = function (g, tl, t, layer, hooks) {
    hooks = hooks || {};
    if (layer === 'sea' && RK.ART.has('creatures', 'kraken_arm_left')) { var dv = live(tl, 'deliver', t, 7000)[0]; if (dv) { farEye(g, dv.a); deliverArt(g, dv.a, dv.ms, dv.b.params.to || [640, 640], 'sea', hooks.chest); } }
    if (layer === 'sea') {
      live(tl, 'shadow', t, 2600).forEach(function (s) { shadow(g, s.a, s.ms); });
      live(tl, 'shoal', t, 1800).forEach(function (s) { shoal(g, s.a, s.ms, s.b.params.kind || 'plain', 1); });
      live(tl, 'flee', t, 900).forEach(function (s) { shoal(g, s.a, s.ms, 'plain', -1); });
      live(tl, 'eye', t, 3000).forEach(function (s) { eye(g, s.a, s.ms, s.b.params.col); });
    }
    if (layer === 'eyeonly') live(tl, 'eye', t, 3000).forEach(function (s) { eye(g, s.a, s.ms, s.b.params.col); });
    if (layer === 'front') {
      live(tl, 'arms', t, 3000).forEach(function (s) { arm(g, -1, s.a, s.ms); arm(g, 1, s.a, s.ms); });
    }
    if (layer === 'deliver') { var d = live(tl, 'deliver', t, 7000)[0]; if (d) { if (RK.ART.has('creatures', 'kraken_arm_left')) { return deliverArt(g, d.a, d.ms, d.b.params.to || [640, 640], 'deliver', hooks.chest); } return deliver(g, d.a, d.ms, d.b.params.to || [640, 640], hooks.chest); } }
    return null;
  };
})();
