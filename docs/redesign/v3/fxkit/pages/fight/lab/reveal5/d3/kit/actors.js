/* REVEALKIT ACTORS (d3): creatures that ENTER, ACT and EXIT. Nothing is on screen without a job (his 182: "why is the kraken tentacle there at all times").
   Drawn on the 640x360 world (1 world px = 2 screen px = 1 art px of the shared art). Each draw is a pure function of (age, d, params);
   outside [0, d] an actor draws nothing. The artists' art (brief 138, creatures/) replaces each placeholder by manifest name as it lands.
   RK.ACTORS.shoal(g, age, d, o)        o = { kind: 'gold'|'red'|'normal'|'whale', dir: 1|-1 (flee = -1, faster), y0, y1, shadow: bool }
   RK.ACTORS.redEye(g, age, d, o)       the kraken's giant RED eye opening inside a risen wall of water (MYTHICAL: it WITNESSES)
   RK.ACTORS.frameArms(g, age, d, o)    two arms rising from the sea at the screen sides, framing the scene
   RK.ACTORS.tealEye(g, age, d, o)      the delivery: ONE teal eye far out in the black water, suckers lighting under the surface
   RK.ACTORS.arm(g, pts, r0, r1, o)     a kraken arm along a curve (thick to thin, suckers glowing teal on the inside)
   RK.ACTORS.gulls(g, age, d, o)        gulls fleeing the mast (a look-ahead omen) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P, R = Math.round;
  var FISH = {
    normal: ['#2A4A6A', '#5A8AB0', '#A8D0E8'], gold: ['#8A4A08', '#FFD23C', '#FFF6C8'], red: ['#3A0410', '#B0103E', '#FF6A8A'], whale: ['#1A2A44', '#4A6A90', '#C8DCEC']
  };
  function fish(g, x, y, c, fr, dir, s) {
    s = s || 1; x = R(x); y = R(y); var d = dir || 1;
    var body = [[0, 0, 7, 3]], tail = fr ? [[-2, -1, 2, 1], [-2, 2, 2, 1]] : [[-2, 0, 2, 3]];
    function rr(a) { var X = d > 0 ? x + a[0] * s : x - (a[0] + a[2]) * s; g.fillRect(X, y + a[1] * s, a[2] * s, a[3] * s); }
    g.fillStyle = c[0]; rr([-1, -1, 9, 5]); tail.forEach(function (t) { rr([t[0] - 1, t[1] - 1, t[2] + 1, t[3] + 2]); });
    g.fillStyle = c[1]; body.forEach(rr); tail.forEach(rr);
    g.fillStyle = c[2]; rr([1, 0, 5, 1]); g.fillStyle = '#07060E'; rr([5, 1, 1, 1]);
  }
  function whale(g, x, y, c, fr, dir) {
    x = R(x); y = R(y); var d = dir || 1; function rr(a, col) { g.fillStyle = col; var X = d > 0 ? x + a[0] : x - (a[0] + a[2]); g.fillRect(X, y + a[1], a[2], a[3]); }
    rr([-2, -1, 40, 12], c[0]); rr([0, 0, 36, 10], c[1]); rr([2, 6, 30, 4], c[2]); rr([-10, fr ? -4 : 0, 10, 4], c[1]); rr([30, 2, 2, 2], '#07060E');
  }
  /* the shoal: three rows at three speeds, 20-30 fish, crossing the sea band behind the rail in ~d ms */
  function shoal(g, age, d, o) {
    if (age < 0 || age > d) return; o = o || {}; var kind = o.kind || 'gold', c = FISH[kind], dir = o.dir || 1, y0 = o.y0 || 160, y1 = o.y1 || 196, art = RK.ART.find('creatures', ['fish', kind === 'normal' ? 'normal' : kind]);
    var u = age / d, rows = 3, n = kind === 'whale' ? 4 : 40;
    if (o.shadow) {   /* the kraken's GIANT shadow passing under the shoal: a dark mass with trailing arms */
      var sx = U.lerp(-260, 900, U.sm(u)) * (dir > 0 ? 1 : -1) + (dir > 0 ? 0 : 640), sy = y1 - 4, sha = RK.ART.find('creatures', ['shadow']);
      if (sha) RK.ART.draw(g, sha, Math.floor(age / 140), sx, sy, 1, { alpha: 0.85 });
      else { g.fillStyle = 'rgba(8,2,6,0.55)'; P.disc(g, sx, sy, 120, 'rgba(8,2,6,0.55)', 2, 0.16); P.disc(g, sx, sy, 80, 'rgba(8,2,6,0.5)', 2, 0.2);
        for (var a = 0; a < 5; a++) { var ax = sx - dir * (90 + a * 22), ay = sy + 6 + Math.sin(age / 200 + a) * 4; g.fillStyle = 'rgba(8,2,6,0.45)'; g.fillRect(R(ax - 30), R(ay), 60, 4); } }
    }
    for (var i = 0; i < n; i++) {
      var row = i % rows, sp = [1.0, 1.25, 0.82][row], lag = U.hash(i, 3) * 0.35, uu = U.clamp((u - lag) / (1 - lag) * sp, -1, 2);
      var x = dir > 0 ? U.lerp(-60, 720, uu) : U.lerp(700, -80, uu), y = U.lerp(y0, y1, (row + 0.5) / rows) + Math.sin(age / 180 + i) * 2 + (U.hash(i, 4) - 0.5) * 8;
      if (x < -50 || x > 700) continue; var fr = Math.floor(age / 120 + i) % 2;
      if (art) RK.ART.draw(g, art, fr, x, y, 1, { flip: dir < 0 });
      else if (kind === 'whale') whale(g, x, y - 6, c, fr, dir);
      else fish(g, x, y, c, fr, dir, 2);
      if (kind === 'gold' && (Math.floor(age / 90) + i) % 7 === 0) RK.FX.sparkle(g, x + 4, y - 4, 1, '#FFF6C8', 1);
    }
  }
  /* an arm along a polyline (thick at pts[0], thin at the end) */
  function arm(g, pts, r0, r1, o) {
    o = o || {}; var cols = o.cols || ['#1A0A1E', '#7A2A6A', '#B04A90', '#E07AC0'], sucker = o.sucker || '#19D3C5', n = pts.length;
    var dense = []; for (var i = 1; i < n; i++) { var a = pts[i - 1], b = pts[i], L = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (var k = 0; k < L; k++) dense.push([U.lerp(a[0], b[0], k / L), U.lerp(a[1], b[1], k / L)]); }
    dense.push(pts[n - 1]); var m = dense.length;
    for (var pass = 0; pass < 3; pass++) for (var j = 0; j < m; j++) { var u = j / m, r = U.lerp(r0, r1, u) - pass * Math.max(1, U.lerp(r0, r1, u) * 0.25); if (r < 1) continue; P.disc(g, dense[j][0], dense[j][1] - (pass === 2 ? r * 0.3 : 0), r + (pass === 0 ? 1 : 0), cols[pass], 1); }
    /* suckers on the inner side, lit teal (o.lit 0..1 lights them in sequence from the base) */
    for (var s = 6; s < m - 4; s += 8) { var uu = s / m, rr = U.lerp(r0, r1, uu); if (rr < 2) continue; var lit = o.lit === undefined ? 1 : U.clamp(o.lit * 1.3 - uu, 0, 1); P.disc(g, dense[s][0], dense[s][1] + rr * 0.55, Math.max(1, rr * 0.32), lit > 0.5 ? sucker : '#3A1A3A', 1); }
    return dense;
  }
  function tealEye(g, age, d, o) {
    if (age < 0 || age > d) return; o = o || {}; var x = o.x || 470, y = o.y || 172, open = U.eio(U.clamp(age / 600, 0, 1)) * (age > d - 600 ? U.clamp((d - age) / 600, 0, 1) : 1);
    var e = null;
    if (e) { RK.ART.draw(g, e, R(open * ((e.frames || 1) - 1)), x, y, 1); return; }
    var w = 72, h = R(22 * open); if (h < 1) { P.rect(g, x - w / 2, y, w, 1, '#8A7A40'); return; }
    P.disc(g, x, y, w / 2 + 6, U.rgba('#F4E3A0', 0.16), 2, 0.4);
    P.disc(g, x, y, w / 2, '#0B1026', 1, h / w * 1.0);
    P.disc(g, x, y, w / 2 - 2, '#F4E3A0', 1, (h - 2) / w);
    P.disc(g, x, y, R(h * 0.45), '#FFFBE8', 1, 0.8); P.rect(g, x - 1, y - h / 2 + 1, 3, Math.max(1, h - 2), '#05040A');
  }
  /* MYTHICAL: the sea wall + the RED eye (it does not attack: it witnesses) */
  function redEye(g, age, d, o) {
    if (age < 0 || age > d) return; o = o || {}; var x = o.x || 470, y = o.y || 120, out = U.clamp((d - age) / 700, 0, 1), open = U.eio(U.clamp((age - (o.delay || 0)) / 500, 0, 1)) * out;
    var e = RK.ART.get('creatures', 'kraken_eye');
    if (e) { var ag = age - (o.delay || 0), fr = ag < 0 ? 0 : ag < 120 ? 1 : ag < 260 ? 2 : (ag > 1100 && ag < 1260) ? 4 : 3; if (age > d - 700) fr = age > d - 300 ? 0 : 5; RK.ART.draw(g, e, fr, x, y, 1); return; }
    var w = 150, h = R(56 * open);
    /* the eye socket in the wave: dark ring with red-lit wet rim */
    P.disc(g, x, y, w / 2 + 14, '#2A0410', 2, 0.42 * Math.max(0.2, open));
    if (h < 2) { P.rect(g, x - w / 2, y, w, 2, '#FF2E63'); return; }
    P.disc(g, x, y, w / 2 + 4, '#FF6A8A', 1, (h + 8) / w);
    P.disc(g, x, y, w / 2, '#FFD23C', 1, h / w);
    P.disc(g, x, y, w / 2 - 6, '#E01848', 1, (h - 6) / w);
    P.disc(g, x, y, w / 2 - 18, '#FF2E63', 1, (h - 14) / w);
    for (var v = 0; v < 8; v++) { var a = v / 8 * U.PI2; P.line(g, x + Math.cos(a) * 22, y + Math.sin(a) * 22 * h / w, x + Math.cos(a) * 60, y + Math.sin(a) * 60 * h / w, 1, '#A00A30'); }
    P.rect(g, x - 4, y - h / 2 + 4, 8, Math.max(2, h - 8), '#07060E'); P.rect(g, x - 2, y - h / 2 + 2, 4, 2, '#07060E');
    P.rect(g, x + 18, y - R(h * 0.3), 8, 6, '#FFF6C8');
  }
  function frameArms(g, age, d, o) {
    if (age < 0 || age > d) return; o = o || {}; var rise = U.eo(U.clamp(age / 900, 0, 1)) * U.clamp((d - age) / 800, 0, 1), base = o.base || 250;
    var al = RK.ART.find('creatures', ['arm']);
    [-1, 1].forEach(function (s, k) {
      var bx = s < 0 ? 30 : 610, top = base - rise * 210, sw = Math.sin(age / 500 + k) * 8, pts = [];
      for (var i = 0; i <= 8; i++) { var u = i / 8; pts.push([bx - s * (Math.sin(u * 2.4) * 40 * u) + sw * u, U.lerp(base + 40, top, u) + Math.sin(u * 3 + age / 400) * 6 * u]); }
      pts.push([pts[8][0] - s * 26, pts[8][1] + 10]); pts.push([pts[9][0] - s * 8, pts[9][1] + 22]);
      if (al) RK.ART.draw(g, al, Math.floor(age / 160), bx, base + 40 - rise * 210, 1, { flip: s > 0 });
      else arm(g, pts, 22, 3, { cols: ['#12040C', '#5A1030', '#8A2048', '#C04070'], sucker: '#FF6A8A' });
    });
  }
  function gulls(g, age, d, o) {
    if (age < 0 || age > d) return; o = o || {};
    for (var i = 0; i < 5; i++) { var a = age - i * 90; if (a < 0) continue; var u = a / d, x = (o.x || 120) + u * 520 + i * 6, y = (o.y || 70) - u * 90 + Math.sin(a / 60 + i) * 3, fr = Math.floor(a / 80) % 2;
      g.fillStyle = '#E8E4DA'; g.fillRect(R(x), R(y), 2, 1); g.fillRect(R(x) - 3, R(y) - (fr ? 1 : -1), 3, 1); g.fillRect(R(x) + 2, R(y) - (fr ? 1 : -1), 3, 1); }
  }
  RK.ACTORS = { shoal: shoal, redEye: redEye, frameArms: frameArms, tealEye: tealEye, arm: arm, gulls: gulls, fish: fish, FISH: FISH };
})();
