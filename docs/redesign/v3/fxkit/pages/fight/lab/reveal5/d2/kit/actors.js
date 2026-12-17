/* REVEALKIT ACTORS (D2): creatures that ENTER for a reason, ACT, and EXIT (nothing "there at all times").
   Beats (k = 'act'), each with its own window [t, t+d]; outside it the actor does not exist:
     shoal {kind: 'normal'|'gold'|'red'|'whale'|'flee', dir: 1|-1}   the OMEN: 3 rows of fish at 3 speeds crossing the sea (flee = they race away and the sea goes empty)
     shadow {}                                                     the kraken's giant shadow under the red shoal (MYTHICAL omen)
     eye {col: 'teal'|'red'|'wood', x, y, r, wink, wave}           the kraken's eye opening in the water (enter: opens, act: stares/glints, exit: closes like a bow)
     arms {wood}                                                   two framing arms rising at the screen sides (MYTHICAL witness)
     deliver {}                                                    the KRAKEN'S delivery: an arm as thick as the mast rises, swings over the rail, sets the chest down, sinks
     spout {x}                                                     the DEEP-SEA waterspout
     gulls {dir}                                                   gulls fleeing the mast
   Art: revealkit-art/creatures (kraken_eye_<col>, ...) swaps in by name; placeholders below.
   RK.ACTORS = { draw(g, S, t, layer, tq), deliverTip(S, t) } layer: 'sea' (behind the rail) | 'front' */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, A = RK.ART;
  var FISH = {};
  var PAL = { normal: ['#3A5A7A', '#7AA8C8', '#C8E4F0'], gold: ['#8A4A08', '#FFD23C', '#FFF4B0'], red: ['#3A0610', '#B3122E', '#FF6A7A'], flee: ['#2A3A4A', '#5A7A8A', '#A8C8D8'] };
  function fish(kind, f) { var key = kind + f; if (FISH[key]) return FISH[key]; var c = PAL[kind] || PAL.normal;
    return (FISH[key] = U.bake(11, 6, function (g) { var rows = f ? ['.....##....', '..#####...#', '.#OOOOO#.##', '#OWOOOOO##.', '.#OOOOO#.##', '..#####...#'] : ['....###....', '..#####..#.', '.#OOOOO###.', '#OWOOOOO#..', '.#OOOOO###.', '..#####..#.'];
      rows.forEach(function (r, y) { for (var x = 0; x < 11; x++) { var ch = r[x]; if (ch === '#') { g.fillStyle = '#140C1C'; g.fillRect(x, y, 1, 1); } else if (ch === 'O') { g.fillStyle = y < 3 ? c[2] : c[1]; g.fillRect(x, y, 1, 1); } else if (ch === 'W') { g.fillStyle = '#FFFFFF'; g.fillRect(x, y, 1, 1); } } }); })); }
  function whale(g, x, y, s, f) { U.pdisc(g, x, y, 34 * s, '#140C1C', 2, 0.42); U.pdisc(g, x, y, 32 * s, '#3A5A8A', 2, 0.4); U.pdisc(g, x + 4 * s, y + 6 * s, 22 * s, '#C8D8E8', 2, 0.25); U.prect(g, x - 40 * s, y - 6 * s + (f ? 4 : -4), 12 * s, 12, '#3A5A8A'); U.prect(g, x + 20 * s, y - 4 * s, 4, 4, '#140C1C'); }
  function eye(g, x, y, r, open, col, glint, look) {
    var C = col === 'red' ? ['#3A0610', '#FF2E63', '#FFD23C', '#120408'] : col === 'wood' ? ['#120A0C', '#B3122E', '#EDE3CC', '#120A0C'] : col === 'gold' ? ['#1A1206', '#D8A848', '#FFF0C0', '#140C04'] : ['#0B2A3A', '#19D3C5', '#E8FFF9', '#0B1026'];
    if (A.has('creatures', 'kraken_eye_' + col)) { var fr = A.frame('creatures', 'kraken_eye_' + col, Math.round(open * (A.frame('creatures', 'kraken_eye_' + col, 0).n - 1))); if (fr) { var sc = Math.max(1, Math.round(r * 2 / fr.w)); g.drawImage(fr.img, fr.sx, fr.sy, fr.w, fr.h, R(x - fr.w * sc / 2), R(y - fr.h * sc / 2), fr.w * sc, fr.h * sc); return; } }
    var h = Math.max(0.02, open);
    U.pdisc(g, x, y, r + 12, C[0], 2, 0.55 * h + 0.06); U.pdisc(g, x, y, r, C[1], 2, 0.5 * h); if (h > 0.25) { U.pdisc(g, x + (look || 0), y, r * 0.6, C[2], 2, 0.5 * h); U.rect(g, U.snap(x - 6 + (look || 0), 2), U.snap(y - r * 0.5 * h, 2), 12, U.snap(r * h, 2), C[3]); }
    if (glint && h > 0.5) { U.prect(g, x - r * 0.35, y - r * 0.18, 10, 10, '#FFFFFF'); U.prect(g, x - r * 0.2, y - r * 0.28, 4, 4, '#FFFFFF'); }
    U.rect(g, U.snap(x - r - 14, 2), U.snap(y - r * 0.55 * h - 8, 2), U.snap(r * 2 + 28, 2), 8, C[0]); U.rect(g, U.snap(x - r - 14, 2), U.snap(y + r * 0.55 * h, 2), U.snap(r * 2 + 28, 2), 8, C[0]); }
  /* a tentacle: stacked pixel discs along a curling spine; suckers on the inner side. Returns the tip. */
  function arm(g, x0, y0, len, ang, curl, w, col, cols2, tq) {
    var pts = [], a = ang, x = x0, y = y0, n = 22;
    for (var i = 0; i <= n; i++) { pts.push([x, y, w * (1 - i / n * 0.75)]); a += curl * (i / n) * 0.18 + Math.sin(tq / 400 + i * 0.4) * 0.01; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; }
    pts.forEach(function (p) { U.pdisc(g, p[0], p[1], p[2] + 4, '#140C1C', 2); });
    pts.forEach(function (p) { U.pdisc(g, p[0], p[1], p[2], col, 2); U.pdisc(g, p[0] - p[2] * 0.3, p[1] - p[2] * 0.3, p[2] * 0.45, cols2[0], 2); });
    pts.forEach(function (p, i) { if (i % 2 === 0 && i < n - 2) U.pdisc(g, p[0] + p[2] * 0.45, p[1] + p[2] * 0.35, Math.max(3, p[2] * 0.22), cols2[1], 2); });
    return { x: pts[n][0], y: pts[n][1] };
  }
  /* the delivery arm's pose at u (0..1): rise, swing over the rail, set the chest down, slide back and sink */
  function deliverPose(u) { var len, ang, curl;
    if (u < 0.3) { var e = U.eo(u / 0.3); len = 200 + 380 * e; ang = -Math.PI / 2 - 0.05; curl = -0.6 - 0.5 * e; }
    else if (u < 0.5) { var e2 = U.eio((u - 0.3) / 0.2); len = 580 + 40 * e2; ang = -Math.PI / 2 - 0.05 - 0.55 * e2; curl = -1.1 + 0.2 * e2; }
    else if (u < 0.66) { var e3 = U.eio((u - 0.5) / 0.16); len = 620; ang = -Math.PI / 2 - 0.6 - 0.25 * e3; curl = -0.9 + 0.5 * e3; }
    else { var e4 = U.ei((u - 0.66) / 0.34); len = 620 - 480 * e4; ang = -Math.PI / 2 - 0.85 + 0.8 * e4; curl = -0.4 - 0.5 * e4; }
    return { len: len, ang: ang, curl: curl }; }
  /* an artist's sprite at 2x by its anchor (flip = face left); false if the art has not landed */
  function spr(g, name, i, x, y, flip) { var f = A.frame('creatures', name, i); if (!f) return false; g.save(); g.translate(R(x), R(y)); if (flip) g.scale(-1, 1); g.drawImage(f.img, f.sx, f.sy, f.w, f.h, -f.ax * 2, -f.ay * 2, f.w * 2, f.h * 2); g.restore(); return true; }
  /* the KRAKEN'S delivery with the artist's arm (coil pose): where its root is at u (0..1). The chest rides on top of the curl (root + (-84, -580) at 2x). */
  function deliverRoot(u) { var x, y;
    if (u < 0.3) { var e = U.eo(u / 0.3); x = 980; y = U.lerp(1500, 830, e); }
    else if (u < 0.5) { var e2 = U.eio((u - 0.3) / 0.2); x = U.lerp(980, 724, e2); y = U.lerp(830, 900, e2); }
    else if (u < 0.66) { var e3 = U.eio((u - 0.5) / 0.16); x = 724; y = U.lerp(900, 1180, e3); }
    else { var e4 = U.ei((u - 0.66) / 0.34); x = U.lerp(724, 1120, e4); y = U.lerp(1180, 1700, e4); }
    return { x: x, y: y }; }
  function deliverArt(g, b, t, tq, layer) { var f = A.frame('creatures', 'kraken_arm_right', 2); if (!f) return false; var u = (t - b.t) / b.d, behind = u < 0.3;
    if ((layer === 'sea') !== behind) return true; var r = deliverRoot(u), sw = Math.sin(tq / 400) * 4;
    g.drawImage(f.img, f.sx, f.sy, f.w, f.h, R(r.x - f.ax * 2 + sw), R(r.y - f.ay * 2), f.w * 2, f.h * 2);
    if (u < 0.4) for (var wv = 0; wv < 14; wv++) { var wy = ((tq / 3 + wv * 40) % 300); U.prect(g, r.x - 120 + (wv % 5) * 26, r.y - 560 + wy, 4, 10, U.rgba('#8AF0E4', 1 - wy / 300)); }
    return true; }
  function draw(g, S, t, layer, tq) {
    tq = tq === undefined ? t : tq; var HZ = RK.ZONE.HZ, RAIL = RK.ZONE.RAIL;
    S.active('act', t).forEach(function (b) {
      var a = t - b.t, u = a / Math.max(1, b.d), p = b.p;
      if (layer === 'sea' && b.a === 'shoal') { var kind = p.kind, dir = p.dir || 1, fl = Math.floor(tq / 120) % 2;
        if (kind === 'whale') { for (var w = 0; w < 3; w++) { var wx = dir > 0 ? U.lerp(-260 - w * 260, 1600, u) : U.lerp(1600 + w * 260, -260, u), wy = HZ + 30 + w * 14, blow = Math.floor(tq / 700 + w) % 4 === 0;
            if (!spr(g, blow ? 'whale_gold_blow' : 'whale_gold_swim', blow ? 0 : Math.floor(tq / 330) % 2, wx, wy, dir < 0)) whale(g, wx, wy, 1 + w * 0.2, fl); } return; }
        var fk = kind === 'flee' ? 'normal' : kind, n = kind === 'flee' ? 14 : 10;
        for (var row = 0; row < 3; row++) for (var i = 0; i < n; i++) { var spd = kind === 'flee' ? 2.2 + row * 0.5 : 0.9 + row * 0.25, off = U.hash(i, row) * 500 + i * 100, x = dir > 0 ? -300 + (u * 1900 * spd) - off : 1580 - (u * 1900 * spd) + off, y = HZ + 14 + row * 26 + Math.sin(i + tq / 200) * 3;
          if (x < -40 || x > 1320) continue; var nm = (row === 0 ? 'fry_' : 'fish_') + fk + '_swim';
          if (!spr(g, nm, (fl + i) % 2, x, y, dir < 0)) { var f = fish(kind, (fl + i) % 2); g.save(); if (dir < 0) { g.translate(R(x) + 22, 0); g.scale(-1, 1); g.drawImage(f, 0, U.snap(y, 2), 22, 12); } else g.drawImage(f, U.snap(x, 2), U.snap(y, 2), 22, 12); g.restore(); }
          if (kind !== 'normal' && kind !== 'flee' && (i * 3 + Math.floor(tq / 83)) % 9 === 0) spr(g, 'sparkle_' + kind, Math.floor(tq / 83) % 4, x + 6, y - 14, false); } }
      if (layer === 'sea' && b.a === 'shadow') { var sx = U.lerp(1560, -420, u); if (!spr(g, 'kraken_shadow', Math.floor(tq / 166) % 4, sx, HZ + 50, false)) { g.save(); g.globalAlpha = 0.6 * Math.sin(u * Math.PI); U.pdisc(g, sx, HZ + 52, 280, '#120206', 4, 0.15); g.restore(); } }
      if (layer === 'eye' && b.a === 'eye') { var op = a < 600 ? U.eo(a / 600) : a > b.d - 700 ? 1 - U.eio((a - b.d + 700) / 700) : 1; var wink = p.wink && a > b.d - 1700 && a < b.d - 1300;
        if (p.col !== 'teal' && p.col !== 'gold' && A.has('creatures', 'kraken_eye')) { var fi = a < 160 ? 0 : a < 330 ? 1 : a < 520 ? 2 : a > b.d - 260 ? 0 : a > b.d - 560 ? 5 : wink ? (a < b.d - 1500 ? 5 : 0) : ((a - 520) % 1300 < 160 ? 4 : 3);
          var f2 = A.frame('creatures', 'kraken_eye', fi); if (f2) { var im = p.col === 'wood' && RK.WOODNOW ? RK.woodOf(f2.img, 'eyesheet') : f2.img; g.drawImage(im, f2.sx, f2.sy, f2.w, f2.h, R(p.x - f2.ax * 2), R(p.y - f2.ay * 2), f2.w * 2, f2.h * 2); } return; }
        var rise = Math.min(1, a / 500) * (a > b.d - 400 ? Math.max(0, 1 - (a - b.d + 400) / 400) : 1); if (wink) op = Math.max(0.05, 1 - Math.sin((a - b.d + 1700) / 400 * Math.PI));
        if (p.wave) { var wc = p.col === 'red' ? ['#3A0610', '#6A0E1E', '#FF6A7A'] : p.col === 'wood' ? [RK.WBLACK, '#3A0A0E', RK.BONE] : ['#061A2A', '#0B3A4A', '#8AF0E4']; U.pdisc(g, p.x, p.y + 30, p.r * 2.6 * rise, wc[0], 4, 0.55); U.pdisc(g, p.x, p.y + 40, p.r * 2.1 * rise, wc[1], 4, 0.45); for (var c2 = 0; c2 < 6; c2++) RK.ZONE.claw(g, p.x - p.r * 2.2 + c2 * p.r * 0.9, p.y - p.r * 0.95 * rise + Math.abs(c2 - 2.5) * 16, 30, wc[2], wc[0]); }
        eye(g, p.x, p.y, p.r, op * rise, p.col, Math.floor(tq / 900) % 3 === 0, Math.sin(tq / 1300) * p.r * 0.15);
        if ((p.col === 'teal' || p.col === 'gold') && a > 400) for (var sk = 0; sk < 7; sk++) { var su = U.clamp((a - 600 - sk * 150) / 300, 0, 1); if (su > 0) U.pdisc(g, p.x - 380 + sk * 120, HZ + 40 + Math.sin(sk) * 10, 6 * su, U.rgba(p.col === 'gold' ? '#E8C060' : '#19D3C5', su * (a > b.d - 500 ? Math.max(0, (b.d - a) / 500) : 1)), 2, 0.6); } }
      if (layer === 'arms' && b.a === 'arms') { var up = a < 900 ? U.eo(a / 900) : a > b.d - 800 ? 1 - U.eio((a - b.d + 800) / 800) : 1, pose = a < 700 ? 0 : a < 1600 ? 1 : 2;
        if (A.has('creatures', 'kraken_arm_left')) { [['kraken_arm_left', p.xl || 56], ['kraken_arm_right', p.xr || 1224]].forEach(function (q) { var f3 = A.frame('creatures', q[0], pose); var im3 = p.wood && RK.WOODNOW ? RK.woodOf(f3.img, 'armsheet') : f3.img; g.drawImage(im3, f3.sx, f3.sy, f3.w, f3.h, R(q[1] - f3.ax * 2), R((p.yb || 760) + (1 - up) * 680 - f3.ay * 2 + Math.sin(tq / 500 + q[1]) * 4), f3.w * 2, f3.h * 2); }); return; }
        var col = p.wood ? RK.WBLACK : '#6A1A3A', c2b = p.wood ? [RK.BLOOD, RK.BONE] : ['#A8345A', '#FFC0CE'];
        arm(g, 90, RAIL + 60 + (1 - up) * 520, 440, -Math.PI / 2 + 0.12, 1.3, 40, col, c2b, tq); g.save(); g.translate(1280, 0); g.scale(-1, 1); arm(g, 90, RAIL + 60 + (1 - up) * 520, 440, -Math.PI / 2 + 0.12, 1.3, 40, col, c2b, tq + 300); g.restore(); }
      if ((layer === 'front' || layer === 'sea') && b.a === 'deliver' && deliverArt(g, b, t, tq, layer)) return;
      if (layer === 'front' && b.a === 'deliver') { var P = deliverPose(u); arm(g, 1200, RAIL + 160, P.len, P.ang, P.curl, 48, '#5A1A3A', ['#8A2A5A', '#7AF0E4'], tq);
        if (u < 0.5) for (var wv = 0; wv < 14; wv++) { var wy = ((tq / 3 + wv * 40) % 300); U.prect(g, 1170 + (wv % 4) * 18 - u * 200, RAIL - 80 + wy - P.len * 0.3, 4, 12, U.rgba('#8AF0E4', 1 - wy / 300)); } }
      if (layer === 'front' && b.a === 'spout') { var col2 = ['#E8FFF9', '#8AF0E4', '#3CC8B8'], hh = a < 600 ? U.eo(a / 600) * 240 : a < b.d - 500 ? 240 : 240 * Math.max(0, 1 - (a - b.d + 500) / 500), bend = U.clamp((a - 900) / 700, 0, 1);
        for (var sy = 0; sy < hh; sy += 8) { var su2 = sy / 240, x2 = p.x + Math.sin(sy / 30 + tq / 90) * 6 - bend * su2 * su2 * (p.x - 660), ww = 44 - su2 * 18; U.rect(g, U.snap(x2 - ww / 2, 2), U.snap(RAIL + 60 - sy, 2), U.snap(ww, 2), 8, col2[Math.floor(sy / 8 + tq / 66) % 3]); } }
      if (layer === 'sea' && b.a === 'gulls') { for (var gq = 0; gq < 5; gq++) { var gx = 240 + gq * 30 + u * 900 * (p.dir || 1), gy = 120 - u * 140 + gq * 12, fl2 = Math.floor(tq / 100 + gq) % 2; U.prect(g, gx - 8, gy - (fl2 ? 4 : 0), 8, 4, '#E8E4DC'); U.prect(g, gx, gy, 4, 4, '#E8E4DC'); U.prect(g, gx + 4, gy - (fl2 ? 4 : 0), 8, 4, '#E8E4DC'); } }
    });
  }
  /* where the delivery arm's tip is (the chest rides in its curl) */
  function deliverTip(S, t) { var b = S.active('act', t).filter(function (q) { return q.a === 'deliver'; })[0]; if (!b) return null; var u = (t - b.t) / b.d; if (A.has('creatures', 'kraken_arm_right')) { var r = deliverRoot(u); return { x: r.x - 84, y: r.y - 580 - 40, u: u }; } var P = deliverPose(u), a = P.ang, x = 1200, y = RK.ZONE.RAIL + 160, n = 22;
    for (var i = 0; i <= n; i++) { a += P.curl * (i / n) * 0.18; if (i < n) { x += Math.cos(a) * P.len / n; y += Math.sin(a) * P.len / n; } } return { x: x, y: y, u: u }; }
  RK.ACTORS = { draw: draw, eye: eye, arm: arm, deliverTip: deliverTip, fish: fish };
})();
