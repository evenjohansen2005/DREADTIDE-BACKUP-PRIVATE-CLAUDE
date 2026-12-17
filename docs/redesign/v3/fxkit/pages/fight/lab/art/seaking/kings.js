/* THE THREE SEA KINGS (brief 037). Each king = a handful of large parts baked once by SCULPT, then only moved and swapped.
   Coordinates: monster-local world px, (0, 0) = where its body meets the water, y up is negative. Light: one source per king
   (the moon high on the left for the serpent and the turtle; the lure itself for the angler).
   KINGS.build(id) -> { id, name, col, parts: { key: { cv, x0, y0, wh } or [frames] }, pose(t, st) -> list of draws, ... } (pose lives in toy.js) */
(function () {
  'use strict';
  var SC = window.SCULPT, fbm = SC.fbm, noise = SC.noise, hash = SC.hash;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function bez(p0, p1, p2, p3) { return function (t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }; }
  function poly(ptsFn, n) { var o = []; for (var i = 0; i <= n; i++) o.push(ptsFn(i / n)); return o; }
  function rotP(p, c, a) { var dx = p[0] - c[0], dy = p[1] - c[1], ca = Math.cos(a), sa = Math.sin(a); return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca]; }
  /* bake one part: bounds [x0, y0, x1, y1] in monster-local px */
  function part(b, build, mats, o) {
    b = b.map(Math.round);
    var s = SC.make(b[2] - b[0], b[3] - b[1], -b[0], -b[1]); build(s); var r = s.bake(mats, o || {});
    return { cv: r.cv, x0: b[0], y0: b[1], wh: SC.white(r.cv, 2) };
  }
  /* a sculpt seen through a scale (to bake a part bigger without rewriting it) */
  function scaled(s, k) {
    function zo(o) { var q = {}; for (var key in o) q[key] = o[key]; if (typeof q.z === 'number') q.z *= k; else if (typeof q.z === 'function') { var zf = q.z; q.z = function (t) { return zf(t) * k; }; } if (q.dz) q.dz *= k; if (q.clip) { var cf = q.clip; q.clip = function (x, y, lx, ly) { return cf(x / k, y / k, lx, ly); }; } return q; }
    return { ell: function (x, y, rx, ry, o) { return s.ell(x * k, y * k, rx * k, ry * k, zo(o || {})); },
      tube: function (path, rad, o) { return s.tube(function (t) { var p = path(t); return [p[0] * k, p[1] * k]; }, function (t) { return rad(t) * k; }, zo(o || {})); },
      poly: function (pts, o) { return s.poly(pts.map(function (p) { return [p[0] * k, p[1] * k]; }), zo(o || {})); } };
  }
  /* ---------- textures ---------- */
  function scales(c, cw, ch, k) {   // overlapping scales in (u along, v across) space
    var su = c.u / cw, sv = c.v * ch, row = Math.floor(su), fu = su - row, col = sv + (row & 1) * 0.5, fv = col - Math.floor(col);
    var d = Math.hypot((fv - 0.5) * 1.15, fu * 0.95);
    return (d > 0.92 ? -0.28 : 0.16 * (0.55 - d)) * (k || 1);
  }
  function pebble(c, cw, k) {   // hex pebbles in plain x, y (heads, rocks)
    var ch = cw * 0.8, row = Math.floor(c.y / ch), xs = c.x + (row & 1) * cw / 2, cx = Math.floor(xs / cw), fx = xs / cw - cx, fy = c.y / ch - row, d = Math.hypot(fx - 0.5, (fy - 0.5) * 1.1);
    return (d > 0.5 ? -0.22 : 0.12 * (0.35 - d) + (hash(cx, row, 3) - 0.5) * 0.08) * (k || 1);
  }
  function plates(c, step) { var f = (c.u / step) % 1; if (f < 0) f += 1; return f < 0.16 ? -0.3 : f < 0.4 ? 0.1 : 0; }
  function rings(c, step) { var f = (c.u / step) % 1; if (f < 0) f += 1; return f < 0.22 ? -0.22 : f > 0.75 ? 0.08 : 0; }

  /* ====================================================== 1. THE HORNED LEVIATHAN */
  function leviathan() {
    var M = {
      body: { ramp: ['#010405', '#030909', '#050E0E', '#081413', '#0C1B19', '#122420', '#1A3029', '#294236'], ink: '#000203', spec: 0.06, hi: '#8FB0A4' },
      belly: { ramp: ['#0C0B0A', '#1E1C18', '#34302A', '#4E4A40', '#6C685A', '#8E8A78', '#B4B09C', '#D6D2C0'], ink: '#050403', spec: 0.2, hi: '#F4F0E0' },
      bone: { ramp: ['#120C0A', '#261C16', '#403224', '#604C36', '#86704E', '#AE9870', '#D6C49A', '#F4E8C8'], ink: '#080403', spec: 0.4, hi: '#FFFFFF' },
      fin: { ramp: ['#050102', '#0E0205', '#1A040A', '#280710', '#380B16', '#4C101C', '#661822'], ink: '#030001' },
      mouth: { ramp: ['#050106', '#12030A', '#280612', '#46091C'], ink: '#020003', shadow: false },
      eye: { ramp: ['#3A0800', '#8A1C00', '#E04A00', '#FF9A1C', '#FFE070', '#FFFCE0'], ink: '#1A0400', noInk: true, emis: function (c) { return 5 - Math.min(5, Math.floor(c.r || 0)); } },
      glow: { ramp: ['#46091C', '#8A1A18', '#D24A14', '#FF9A2C', '#FFE08A', '#FFFFFF'], ink: '#140208', emis: null }
    };
    M.skin = { ramp: M.body.ramp, ink: M.body.ink, spec: 0.12, hi: M.body.hi, tex: function (c) { return (Math.abs(fbm(c.x / 20, c.y / 7, 17) - 0.5) < 0.018 ? 0.36 : 0) + pebble(c, 6) + (fbm(c.x / 20, c.y / 20, 6) - 0.5) * 0.14 + (fbm(c.x / 5, c.y / 30, 12) > 0.72 ? 0.12 : 0); } };
    M.body.tex = function (c) { var scar = Math.abs(fbm(c.x / 26, c.y / 9, 15) - 0.5) < 0.02, step = 9 + clamp(-c.y / 28, 0, 9) + fbm(c.x / 50, c.y / 50, 19) * 5, w = c.u + (fbm(c.u / 40, c.v * 2, 18) - 0.5) * 14, pi = Math.floor(w / step), f = w / step - pi, t = 0;
      if (!scar && Math.abs(c.v) < 0.9) t += f < 0.13 ? -0.3 : f < 0.36 ? 0.09 : 0; t += (hash(pi, 1, 20) - 0.5) * 0.12; if (scar) t += 0.3; if (c.v > 0.55) t -= 0.05; if (c.y > -40 && hash(Math.floor(c.x / 5), Math.floor(c.y / 5), 16) > 0.975) t += 0.22; return t + (fbm(c.x / 30, c.y / 30, 3) - 0.5) * 0.14; };
    M.belly.tex = function (c) { return plates(c, 9); };
    M.bone.tex = function (c) { return rings(c, 7) + (fbm(c.x / 6, c.y / 6, 9) - 0.5) * 0.12; };
    M.fin.tex = function (c) { var s = Math.sin(c.u * 0.0) ; return ((Math.floor((c.x * 0.7 + c.y * 0.7) / 6) & 1) ? -0.06 : 0.02) + (fbm(c.x / 12, c.y / 12, 4) - 0.5) * 0.2; };
    var MATS = [M.body, M.belly, M.bone, M.fin, M.mouth, M.eye, M.glow, M.skin];
    var BODY = 0, BELLY = 1, BONE = 2, FIN = 3, MOUTH = 4, EYE = 5, GLOW = 6, SKIN = 7;
    var LIGHT = { light: [-0.74, -0.56, 0.38], amb: 0.1, wrap: 0.08, shadowLen: 70, rim: { col: '#8FBCAA', nz: 0.42, up: true } };

    /* spines with a torn red web along a tube's back. side = +1 if the back is +v */
    function spineRow(s, path, rad, t0, t1, n, side, len0, len1, z) {
      var tips = [], bases = [];
      for (var i = 0; i <= n; i++) {
        var t = lerp(t0, t1, i / n), p = path(t), q = path(Math.min(1, t + 0.01)), tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        var nx = -ty * side, ny = tx * side, r = rad(t), L = lerp(len0, len1, i / n) * (0.8 + 0.4 * hash(i, 3, 7));
        var bx = p[0] + nx * r * 0.7, by = p[1] + ny * r * 0.7, dx = nx * 0.8 - tx * 0.6, dy = ny * 0.8 - ty * 0.6, dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        var tip = [bx + dx * L, by + dy * L]; tips.push(tip); bases.push([p[0] + nx * r * 0.3, p[1] + ny * r * 0.3]);
        (function (bx, by, tip, r0) { s.tube(function (u) { return [lerp(bx, tip[0], u), lerp(by, tip[1], u)]; }, function (u) { return Math.max(0.7, r0 * (1 - u)); }, { z: z + 4, m: BONE, capped: true }); })(bx, by, tip, Math.max(2, L / 9));
      }
      var web = [bases[0]];
      for (i = 0; i < tips.length; i++) { web.push(tips[i]); if (i < tips.length - 1) { var mx = (tips[i][0] + tips[i + 1][0]) / 2, my = (tips[i][1] + tips[i + 1][1]) / 2, bm = [(bases[i][0] + bases[i + 1][0]) / 2, (bases[i][1] + bases[i + 1][1]) / 2]; web.push([lerp(mx, bm[0], 0.45), lerp(my, bm[1], 0.45)]); } }
      for (i = bases.length - 1; i >= 0; i--) web.push(bases[i]);
      s.poly(web, { z: z - 30, m: FIN, n: [0.2, -0.3, 1] });
    }
    var P = {};
    /* the neck: an S rising out of the water, the back on the right with a crest of spines, the belly plates toward the ship */
    var neckPath = bez([70, 70], [110, -100], [-80, -140], [-28, -258]), neckR = function (t) { return lerp(54, 34, t) + Math.sin(t * Math.PI) * 6; };
    P.neck = part([-150, -330, 220, 90], function (s) {
      spineRow(s, neckPath, neckR, 0.1, 0.96, 12, 1, 64, 30, 0);
      s.tube(neckPath, neckR, { z: 0, m: function (t, v) { return v < -0.42 ? BELLY : BODY; } });
    }, MATS, LIGHT);
    /* the head (local to the head pivot; drawn at the neck's top) */
    var HP = [-40, -270];   // head pivot in monster space
    function headGeo(s, o) {
      // far horn (behind), skull, cheek, wedge snout, brow, near horns, ridge spikes, teeth
      s.tube(bez([12, -34], [60, -96], [132, -86], [178, -122]), function (t) { return Math.max(1, 13 * (1 - t) + 1); }, { z: -24, m: BONE, capped: true });
      s.tube(bez([36, 6], [80, 16], [116, 4], [146, -20]), function (t) { return Math.max(1, 9 * (1 - t) + 1); }, { z: -10, m: BONE, capped: true });
      spineRowHead(s);
      s.ell(26, -6, 46, 34, { z: 6, dz: 34, m: SKIN });   // skull
      s.ell(8, 14, 38, 22, { z: 14, dz: 28, m: SKIN, rot: 0.1 });   // cheek muscle
      s.tube(function (t) { return [lerp(-4, -116, t), lerp(-6, 8, t) + t * t * 4]; }, function (t) { return lerp(27, 12, t); }, { z: 10, dzk: 0.7, m: SKIN });   // snout
      s.ell(-108, 8, 13, 10, { z: 14, dz: 9, m: SKIN });   // snout tip
      s.ell(-104, -1, 4, 1.6, { z: 24, dz: 2, m: MOUTH, rot: -0.3 });   // nostril
      s.ell(-34, -24, 46, 15, { z: 36, dz: 18, m: SKIN, rot: -0.32 });   // heavy brow ridge, sloping down to the snout (anger), overhanging the eye
      s.ell(-54, -18, 22, 8, { z: 44, dz: 8, m: BONE, rot: -0.35 });   // bone shelf over the eye
      s.ell(-6, -38, 18, 9, { z: 36, dz: 10, m: BONE, rot: -0.5 });   // brow horn knob
      // the great horn: back from above the brow, then up and forward at the tip
      s.tube(bez([-4, -36], [44, -108], [122, -96], [168, -136]), function (t) { return Math.max(1, 16 * (1 - t) + 1.2); }, { z: 44, m: BONE, capped: true });
      s.tube(bez([30, 8], [70, 22], [106, 14], [132, -8]), function (t) { return Math.max(1, 10 * (1 - t) + 1); }, { z: 40, m: BONE, capped: true });   // jaw horn
      // ridge spikes along the snout
      for (var i = 0; i < 5; i++) { (function (bx, by, L) { s.tube(function (u) { return [bx + u * L * 0.7, by - u * L]; }, function (u) { return Math.max(0.7, 3 * (1 - u)); }, { z: 26 + i, m: BONE, capped: true }); })(-94 + i * 15, -12 - i * 3.6, 7 + i * 2.6); }
      // upper teeth: two long fangs in front, the rest ragged
      var TL = [14, 28, 12, 18, 10, 16, 11, 14, 9, 12, 8, 10, 7], TX = [-114, -105, -97, -89, -81, -73, -65, -57, -49, -41, -33, -25, -17];
      for (i = 0; i < TL.length; i++) { (function (tx, ty, tl, bend) { s.tube(function (u) { return [tx + u * u * bend, ty + u * tl]; }, function (u) { return Math.max(0.5, (tl > 15 ? 5 : 2.2 + hash(i, 4, 2) * 1.8) * Math.pow(1 - u, 1.4)); }, { z: 32, m: BONE, capped: true }); })(TX[i], 16 + i * 0.7, TL[i], 4 + (i % 3) * 2); }
    }
    function spineRowHead(s) {   // cheek frill: bony rays with red web, fanned back from behind the jaw hinge
      var base = [34, 18], tips = [[118, -18], [128, 16], [116, 50], [92, 76]], web = [base];
      tips.forEach(function (tp, i) { s.tube(function (u) { return [lerp(base[0], tp[0], u), lerp(base[1], tp[1], u) + Math.sin(u * 3.1) * 4]; }, function (u) { return Math.max(0.8, 4.5 * (1 - u)); }, { z: -4, m: BONE, capped: true }); web.push(tp); if (i < tips.length - 1) web.push([lerp((tp[0] + tips[i + 1][0]) / 2, base[0], 0.35), lerp((tp[1] + tips[i + 1][1]) / 2, base[1], 0.35)]); });
      s.poly(web, { z: -20, m: FIN, n: [0.3, -0.2, 1] });
    }
    var HB = [-140, -150, 200, 110];
    P.head = part(HB, function (s) { headGeo(s); }, MATS, LIGHT);
    /* lower jaw frames (closed, half, open, open + burning throat) */
    var hinge = [30, 22];
    function jawGeo(s, a, glow) {
      function R2(p) { return rotP(p, hinge, -a); }
      if (a > 0.05) { // mouth inside
        var up = [[34, 16], [-112, 18], R2([-104, 34]), R2([34, 30])];
        s.poly(up, { z: -40, m: glow ? GLOW : MOUTH, n: [0, 0, 1] });
      }
      s.tube(function (t) { return R2([lerp(34, -104, t), lerp(28, 32, t) + Math.sin(t * Math.PI) * 5]); }, function (t) { return lerp(18, 9, t); }, { z: 6, dzk: 0.75, m: function (t, v) { return v > 0.4 ? BELLY : SKIN; } });
      for (var i = 0; i < 11; i++) { var p = R2([-100 + i * 10, 26 + i * 0.3]), q = R2([-100 + i * 10 + 2, 26 + i * 0.3 - [20, 10, 16, 9, 14, 8, 12, 7, 10, 6, 8][i]]); (function (p, q, rb) { s.tube(function (u) { return [lerp(p[0], q[0], u) + u * u * 4, lerp(p[1], q[1], u)]; }, function (u) { return Math.max(0.5, rb * Math.pow(1 - u, 1.4)); }, { z: 14, m: BONE, capped: true }); })(p, q, i === 0 ? 4.6 : 2 + hash(i, 7, 3) * 2); }
      // barbels hanging from the chin
      [[-86, 40, 0], [-66, 42, 1]].forEach(function (b) { var p0 = R2([b[0], b[1]]); s.tube(function (u) { return [p0[0] + 4 * u + Math.sin(u * 5 + b[2]) * 4, p0[1] + u * (64 - b[2] * 18)]; }, function (u) { return Math.max(0.8, 3.2 * (1 - u)); }, { z: 16, m: BODY, capped: true }); });
    }
    if (true) { M.glow.emis = function (c) { var d = Math.hypot(c.x - 30, c.y - 26) / 120; return clamp(5 - d * 5.5, 0, 5); }; }
    P.jaw = [0, 0.28, 0.62].map(function (a) { return part(HB, function (s) { jawGeo(s, a, false); }, MATS, LIGHT); });
    P.jaw.push(part(HB, function (s) { jawGeo(s, 0.62, true); }, MATS, LIGHT));
    /* eye: open, squint, dead (emissive, drawn over the head) */
    M.eye.emis = function (c) { var d = Math.hypot(c.x / 1.0, c.y / 0.5); return d < 2 ? 5 : d < 4.5 ? 4 : d < 7.5 ? 3 : 2; };
    var deadEye = { ramp: ['#0A0A0C', '#1C1A1E', '#2E2C30', '#3E3A3C'], ink: '#040304', noInk: true, emis: function () { return 1; } };
    function eyeGeo(s, sq, m) { s.ell(0, 0, 11, sq, { z: 0, dz: sq, m: m || 0, rot: -0.34, clip: function (x, y, lx, ly) { return ly < -0.35 && lx < 0.2; } }); }
    P.eye = [part([-18, -12, 18, 12], function (s) { eyeGeo(s, 5); }, [M.eye], { light: [0, 0, 1] }), part([-18, -12, 18, 12], function (s) { eyeGeo(s, 2.5); }, [M.eye], { light: [0, 0, 1] }), part([-18, -12, 18, 12], function (s) { eyeGeo(s, 5); }, [deadEye], { light: [0, 0, 1] })];
    var pup = { ramp: ['#0A0204'], ink: '#0A0204', noInk: true, noOutline: true, emis: function () { return 0; } };
    P.pupil = part([-3, -7, 3, 7], function (s) { s.ell(0, 0, 0.7, 5.5, { m: 0 }); }, [pup], { outline: false });
    /* coils across the horizon: far ones fogged */
    function coil(w, h, r, fog, lean) {
      var path = bez([-w, 60], [-w * (0.95 - lean), -h * 1.3], [w * (0.55 + lean), -h * 1.32], [w, 60]);
      var rad = function (t) { return r * (0.82 + 0.26 * t) * (0.92 + 0.12 * Math.sin(t * Math.PI)); };
      var pc = part([-w - r - 60, -h - r - 70, w + r + 60, 70], function (s) {
        spineRow(s, path, rad, 0.25, 0.8, Math.round(w / 24), -1, r * 1.3, r * 1.0, 0);
        s.tube(path, rad, { z: 0, m: function (t, v) { return v > 0.42 ? BELLY : BODY; } });
      }, MATS, { light: LIGHT.light, amb: 0.1, wrap: 0.08, fog: fog, shadowLen: 70, rim: LIGHT.rim });
      pc.span = w; pc.thick = r; return pc;
    }
    P.coilFar = coil(70, 58, 22, ['#141C34', 0.55], 0.1);
    P.coilMid = coil(96, 84, 30, ['#0A1020', 0.12], -0.15);
    P.coilNear = coil(118, 96, 40, null, 0.2);
    return { id: 'leviathan', name: 'THE HORNED DEEP', col: '#FF7A2C', parts: P, HP: HP, eyeAt: [-44, -15], mouthAt: [-60, 40], mats: M };
  }


  /* ====================================================== 2. THE ABYSSAL ANGLER-KRAKEN (lit only by its own lure) */
  var LURE = [-236, -262];   // where the lure hangs at rest (monster-local); the light source of the whole scene
  function angler() {
    var dots = function (c, sz, thr) { var cx = Math.floor(c.x / sz), cy = Math.floor(c.y / sz); if (hash(cx, cy, 21) < thr) return false; var px = (cx + 0.5) * sz + (hash(cx, cy, 4) - 0.5) * sz * 0.5, py = (cy + 0.5) * sz + (hash(cx, cy, 8) - 0.5) * sz * 0.5; return Math.hypot(c.x - px, c.y - py) < 1.6 + hash(cx, cy, 2) * 1.2; };
    var M = {
      skin: { ramp: ['#040309', '#0A0814', '#110F1F', '#18182A', '#202434', '#2A343E', '#38484C', '#4E665E', '#709078'], ink: '#020106', spec: 0.45, hi: '#A8FFF0' },
      fang: { ramp: ['#141A22', '#2C3642', '#4E5E6C', '#7A8E9C', '#AAC0CA', '#D6E8EE', '#FFFFFF'], ink: '#05070A', spec: 0.6, hi: '#FFFFFF' },
      mouth: { ramp: ['#030104', '#0C0208', '#1A040E', '#2E0814', '#4A0E1A'], ink: '#010002', shadow: false, ao: false },
      sclera: { ramp: ['#1E1606', '#7A1A10', '#6E6014', '#A69A28', '#D2CC50', '#EEEC98', '#FFFFE0'], ink: '#0A0602', noInk: true },
      iris: { ramp: ['#1A0100', '#420500', '#781000', '#B02404', '#E04A14', '#FF8A3A'], ink: '#100100', noInk: true },
      lid: null, rod: null,
      sucker: { ramp: ['#08070C', '#121018', '#1C1822', '#26222C', '#322C36', '#403840'], ink: '#05020A', spec: 0.3, hi: '#A8B8B0' },
      bio: { ramp: ['#06141A', '#0C3A40', '#18787C', '#3CC8C0', '#9AF4EA'], ink: '#020106', noInk: true, emis: function (c) { var d = Math.hypot(c.u, c.v); return d < 0.35 ? 4 : d < 0.6 ? 3 : d < 0.85 ? 2 : 1; } }
    };
    M.skin.tex = function (c) { return (fbm(c.x / 9, c.y / 9, 30) - 0.5) * 0.16 + (fbm(c.x / 30, c.y / 30, 31) - 0.5) * 0.3; };
    M.skin.emis = function (c) { return dots(c, 14, 0.82) ? -2 : -1; };
    M.fang.tex = function (c) { return (fbm(c.x / 4, c.y / 9, 5) - 0.5) * 0.2; };
    M.sclera.emis = function (c) { var d = Math.hypot(c.x - c.ex, c.y - c.ey) / 40; var vein = fbm(c.x / 5, c.y / 5, 40) > 0.62 && d > 0.45; return vein ? 1 : clamp(6 - d * 5.4, 1, 6); };
    M.iris.emis = function (c) { var a = Math.atan2(c.y - c.ey, c.x - c.ex), r = Math.hypot(c.x - c.ex, c.y - c.ey) / 22; return clamp(5 - r * 3 + Math.sin(a * 9) * 0.6, 0, 5); };
    M.mouth.emis = function (c) { var d = Math.hypot(c.x + 20, (c.y + 100) * 1.6) / 120; return clamp(4.2 - d * 5, 0, 4); };
    M.sucker.tex = function (c) { var f = (c.u / 11) % 1; var r = Math.hypot((f - 0.5) * 11, (c.v + 0.62) * 14); return r < 2 ? -0.35 : r < 4.2 ? 0.22 : r < 5 ? -0.18 : 0; };
    var MATS = [M.skin, M.fang, M.mouth, M.sclera, M.iris, M.sucker, M.bio];
    var SKIN = 0, FANG = 1, MOUTH = 2, SCL = 3, IRIS = 4, SUCK = 5, BIO = 6;
    /* the skin's light comes from the lure: a point light */
    var LIT = { pointLight: [LURE[0], LURE[1], 150, 260], amb: 0.1, wrap: 0.15, shadowLen: 60, rim: { col: '#7AF0DC', nz: 0.55, up: true } }, LITB = { pointLight: LIT.pointLight, amb: 0.1, wrap: 0.15, shadowLen: 60, rim: LIT.rim, fogX: [110, 330, '#04070B', 0.85] };
    // skin emissive dots: the emis hook returns -2 for a dot, handled here by swapping to the bio ramp after bake (simple: dots get index of a bright skin tone)
    M.skin.emisRamp = ['#127A80', '#4AE0DA', '#D8FFFA'];
    M.skin.emis = function () { return -1; };
    var P = {};
    var EYE = [-78, -196];
    P.body = part([-260, -340, 340, 60], function (s) {
      // ragged dorsal rays with a web, breaking the round back
      var web = [[-10, -250]]; for (var r = 0; r < 6; r++) { var b = [10 + r * 34, -262 + r * 22], tp = [b[0] + 30 + r * 6, b[1] - 60 + r * 4 - (r === 1 ? 20 : 0)]; (function (b, tp) { s.tube(function (u) { return [lerp(b[0], tp[0], u), lerp(b[1], tp[1], u) + Math.sin(u * 3) * 4]; }, function (u) { return Math.max(0.8, 5 * (1 - u)); }, { z: -30, m: FANG, capped: true }); })(b, tp); web.push(tp); web.push([b[0] + 24, b[1] - 12]); }
      web.push([230, -100]); s.poly(web, { z: -50, m: SUCK, n: [0.2, -0.4, 1] });
      s.ell(50, -130, 205, 150, { z: 0, dz: 130, m: SKIN });   // the great head
      s.ell(170, -60, 110, 110, { z: -20, dz: 90, m: SKIN });  // the bulk behind
      s.ell(-40, -262, 70, 34, { z: 100, dz: 30, m: SKIN, rot: -0.2 });   // the brow mass over the eye
      s.ell(EYE[0], EYE[1], 56, 54, { z: 70, dz: 48, m: SKIN });   // the eye socket bulge
      s.ell(EYE[0] + 6, EYE[1] - 50, 60, 18, { z: 118, dz: 16, m: SKIN, rot: -0.15 });   // heavy upper lid fold
      s.ell(-150, -150, 44, 30, { z: 92, dz: 26, m: SKIN, rot: 0.3 });   // the upper lip lump
      for (var gr = 0; gr < 4; gr++) s.tube(bez([30 + gr * 22, -210 + gr * 8], [56 + gr * 22, -160], [60 + gr * 20, -100], [44 + gr * 18, -46 + gr * 4]), function () { return 7; }, { z: 104 - gr * 6, m: SKIN });   // gill ridges
      for (gr = 0; gr < 3; gr++) { (function (k) { var p0 = [124 + k * 26, -196 + k * 6]; s.tube(bez(p0, [p0[0] + 16, p0[1] + 40], [p0[0] + 18, p0[1] + 90], [p0[0] + 4, p0[1] + 128]), function (t) { return 6.5 * Math.sin(Math.PI * (0.08 + t * 0.84)); }, { z: 140, m: SKIN });
        s.tube(bez([p0[0] + 7, p0[1] + 6], [p0[0] + 21, p0[1] + 44], [p0[0] + 23, p0[1] + 90], [p0[0] + 10, p0[1] + 124]), function (t) { return 3.4 * Math.sin(Math.PI * (0.08 + t * 0.84)); }, { z: 141, m: MOUTH }); })(gr); }   // gill slits with raised lips
      [[[-20, -40], [80, -20], [200, -60], [300, -120]], [[60, -250], [130, -262], [200, -230], [290, -200]], [[180, -150], [230, -130], [270, -100], [320, -60]]].forEach(function (b, k) { s.tube(bez(b[0], b[1], b[2], b[3]), function (t) { return 3.5 + Math.sin(t * 9 + k) * 0.8; }, { z: 128 - k * 4, m: SKIN }); });   // scar ridges
      var fw = [[150, -70]]; for (var fr2 = 0; fr2 < 5; fr2++) { var ang = -0.2 + fr2 * 0.32, tp = [150 + Math.cos(ang) * 120, -70 + Math.sin(ang) * 90]; (function (tp) { s.tube(function (u) { return [lerp(150, tp[0], u), lerp(-70, tp[1], u) - Math.sin(u * 3) * 6]; }, function (u) { return Math.max(0.8, 4 * (1 - u)); }, { z: 150, m: FANG, capped: true }); })(tp); fw.push(tp); if (fr2 < 4) { var a2 = ang + 0.16; fw.push([150 + Math.cos(a2) * 90, -70 + Math.sin(a2) * 70]); } }
      s.poly(fw, { z: 146, m: SUCK, n: [0.3, -0.5, 1] });   // pectoral fin
      for (var lo = 0; lo < 9; lo++) { var lt = lo / 8, lx = lerp(-30, 260, lt), ly = -70 - Math.sin(lt * 2.6) * 70 - lt * 20; s.ell(lx, ly, 4.5, 4.5, { z: 170, dz: 2, m: BIO, uv: function (a, b2) { return [a, b2]; } }); }   // light organs along the flank
      for (var i = 0; i < 9; i++) { var a = -2.6 + i * 0.32; s.ell(40 + Math.cos(a) * 172, -140 + Math.sin(a) * 160, 14 + (i % 3) * 5, 10 + (i % 2) * 4, { z: 40, dz: 14, m: SKIN, rot: a }); }   // warts along the crown
      // the maw: a dark cave under the eye
      s.poly([[-196, -118], [-150, -132], [-60, -128], [40, -104], [90, -70], [40, -40], [-60, -46], [-160, -64], [-205, -92]], { z: 96, m: MOUTH, n: [0, 0, 1] });
      // upper fangs hanging down
      [[-188, -112, 30], [-170, -120, 46], [-150, -124, 26], [-128, -124, 54], [-104, -122, 32], [-80, -120, 44], [-54, -118, 24], [-30, -114, 38], [-6, -108, 22], [20, -100, 30], [46, -92, 18]].forEach(function (f, k) {
        s.tube(function (u) { return [f[0] + u * u * (k & 1 ? 6 : -4), f[1] + u * f[2]]; }, function (u) { return Math.max(0.6, (f[2] > 40 ? 5 : 3.8) * (1 - u)); }, { z: 104, m: FANG, capped: true }); });
      // the underbite: a huge lower jaw jutting forward, its fangs crossing the lip
      s.tube(bez([120, -10], [40, 10], [-120, -10], [-214, -66]), function (t) { return lerp(52, 30, t); }, { z: 70, dzk: 0.8, m: SKIN });
      [[-206, -84, 62], [-190, -76, 40], [-170, -66, 70], [-146, -58, 34], [-122, -52, 58], [-96, -48, 30], [-70, -44, 48], [-44, -42, 26], [-18, -40, 40], [8, -38, 22], [34, -40, 30], [60, -44, 18]].forEach(function (f, k) {
        s.tube(function (u) { return [f[0] + u * u * (k & 1 ? -8 : 7), f[1] - u * f[2]]; }, function (u) { return Math.max(0.6, (f[2] > 45 ? 6 : 4.2) * (1 - u)); }, { z: 112, m: FANG, capped: true }); });
    }, MATS, LITB);
    /* the eye: open, half shut (hit), dead */
    var EB = [-46, -46, 46, 46];
    function eyeGeo(s, lid, dead) {
      var ec = { ex: 0, ey: 0 };
      M.sclera.emis = dead ? function () { return 1; } : function (c) { var d = Math.hypot(c.x, c.y) / 42; var vein = Math.abs(fbm(c.x / 7, c.y / 7, 40) - 0.5) < 0.035 && d > 0.6; return vein ? 1 : d > 0.93 ? 3 : clamp(7.2 - d * 4.4, 3, 6); };
      s.ell(0, 0, 42, 42, { z: 0, dz: 40, m: SCL });
      if (!dead) { s.ell(-14, -16, 5, 4, { z: 44, dz: 1, m: FANG }); s.ell(12, 14, 2, 2, { z: 44, dz: 1, m: FANG }); }   // wet glints
      if (!dead) s.ell(0, 0, 27, 27, { z: 41, dz: 2, m: IRIS });
      if (lid > 0) { s.ell(0, -44 + lid * 46, 46, 30, { z: 60, dz: 20, m: SKIN }); s.ell(0, 50 - lid * 24, 46, 26, { z: 60, dz: 20, m: SKIN }); }
      else { s.ell(0, -48, 46, 16, { z: 60, dz: 18, m: SKIN }); }
    }
    M.iris.emis = function (c) { var a = Math.atan2(c.y, c.x), r = Math.hypot(c.x, c.y) / 27; return clamp(4.6 - r * 3.4 + (fbm(a * 6, r * 3, 61) - 0.5) * 2.4, 0, 5); };
    var deadScl = { ramp: ['#16161A', '#2A2A30', '#44444C', '#62626A', '#8A8A90'], ink: '#060608', noInk: true, emis: function (c) { return clamp(4 - Math.hypot(c.x, c.y) / 12, 0, 4); } };
    var ELIT = { pointLight: [LURE[0] - EYE[0], LURE[1] - EYE[1], 150, 260], amb: 0.1, wrap: 0.15 };
    P.eye = [part(EB, function (s) { eyeGeo(s, 0); }, MATS, ELIT), part(EB, function (s) { eyeGeo(s, 0.7); }, MATS, ELIT), part(EB, function (s) { eyeGeo(s, 0.15, true); }, [deadScl, M.fang, M.mouth, deadScl, deadScl, M.sucker, M.bio].map(function (m, i) { return i === 0 ? M.skin : m; }), ELIT)];
    var pup = { ramp: ['#040002'], ink: '#040002', noInk: true, noOutline: true, emis: function () { return 0; } };
    P.pupil = part([-5, -18, 5, 18], function (s) { s.ell(0, 0, 3.5, 16, { m: 0 }); }, [pup], { outline: false });
    /* the lure rod: three sway frames; the lure itself is its own glowing part */
    var ROOT = [-6, -292];
    P.rod = [-1, 0, 1].map(function (k) { var tip = [LURE[0] + k * 18, LURE[1] - 14 - Math.abs(k) * 3];
      return part([-300, -380, 20, -230], function (s) { s.tube(bez(ROOT, [-20, -372], [-150 + k * 10, -384], tip), function (t) { return lerp(9, 3, t); }, { z: 40, m: SKIN }); }, MATS, LIT); });
    P.rodTip = [-1, 0, 1].map(function (k) { return [LURE[0] + k * 18, LURE[1] - 14 - Math.abs(k) * 3]; });
    var lureM = { ramp: ['#0A3A40', '#1A8A90', '#4ADCD8', '#A8FFF4', '#FFFFFF'], ink: '#021014', noInk: true, emis: function (c) { return clamp(4.6 - Math.hypot(c.x + 3, c.y + 4) / 4.2, 0, 4); } };
    P.lure = [1, 1.25].map(function (k) { return part([-26, -28, 26, 28], function (s) { s.ell(0, 0, 16 * k, 17 * k, { m: 0 }); s.tube(function (u) { return [Math.sin(u * 4) * 2, -12 - u * 6]; }, function () { return 2.5; }, { z: -2, m: 0 }); }, [lureM], { outline: true }); });
    /* tentacles: rising, curling at the tip, suckers on the inner side. side: -1 curls left */
    function tentacle(h, side, r0, fog, seed, curl) {
      var pts = function (t) {
        if (t < 0.72) { var u = t / 0.72; return [side * (Math.sin(u * 2.4 + seed) * 26 - 10 * u), 60 - u * h]; }
        var q = (t - 0.72) / 0.28, a = q * Math.PI * (1.3 + curl), R = 34 * (1 - q * 0.55), top = [side * (Math.sin(2.4 + seed) * 26 - 10), 60 - h];
        return [top[0] + side * (R - Math.cos(a) * R) * -1, top[1] - Math.sin(a) * R];
      };
      return part([-150, -h - 120, 150, 70], function (s) { s.tube(pts, function (t) { return Math.max(1.5, r0 * (1 - t * 0.86)); }, { z: 0, m: function (t, v) { return v * side > 0.3 ? SUCK : SKIN; } }); }, MATS, { pointLight: fog.L, amb: 0.1, wrap: 0.2, fog: fog.f, rim: { col: '#5ACCB8', nz: 0.5, up: true } });
    }
    P.tentA = [0, 1].map(function (k) { return tentacle(250, 1, 30, { L: [-80, -150, 120, 240], f: ['#08101C', 0.35] }, 0.4, k * 0.25); });   // behind the ship, left
    P.tentB = [0, 1].map(function (k) { return tentacle(300, -1, 38, { L: [LURE[0] + 160, LURE[1], 120, 260], f: null }, 1.2, k * 0.25); });   // near the bow, in front
    P.tentC = [0, 1].map(function (k) { return tentacle(220, -1, 28, { L: [-200, -150, 120, 200], f: ['#08101C', 0.45] }, 2.2, k * 0.3); });   // far right
    return { id: 'angler', name: 'THE LANTERN MAW', col: '#5AF0E8', parts: P, EYE: EYE, LURE: LURE, eyeAt: EYE, mouthAt: [-120, -90] };
  }


  /* ====================================================== 3. THE ISLAND TURTLE (a ruined fortress on its back) */
  function turtle() {
    var M = {
      shell: { ramp: ['#060709', '#0D1013', '#15191C', '#1E2426', '#283030', '#343E3A', '#444E46', '#5A6252', '#767A66'], ink: '#030304' },
      moss: { ramp: ['#050803', '#0B1306', '#131F0B', '#1D2C10', '#283C16', '#344E1E', '#46642A', '#5E7E38'], ink: '#020401' },
      skin: { ramp: ['#070504', '#100C09', '#1A150F', '#262016', '#342C1F', '#443A29', '#584C35', '#706244', '#8C7E58'], ink: '#030202' },
      beak: { ramp: ['#030202', '#090706', '#110E0B', '#1A1511', '#251E18', '#322820', '#43352A', '#584636'], ink: '#020101' },
      stone: { ramp: ['#08080D', '#101018', '#191922', '#23232D', '#2F2F39', '#3D3D47', '#4D4D56', '#62626A', '#7C7C82'], ink: '#030306' },
      win: { ramp: ['#04181C', '#0C3C40', '#1E8A84', '#5AE0C8', '#D8FFF2'], ink: '#010608', noInk: true },
      eye: { ramp: ['#2A1200', '#6A3400', '#C07A0A', '#FFC23A', '#FFF0B0'], ink: '#0A0400', noInk: true },
      iron: { ramp: ['#040406', '#0C0C10', '#16161C', '#22222A', '#32323C', '#4A4A56'], ink: '#020203', spec: 0.6, hi: '#9A9AA8' },
      flag: { ramp: ['#060406', '#0E080C', '#180C12', '#24101A', '#341620', '#4A1C24'], ink: '#020102' },
      weed: { ramp: ['#050603', '#0C1006', '#151C0A', '#1F2A0E', '#2C3A14', '#3C4E1C'], ink: '#020301' },
      mouth: { ramp: ['#000000', '#030102', '#070305', '#0C0508', '#14080C', '#1E0C10'], ink: '#000000' },
      rock: { ramp: ['#060709', '#0D1013', '#15191C', '#1E2426', '#283030', '#343E3A', '#444E46', '#5A6252'], ink: '#030304' }
    };
    M.mouth.tex = function (c) { var d = Math.hypot(c.x - 20 * TK, c.y - 22 * TK) / TK; return -clamp(0.5 - d / 120, 0, 0.5) + (Math.abs(fbm(c.x / 6, c.y / 3, 91) - 0.5) < 0.04 ? -0.12 : 0); };
    M.rock.tex = function (c) { return (fbm(c.x / 6, c.y / 6, 33) - 0.5) * 0.6 + (fbm(c.x / 2.5, c.y / 2.5, 34) > 0.72 ? -0.2 : 0); };
    M.shell.tex = function (c) {   // scutes (a jittered cell pattern on the dome) with growth rings, pitted rock, barnacles near the water
      var gx = c.u / 0.3, gy = c.v / 0.26, ix = Math.floor(gx), iy = Math.floor(gy), d1 = 9, d2 = 9;
      for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) { var px = ix + xx + 0.2 + hash(ix + xx, iy + yy, 5) * 0.6, py = iy + yy + 0.2 + hash(ix + xx, iy + yy, 6) * 0.6, dd = Math.hypot(gx - px, gy - py); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; }
      var e = d2 - d1, ringf = (d1 * 5) % 1;
      var t = e < 0.07 ? -0.45 : e < 0.13 ? -0.15 : (ringf < 0.12 ? -0.08 : 0.04) + (fbm(c.x / 9, c.y / 9, 51) - 0.5) * 0.3;
      if (c.y > -40 && hash(Math.floor(c.x / 4), Math.floor(c.y / 4), 9) > 0.9) t += 0.3;
      return t + (fbm(c.x / 3, c.y / 3, 52) > 0.7 ? -0.15 : 0);
    };
    M.moss.tex = function (c) { return (fbm(c.x / 4, c.y / 4, 61) - 0.5) * 0.5; };
    M.skin.tex = function (c) { var w1 = Math.abs(fbm(c.x / 9, c.y / 5, 72) - 0.5) < 0.035 ? -0.28 : 0, w2 = Math.abs(fbm(c.x / 4, c.y / 4, 73) - 0.5) < 0.03 ? -0.14 : 0; return w1 + w2 + (fbm(c.x / 14, c.y / 14, 71) - 0.5) * 0.3 + (hash(Math.floor(c.x / 2), Math.floor(c.y / 2), 74) > 0.93 ? 0.12 : 0); };
    M.beak.tex = function (c) { return (fbm(c.x / 2.5, c.y / 16, 81) - 0.5) * 0.5 + ((Math.floor(c.u / 5) & 1) ? 0.04 : -0.04); };
    M.stone.tex = function (c) {   // bricks, cracks, moss stains
      var row = Math.floor(c.y / 6), bx = (c.x + (row & 1) * 6) / 12, f = bx - Math.floor(bx), fy = c.y / 6 - row;
      var t = (f < 0.09 || fy < 0.17) ? -0.25 : (hash(Math.floor(bx), row, 3) - 0.5) * 0.18;
      if (fbm(c.x / 10, c.y / 10, 91) > 0.68) t -= 0.25;
      return t;
    };
    M.win.emis = function (c) { return clamp(4 - Math.abs(c.u) * 0.2 - Math.abs(c.v) * 0.0, 2, 4); };
    M.flag.tex = function (c) { return (Math.sin(c.x * 0.25 + c.y * 0.05) * 0.12); };
    M.weed.tex = function (c) { return (hash(Math.floor(c.x), Math.floor(c.y / 3), 2) - 0.5) * 0.3; };
    var MATS = [M.shell, M.moss, M.skin, M.beak, M.stone, M.win, M.eye, M.iron, M.flag, M.weed, M.mouth, M.rock];
    var SHELL = 0, MOSS = 1, SKIN = 2, BEAK = 3, STONE = 4, WIN = 5, EYE = 6, IRON = 7, FLAG = 8, WEED = 9, TMOUTH = 10, ROCK = 11;
    var LIGHT = { light: [-0.72, -0.58, 0.4], amb: 0.11, wrap: 0.1, shadowLen: 70 };
    var P = {};
    function wall(s, x0, x1, yb, top, z, m) { var pts = [[x0, yb]]; for (var x = x0; x <= x1; x += 2) pts.push([x, top(x)]); pts.push([x1, yb]); s.poly(pts, { z: z, m: m, n: [0, 0, 1] }); }
    function sideFace(s, x, w, yb, yt, z, m) { s.poly([[x, yt], [x + w, yt - w * 0.5], [x + w, yb - w * 0.5], [x, yb]], { z: z - 1, m: m, n: [1, 0, 0.35] }); }
    function topFace(s, x0, x1, y, d, z, m) { s.poly([[x0, y], [x0 + d, y - d * 0.5], [x1 + d, y - d * 0.5], [x1, y]], { z: z - 1, m: m, n: [0, -1, 0.4] }); }
    function windowAt(s, x, y, w, h, z) { s.poly([[x, y + h], [x, y + w / 2], [x + w / 2, y], [x + w, y + w / 2], [x + w, y + h]], { z: z + 1, m: WIN, n: [0, 0, 1] }); }
    var jag = function (base, amp, seed) { return function (x) { return base - Math.abs(fbm(x / 7, seed, seed) - 0.5) * amp * 2 - (Math.floor(x / 6) & 1 ? 0 : 0); }; };
    function crenel(base, w) { return function (x) { return base - ((Math.floor(x / w) & 1) ? 6 : 0); }; }
    P.body = part([-260, -350, 360, 60], function (s) {
      // the fortress (front faces at z 120+ so the shell never covers them)
      wall(s, -40, 170, -170, jag(-232, 14, 3), 130, STONE);   // curtain wall, broken
      topFace(s, -40, 170, -232, 10, 130, MOSS);
      // left tower (broken at the top)
      wall(s, -78, -34, -160, jag(-300, 22, 5), 140, STONE); sideFace(s, -34, 12, -160, -296, 140, STONE);
      // keep with a collapsed roof
      wall(s, 14, 96, -200, function (x) { return x < 40 ? -284 + (x - 14) * 0.2 : x < 70 ? -268 + Math.abs(fbm(x / 5, 1, 7) - 0.5) * 30 : -290 + (x - 70) * 0.9; }, 136, STONE); sideFace(s, 96, 12, -200, -268, 136, STONE);
      // right tower with crenels and the flag
      wall(s, 140, 186, -168, crenel(-318, 6), 144, STONE); sideFace(s, 186, 12, -168, -312, 144, STONE); topFace(s, 140, 186, -312, 12, 144, STONE);
      s.tube(function (u) { return [164, -318 - u * 30]; }, function () { return 1.6; }, { z: 150, m: IRON });
      s.poly([[165, -348], [196, -344], [190, -338], [201, -332], [186, -330], [192, -322], [165, -326]], { z: 150, m: FLAG, n: [0.2, -0.1, 1] });
      // windows burning inside, gunports with cannons
      windowAt(s, -64, -282, 8, 14, 140); windowAt(s, -60, -240, 8, 12, 140); windowAt(s, 30, -258, 7, 12, 136); windowAt(s, 64, -246, 7, 12, 136); windowAt(s, 156, -296, 8, 14, 144); windowAt(s, 156, -250, 8, 12, 144);
      [[-40, -206], [6, -212], [118, -204]].forEach(function (g) { s.ell(g[0] + 4, g[1], 7, 6, { z: 131, dz: 3, m: WIN }); s.tube(function (u) { return [g[0] + 4 - u * 30, g[1] + u * 12]; }, function (u) { return 7 - u * 1.4 + (u > 0.88 ? 2 : 0); }, { z: 138, m: IRON, capped: true }); s.ell(g[0] - 25, g[1] + 10, 3, 3, { z: 146, dz: 1, m: TMOUTH }); });
      // the shell under it all
      s.ell(60, -40, 252, 152, { z: 0, dz: 120, m: SHELL, clip: function (x, y) { return y > 40; }, uv: function (lx, ly) { return [Math.asin(lx), Math.asin(ly)]; } });
      [[-120, -120, 40, 26], [-60, -166, 34, 22], [220, -120, 46, 30], [270, -70, 30, 26], [180, -168, 30, 20], [-170, -60, 30, 24]].forEach(function (r, k) { s.ell(r[0], r[1], r[2], r[3], { z: 70 + k * 3, dz: r[3], m: ROCK, rot: (k - 2) * 0.3, clip: function (x, y, lx, ly) { return fbm(x / 9, y / 9, k + 40) < 0.35 && Math.hypot(lx, ly) > 0.6; } }); });   // crags
      s.ell(60, -150, 170, 54, { z: 60, dz: 40, m: MOSS, clip: function (x, y, lx, ly) { return fbm(x / 14, y / 14, 77) < 0.42; } });   // moss mats on the crown
      s.tube(bez([-200, 10], [-120, 40], [220, 44], [320, 0]), function () { return 15; }, { z: 96, m: SHELL });   // the rim
      // dead tree
      s.tube(bez([210, -170], [214, -210], [236, -240], [250, -268]), function (t) { return 4 * (1 - t) + 1; }, { z: 100, m: BEAK, capped: true });
      s.tube(bez([226, -224], [244, -226], [256, -236], [268, -236]), function (t) { return 2 * (1 - t) + 0.8; }, { z: 101, m: BEAK, capped: true });
    }, MATS, LIGHT);
    /* the neck reaching toward the ship, a crest of rock spikes on its back */
    var neckPath = bez([-120, 30], [-200, 0], [-214, -110], [-196, -186]), neckR = function (t) { return lerp(54, 40, t); };
    P.neck = part([-340, -260, -40, 80], function (s) {
      for (var i = 0; i < 7; i++) { var t = 0.15 + i * 0.12, p = neckPath(t), q = neckPath(t + 0.01), tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty); tx /= tl; ty /= tl; var nx = ty, ny = -tx, r = neckR(t);
        (function (bx, by, nx, ny, L) { s.tube(function (u) { return [bx + nx * u * L + tx * u * L * 0.3, by + ny * u * L + ty * u * L * 0.3]; }, function (u) { return Math.max(1, 9 * (1 - u)); }, { z: -4, m: SHELL, capped: true }); })(p[0] + nx * r * 0.5, p[1] + ny * r * 0.5, nx, ny, 26 - i * 1.5); }
      s.tube(neckPath, neckR, { z: 0, m: SKIN });
      for (var k = 0; k < 9; k++) { var tt = 0.1 + k * 0.1, pp = neckPath(tt), rr3 = neckR(tt); s.ell(pp[0] - rr3 * 0.35, pp[1], 7, 5, { z: rr3 * 0.85, dz: 5, m: SHELL }); s.ell(pp[0] + rr3 * 0.1, pp[1] + 6, 9, 4, { z: rr3 * 0.92, dz: 4, m: SHELL }); }
    }, MATS, LIGHT);
    var HP = [-196, -214];
    var TK = 1.75, HB = [-120 * TK, -100 * TK, 110 * TK, 120 * TK];
    function headGeo(s) {
      s.ell(30, -2, 50, 40, { z: 0, dz: 40, m: SKIN });   // cranium
      s.ell(4, 16, 46, 28, { z: 10, dz: 30, m: SKIN });   // cheek
      s.ell(-28, -12, 13, 11, { z: 34, dz: 8, m: TMOUTH });   // the deep eye socket
      s.ell(-16, -32, 44, 14, { z: 40, dz: 16, m: SHELL, rot: -0.28 });   // brow plate, sloping down to the beak
      s.ell(34, -34, 30, 12, { z: 34, dz: 12, m: SHELL, rot: 0.15 });   // crown plate
      // knobbed horn scales over the head and cheeks (the snapping turtle's armour)
      for (var i = 0; i < 16; i++) { var a = -2.9 + i * 0.29, rr2 = 40 + (i % 3) * 5; s.ell(30 + Math.cos(a) * rr2 * 1.05, 2 + Math.sin(a) * rr2 * 0.86, 5 + (i % 3) * 2, 4 + (i % 2) * 2, { z: 30, dz: 5, m: SHELL, rot: a }); }
      for (i = 0; i < 4; i++) (function (k) { var b = [-2 + k * 16, -44 - k * 2]; s.tube(function (u) { return [b[0] + u * 14, b[1] - u * 10]; }, function (u) { return Math.max(0.7, 4 * (1 - u)); }, { z: 48, m: SHELL, capped: true }); })(i);   // brow spikes
      // the hooked beak: dark horn, ridged, a hook like a pick
      s.tube(bez([-6, -18], [-62, -34], [-106, -14], [-98, 38]), function (t) { return Math.max(1.2, lerp(30, 3, Math.pow(t, 0.8))); }, { z: 18, dzk: 0.75, m: BEAK, capped: true });
      s.ell(-62, -18, 3.5, 2, { z: 44, dz: 2, m: TMOUTH });   // nostril
      // scars and barnacles on the cheek
      for (i = 0; i < 6; i++) s.ell(40 + Math.cos(i * 2.1) * 22, 14 + Math.sin(i * 1.7) * 14, 2.5 + (i % 2), 2.5, { z: 42, dz: 3, m: ROCK });
      // the beard: weed hanging from the chin
      for (i = 0; i < 6; i++) (function (x0, L, k) { s.tube(function (u) { return [x0 + Math.sin(u * 6 + k) * 3 + u * 6, 40 + u * L]; }, function (u) { return Math.max(0.8, 3 * (1 - u)); }, { z: 30, m: WEED, capped: true }); })(-30 + i * 10, 34 + (i * 7) % 20, i);
    }
    P.head = part(HB, function (s) { headGeo(scaled(s, TK)); }, MATS, LIGHT);
    var hinge = [20, 20];
    function jawGeo(s, a, glow) {
      function R2(p) { return rotP(p, hinge, -a); }
      if (a > 0.05) { var mc = R2([-34, 26]); s.ell((mc[0] + -34) / 2 + 22, (mc[1] + 18) / 2 + 2, 44, 6 + a * 30, { z: -40, dz: 20, m: TMOUTH, rot: -a * 0.45 });   // a rounded cavity, deepest at the throat
        for (var rg = 0; rg < 5; rg++) s.ell(-60 + rg * 16, 19, 3, 2, { z: -8, dz: 2, m: BEAK }); }
      if (a > 0.05) s.ell(R2([-30, 30])[0], R2([-30, 30])[1] - 4, 30, 7, { z: -10, dz: 6, m: SKIN, rot: -a * 0.8 });   // the tongue
      s.tube(function (t) { return R2([lerp(24, -80, t), lerp(30, 28, t) + Math.sin(t * Math.PI) * 4 + t * t * -6]); }, function (t) { return Math.max(2, lerp(20, 6, t)); }, { z: 4, dzk: 0.8, m: function (t) { return t > 0.45 ? BEAK : SKIN; }, capped: true });
    }
    M.win.emis = function (c) { return 3 + ((Math.floor(c.y / 3) + Math.floor(c.x / 2)) % 3 === 0 ? 1 : 0); };
    P.jaw = [0, 0.3, 0.6].map(function (a) { return part(HB, function (s) { jawGeo(scaled(s, TK), a); }, MATS, LIGHT); });
    var winGlow = { ramp: ['#2A0A00', '#6A2000', '#C05A08', '#FFA030', '#FFE6A0'], ink: '#0A0200', noInk: true, emis: function (c) { var d = Math.hypot(c.x - 20 * TK, c.y - 24 * TK) / (100 * TK); return clamp(4.6 - d * 5, 0, 4); } };
    P.jaw.push(part(HB, function (s) { jawGeo(scaled(s, TK), 0.72, false); }, [M.shell, M.moss, M.skin, M.beak, M.stone, winGlow, M.eye, M.iron, M.flag, M.weed, M.mouth, M.rock], LIGHT));
    var eyeM = { ramp: ['#141A1E', '#36424A', '#6A7C82', '#A2B4B8', '#CADADC'], ink: '#020304', noInk: true, emis: function (c) { var d = Math.hypot(c.x * 0.8, c.y * 1.3); return d < 3 ? 4 : d < 6 ? 3 : d < 9.5 ? 2 : 1; } };
    var deadEye = { ramp: ['#0A0A0C', '#1C1A1E', '#2E2C30'], ink: '#040304', noInk: true, emis: function () { return 1; } };
    P.eye = [part([-18, -14, 18, 14], function (s) { s.ell(0, 0, 11, 4.5, { m: 0, rot: -0.32 }); }, [eyeM], {}), part([-18, -14, 18, 14], function (s) { s.ell(0, 0, 12, 3, { m: 0, rot: -0.3 }); }, [eyeM], {}), part([-18, -14, 18, 14], function (s) { s.ell(0, 0, 12, 6, { m: 0, rot: -0.3 }); }, [deadEye], {})];
    var pup = { ramp: ['#060100'], ink: '#060100', noInk: true, noOutline: true, emis: function () { return 0; } };
    P.pupil = part([-3, -3, 3, 3], function (s) { s.ell(0, 0, 1.3, 1.3, { m: 0 }); }, [pup], { outline: false });
    /* the front flipper, raised out of the water, claws forward */
    P.flipper = part([-220, -120, 60, 70], function (s) {   // a broad paddle with claws on the leading edge, raised out of the water
      s.tube(bez([20, 50], [0, 0], [-30, -30], [-60, -50]), function (t) { return lerp(28, 20, t); }, { z: 0, dzk: 0.7, m: SKIN });
      s.ell(-120, -70, 92, 24, { z: 10, dz: 14, m: SKIN, rot: 0.32 });
      s.ell(-150, -76, 56, 12, { z: 20, dz: 8, m: SHELL, rot: 0.34 });   // the horny leading edge
      for (var i = 0; i < 3; i++) (function (k) { var b = [-176 + k * 22, -104 + k * 7]; s.tube(function (u) { return [b[0] - u * 16, b[1] - u * 8 + u * u * 12]; }, function (u) { return Math.max(0.8, 4.5 * (1 - u)); }, { z: 26, m: BEAK, capped: true }); })(i);
    }, MATS, LIGHT);
    return { id: 'turtle', name: 'THE DROWNED FORT', col: '#FFA030', parts: P, HP: HP, eyeAt: [-28 * TK, -12 * TK], cannons: [[-62, -208], [-16, -214], [96, -206]] };
  }

  window.KINGS = { build: function (id) { if (id === 'leviathan') return leviathan(); if (id === 'angler') return angler(); if (id === 'turtle') return turtle(); return null; }, ids: ['leviathan', 'angler', 'turtle'] };
})();
