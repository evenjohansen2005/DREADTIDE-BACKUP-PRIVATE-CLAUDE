/* THE DAMNED GALLEON: a boss entrance for TikTok (brief 203, JOB D1, 2026-12-16).
   A colossal ghost galleon rises bow-first out of the black sea in front of our small ship. Built like THE LANTERN MAW:
   the sculpt kit (../../fight/lab/art/seaking/sculpt.js) bakes every big part ONCE (hull + skull figurehead, three rib-masts, the main mast)
   with ONE STORY LIGHT (the green lantern in the crow's nest; before it ignites, the only light is the skull's eyes) and ONE FOCAL GLOW
   (the figurehead's eye sockets). Then it is animated by moving those images: rise, rib unfold, mast slide, light level, water, camera.
   Everything on screen is a pure function of t (ms), so ?t= seeks frame-exact.
   window.GAL = { setup({ canvas, vertical }) -> Promise, draw(t), ready, LEN, T } */
(function () {
  'use strict';
  var SC = window.SCULPT;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u, k) { u = clamp(u, 0, 1); k = k || 1.7; return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); }
  function hash(a, b) { return SC.hash(a | 0, b | 0, 7); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function bez(p0, p1, p2, p3) { return function (t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }; }
  var fbm = SC.fbm;

  /* ============================================================ THE SCRIPT (ms) */
  var T = {
    len: 8000,
    ignite: 120,            // the eyes flare to full (they are already lit at frame 0)
    quake: [450, 850],     // the sea bulges, our deck rattles
    burst: 1200,            // the hull breaks the surface
    riseEnd: 3800,
    ribs: [[2000, 2480], [2300, 2780], [2600, 3080]],   // each pair of rib-masts unfolds; its lanterns tick on at the end
    mast: [2100, 2950], lantern: 3150,                  // the main mast slides up; the crow's nest lantern ignites (THE STORY LIGHT)
    flare: 4050,            // the eyes FLARE: flash, hold, shake
    cannons: [4700, 4980, 5240],
    card: 5650,             // the name slams
    crew: 6450, stare: 7250              // ghost crew rise at the rail and raise lanterns
  };
  var HOLDS = [[T.flare, 100], [T.card + 90, 100]];   // freeze frames (the world stops; the flash and the shake keep going)
  function worldT(t) { var o = t; HOLDS.forEach(function (h) { if (t > h[0]) o -= Math.min(t - h[0], h[1]); }); return o; }

  /* ============================================================ GALLEON GEOMETRY (galleon-local art px: x right, y down, waterline y = 0) */
  var D = 110;                     // how far the prow sticks out toward us
  function hw(y) { var u = clamp(-y / 380, 0, 1); return 118 + 84 * Math.sin(Math.PI / 2 * Math.min(1, u / 0.66)) - 20 * Math.pow(Math.max(0, (u - 0.66) / 0.34), 2); }   // a U: narrow at the water, wide at the gun deck, a little tumblehome at the rail   // half width of the hull, bow-on
  function railY(x) { return -380 + 0.0009 * x * x; }   // the rail: high at the prow, dropping to the sides
  function hullZ(x, y) { var a = Math.abs(x) / hw(y); return a >= 1 ? 0 : D * (1 - Math.pow(a, 1.6)); }
  var EYES = [[-33, -447], [33, -447]], LANT = [0, -752];
  var PORTS = [[-62, -205], [62, -205], [-112, -200], [112, -200], [-158, -188], [158, -188], [-86, -112], [86, -112], [-138, -106], [138, -106]];
  var RIBS = [   // right side; the left is the mirror image. base on the deck, tip leaning in like a ribcage
    { b: [46, -392], c1: [110, -540], c2: [190, -700], tip: [128, -770], r0: 12, yard: 0.5, yl: 70 },
    { b: [104, -386], c1: [190, -500], c2: [290, -600], tip: [236, -690], r0: 11, yard: 0.55, yl: 60 },
    { b: [160, -372], c1: [250, -440], c2: [350, -500], tip: [298, -590], r0: 10, yard: 0.5, yl: 52 }
  ];

  /* ============================================================ MATERIALS */
  var M = {
    wood: { ramp: ['#030509', '#060A12', '#0A111B', '#0F1A24', '#15242C', '#1D3034', '#283E3C', '#365046', '#486650', '#5E7E5C'], ink: '#020306', spec: 0.22, hi: '#B8FFD8' },
    bone: { ramp: ['#0C0B0C', '#1C1A19', '#302C27', '#47433A', '#625C4D', '#7F7864', '#9E967D', '#BCB49A', '#D6CEB8', '#ECE6D6'], ink: '#050405', spec: 0.3, hi: '#F4FFF6' },
    horn: { ramp: ['#080607', '#120F0D', '#1E1914', '#2C251C', '#3C3224', '#50432E', '#66573A', '#7E6C48'], ink: '#040303', spec: 0.25, hi: '#DFFFE8' },
    iron: { ramp: ['#040507', '#0A0C10', '#12161A', '#1C2226', '#283034', '#364042', '#4A5654'], ink: '#020203', spec: 0.5, hi: '#C8FFE0' },
    port: { ramp: ['#010203', '#02040A', '#040810'], ink: '#010102', shadow: false, ao: false, noInk: true },
    socket: { ramp: ['#04120C', '#0A3022', '#146040', '#24A066', '#56E090', '#7CFFB2', '#C8FFE0', '#FFFFFF'], ink: '#020806', noInk: true, noOutline: true },
    sail: { ramp: ['#030507', '#070B0E', '#0C1215', '#121A1C', '#182224', '#1F2C2C', '#283834', '#34463E'], ink: '#020304', spec: 0 },
    weed: { ramp: ['#020604', '#050E08', '#0A170E', '#112214', '#1A321C', '#264428'], ink: '#010302' },
    dark: { ramp: ['#010102', '#030305', '#06060A'], ink: '#010102', shadow: false, noInk: true }
  };
  M.wood.tex = function (c) {
    var sheer = c.y + 0.0011 * c.x * c.x, f = ((sheer / 11) % 1 + 1) % 1, pl = Math.floor(sheer / 11), butt = ((c.x + hash(pl, 3) * 90) % 90 + 90) % 90;
    var t = f < 0.12 ? -0.32 : f > 0.85 ? 0.05 : 0; if (butt < 1.2) t -= 0.22;
    t += (fbm(c.x / 26, c.y / 14, 3) - 0.5) * 0.36;                 // rot and stains
    if (fbm(c.x / 9, c.y / 9, 8) > 0.74) t -= 0.22;                  // holes eaten out
    if (c.y > -95) { var bx = Math.floor(c.x / 7), by = Math.floor(c.y / 6); if (hash(bx, by) > 0.55) { var cx2 = (bx + 0.5) * 7, cy2 = (by + 0.5) * 6, d = Math.hypot(c.x - cx2, c.y - cy2); if (d < 2.6) t += d < 1.2 ? -0.3 : 0.2; } }   // barnacles at the waterline
    return t;
  };
  M.bone.tex = function (c) { var k = Math.abs(fbm(c.x / 16, c.y / 16, 11) - 0.5) < 0.016 ? -0.4 : 0; return k + (fbm(c.x / 7, c.y / 7, 12) - 0.5) * 0.16; };
  M.horn.tex = function (c) { var f = ((c.u / 7) % 1 + 1) % 1; return (f < 0.2 ? -0.28 : f > 0.8 ? 0.1 : 0) + (fbm(c.x / 5, c.y / 5, 4) - 0.5) * 0.1; };
  M.iron.tex = function (c) { return (fbm(c.x / 4, c.y / 4, 21) - 0.5) * 0.2; };
  M.sail.tex = function (c) { return Math.sin(c.x * 0.45 + Math.sin(c.y * 0.05) * 2) * 0.1 + (fbm(c.x / 10, c.y / 22, 5) - 0.5) * 0.3; };
  M.socket.emis = function (c) { var d = Math.hypot(c.u, c.v * 1.1); return d < 0.22 ? 7 : d < 0.38 ? 6 : d < 0.55 ? 5 : d < 0.72 ? 4 : d < 0.86 ? 3 : 2; };
  var MATS = [M.wood, M.bone, M.horn, M.iron, M.port, M.socket, M.sail, M.weed, M.dark];
  var WOOD = 0, BONE = 1, HORN = 2, IRON = 3, PORT = 4, SOCK = 5, SAIL = 6, WEED = 7, DARK = 8;

  /* two lights: DARK = only the eyes light the ship (from the skull, close and green); LIT = the crow's nest lantern (the story light) */
  var RIM = { col: '#7CFFB2', nz: 0.5, up: true };
  var L_DARK = { pointLight: [0, -446, 215, 46], amb: 0.03, wrap: 0.3, shadowLen: 40, rim: { col: '#2AA060', nz: 0.35, up: false } };
  function L_LIT(pw) { return { pointLight: [LANT[0], LANT[1] + 10, 230, pw], amb: 0.06, wrap: 0.18, shadowLen: 70, rim: RIM }; }
  function tintDark(v, slot) { if (slot !== 'ramp' && slot !== 'ink') return v; return [R(v[0] * 0.42), R(v[1] * 0.8), R(v[2] * 0.62)]; }
  function tintLit(v, slot) { if (slot !== 'ramp') return v; return [R(v[0] * 0.86), R(v[1] * 0.97), R(v[2] * 0.9)]; }

  function dmix(a, b, lv) {   // a dithered mix of two same-size canvases (lv 0..1 in quarter steps): pixel-art crossfade
    var w = a.width, h = a.height, o = mk(w, h), g = o.getContext('2d'), A = a.getContext('2d').getImageData(0, 0, w, h), B = b.getContext('2d').getImageData(0, 0, w, h), d = A.data, e = B.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var on = lv >= 0.75 ? ((x + 2 * y) & 3) !== 0 : lv >= 0.5 ? ((x + y) & 1) === 0 : ((x & 1) === 0 && (y & 1) === 0); if (on) { var i = (y * w + x) * 4; d[i] = e[i]; d[i + 1] = e[i + 1]; d[i + 2] = e[i + 2]; d[i + 3] = e[i + 3]; } }
    g.putImageData(A, 0, 0); return o;
  }
  /* bake one part with both lights; returns { lv: [dark, 25%, 50%, 75%, lit], x0, y0 } */
  function part(b, build, pw) {
    var s = SC.make(b[2] - b[0], b[3] - b[1], -b[0], -b[1]); build(s);
    var sp = MATS.map(function (m) { return m.spec; }); MATS.forEach(function (m) { m.spec = 0; });
    SC.recolor = tintDark; var dk = s.bake(MATS, L_DARK).cv;
    MATS.forEach(function (m, i) { m.spec = sp[i]; });
    SC.recolor = tintLit; var lt = s.bake(MATS, L_LIT(pw || 700)).cv; SC.recolor = null;
    return { lv: [dk, dmix(dk, lt, 0.25), dmix(dk, lt, 0.5), dmix(dk, lt, 0.75), lt], x0: b[0], y0: b[1], w: b[2] - b[0], h: b[3] - b[1] };
  }

  /* ---------- the hull: a V prow seen bow-on, planks, wales, gun ports, a spine down the stem, weed, and the skull */
  function hullGeo(s) {
    var p = ++s.serial, px, py;
    for (py = 0; py < s.h; py++) { var y = py - s.oy + 0.5; if (y > 24) continue; var H = hw(y), u = clamp(-y / 380, 0, 1);
      for (px = 0; px < s.w; px++) { var x = px - s.ox + 0.5; if (y < railY(x)) continue; var a = Math.abs(x) / H; if (a >= 1) continue;
        var z = D * (1 - Math.pow(a, 1.6)), dzdx = -D * 1.6 * Math.pow(a, 0.6) / H * (x < 0 ? -1 : 1), nx = -dzdx, ny = 0.34 - 0.44 * u, nz = 1, L = Math.hypot(nx, ny, nz);
        s.put(py * s.w + px, z, WOOD, nx / L, ny / L, nz / L, x, y, p); } }
    // wales: two heavy raised bands following the sheer
    [-262, -150, -58].forEach(function (y0, k) { var H = hw(y0) - 3; s.tube(function (t) { var x = lerp(-H, H, t); return [x, y0 - 0.0011 * x * x]; }, function () { return k === 1 ? 6 : 5; }, { z: function (t) { var x = lerp(-H, H, t); return hullZ(x, y0) - 2; }, m: k === 1 ? IRON : WOOD }); });
    // the rail: a top beam, balusters, a lower beam
    var RH = 196;
    s.tube(function (t) { var x = lerp(-RH, RH, t); return [x, railY(x) + 2]; }, function () { return 6; }, { z: function (t) { var x = lerp(-RH, RH, t); return hullZ(x, railY(x)) - 2; }, m: WOOD });
    for (var bx = -186; bx <= 186; bx += 13) { if (hash(bx, 5) < 0.18) continue; (function (bx) { var y0 = railY(bx), z0 = hullZ(bx, y0) - 6, hgt = 22 + (hash(bx, 9) < 0.2 ? -9 : 0); s.tube(function (t) { return [bx, y0 - t * hgt]; }, function () { return 2.6; }, { z: z0, m: WOOD, capped: true }); })(bx); }
    s.tube(function (t) { var x = lerp(-RH + 6, RH - 6, t); return [x, railY(x) - 24]; }, function () { return 4; }, { z: function (t) { var x = lerp(-RH, RH, t); return hullZ(x, railY(x)) - 6; }, m: function (t) { return (t > 0.12 && t < 0.18) || (t > 0.8 && t < 0.85) ? -1 : WOOD; } });
    // gun ports: an iron frame, a black hole, a lid hanging open
    PORTS.forEach(function (q) { var z = hullZ(q[0], q[1]); s.poly([[q[0] - 12, q[1] - 11], [q[0] + 12, q[1] - 11], [q[0] + 12, q[1] + 11], [q[0] - 12, q[1] + 11]], { z: z + 3, m: IRON, n: [q[0] / 300, 0.1, 1] });
      s.poly([[q[0] - 9, q[1] - 8], [q[0] + 9, q[1] - 8], [q[0] + 9, q[1] + 8], [q[0] - 9, q[1] + 8]], { z: z + 4, m: PORT });
    });
    // the spine down the stem: vertebrae from the skull into the water
    for (var v = 0; v < 15; v++) { var vy = -330 + v * 24; s.ell(0, vy, 17 - v * 0.35, 9, { z: D - 6, dz: 14, m: BONE }); s.ell(-14, vy + 2, 8, 4, { z: D - 10, dz: 6, m: BONE, rot: 0.4 }); s.ell(14, vy + 2, 8, 4, { z: D - 10, dz: 6, m: BONE, rot: -0.4 }); }
    // weed hanging off the wales
    for (var wv = 0; wv < 34; wv++) { (function (k) { var x0 = (hash(k, 1) - 0.5) * 2 * (hw(-150) - 20), y0 = [-262, -150, -58][k % 3] - 0.0011 * x0 * x0 + 4, len = 20 + hash(k, 2) * 46, ph = hash(k, 3) * 6;
      s.tube(function (t) { return [x0 + Math.sin(t * 5 + ph) * 3, y0 + t * len]; }, function (t) { return Math.max(0.7, 2.6 * (1 - t)); }, { z: hullZ(x0, y0) + 3, m: WEED, capped: true }); })(wv); }
    skullGeo(s);
  }
  /* ---------- the figurehead: a horned skull the size of a house, mounted high on the prow */
  function skullGeo(s) {
    var Z0 = D + 10;
    // the bracket that holds it: iron straps into the prow
    s.tube(function (t) { return [lerp(-70, 70, t), -360 + Math.sin(t * Math.PI) * 10]; }, function () { return 7; }, { z: Z0 - 30, m: IRON });
    // horns: ram horns curling out and down, ringed
    [-1, 1].forEach(function (sd) { var cx = sd * 112, cy = -486; s.tube(function (t) { var a = -Math.PI * 0.95 + t * Math.PI * 1.55, r = 58 * (1 - 0.55 * t); return [cx + sd * Math.cos(a) * r * -1 + sd * -6, cy + Math.sin(a) * r * 0.9]; }, function (t) { return 2.5 + 17 * Math.pow(1 - t, 0.9); }, { z: function (t) { return Z0 + 6 + t * 26; }, m: HORN, capped: true }); });
    s.ell(0, -466, 80, 74, { z: Z0 + 6, dz: 62, m: BONE });                                    // cranium
    s.ell(0, -520, 40, 16, { z: Z0 + 46, dz: 14, m: BONE });                                   // brow plate
    [-1, 1].forEach(function (sd) {
      s.ell(sd * 56, -424, 20, 9, { z: Z0 + 46, dz: 10, m: BONE, rot: sd * -0.5 });             // cheekbones (blades, not balls)
      s.poly([[sd * 70, -440], [sd * 48, -428], [sd * 36, -400], [sd * 50, -384], [sd * 66, -404]], { z: Z0 + 36, m: BONE, n: [sd * 0.6, 0.2, 0.8] });   // the hollow under the cheek
      s.ell(sd * 36, -470, 31, 9, { z: Z0 + 60, dz: 12, m: BONE, rot: sd * 0.34 });             // brow ridges, angled down to the middle: a scowl
      s.ell(sd * 33, -447, 22, 19, { z: Z0 + 50, dz: 10, m: SOCK, uv: function (a, b) { return [a, b]; } });   // THE EYE SOCKETS (the focal glow)
    });
    s.ell(0, -396, 42, 26, { z: Z0 + 36, dz: 30, m: BONE });                                   // maxilla
    s.poly([[-2, -427], [-11, -404], [-3, -409]], { z: Z0 + 70, m: DARK }); s.poly([[2, -427], [11, -404], [3, -409]], { z: Z0 + 70, m: DARK });   // nose
    s.poly([[-44, -378], [44, -378], [40, -352], [-40, -352]], { z: Z0 + 34, m: DARK });          // the open mouth
    var UT = [18, 22, 17, 24, 20, 20, 24, 17, 22, 18];
    UT.forEach(function (L, i) { var x = -40 + i * 8.9; s.tube(function (t) { return [x + t * (i < 5 ? 1.5 : -1.5), -381 + t * L]; }, function (t) { return Math.max(0.6, 3.9 * (1 - t * 0.8)); }, { z: Z0 + 52, m: BONE, capped: true }); });
    s.ell(0, -343, 46, 15, { z: Z0 + 24, dz: 22, m: BONE });                                   // lower jaw, hanging open
    [12, 16, 10, 14, 14, 10, 16, 12].forEach(function (L, i) { var x = -33 + i * 9.4; s.tube(function (t) { return [x, -352 - t * L]; }, function (t) { return Math.max(0.6, 3.3 * (1 - t * 0.8)); }, { z: Z0 + 44, m: BONE, capped: true }); });
    // a crown of broken iron spikes on the brow
    for (var k = 0; k < 7; k++) { (function (k) { var a = -Math.PI / 2 + (k - 3) * 0.32, bx = Math.cos(a) * 66, by = -470 + Math.sin(a) * 66, L = 22 + (k === 3 ? 22 : k % 2 ? 8 : 14); s.tube(function (t) { return [bx + Math.cos(a) * t * L, by + Math.sin(a) * t * L]; }, function (t) { return Math.max(0.7, 4.5 * (1 - t)); }, { z: Z0 + 20, m: IRON, capped: true }); })(k); }
  }
  /* ---------- a rib-mast: a broken mast curved like a titan's rib, an iron-banded spar, a broken yard, a torn sail */
  function ribGeo(s, r) {
    var path = bez(r.b, r.c1, r.c2, r.tip), rad = function (t) { return Math.max(3, r.r0 * (1 - t * 0.62)); };
    s.tube(path, rad, { z: 0, m: function (t) { var f = (t * 40) % 1; return f < 0.09 ? IRON : WOOD; } });
    var yp = path(r.yard), yq = path(r.yard + 0.02), tx = yq[0] - yp[0], ty = yq[1] - yp[1], tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    var nx = -ty, ny = tx; if (nx > 0) { nx = -nx; ny = -ny; }
    var y0 = [yp[0] - nx * r.yl * 0.35, yp[1] - ny * r.yl * 0.35], y1 = [yp[0] + nx * r.yl, yp[1] + ny * r.yl];
    s.tube(function (t) { return [lerp(y0[0], y1[0], t), lerp(y0[1], y1[1], t)]; }, function (t) { return Math.max(2, 5 * (1 - t * 0.5)); }, { z: 6, m: WOOD, capped: true });
    // torn sail hanging from the yard: a sheet with holes and a ragged hem
    var p = ++s.serial, L = r.yl * 1.35, x, yv;
    for (var i = 0; i <= 1; i += 0.004) for (var j = 0; j <= 1; j += 0.006) {
      var hem = 0.55 + 0.45 * fbm(i * 6, 3, 50 + r.r0); if (j > hem) continue; if (fbm(i * 9 + r.r0, j * 7, 51) > 0.66) continue;
      x = lerp(y0[0], y1[0], i) + Math.sin(j * 3 + i * 4) * 4; yv = lerp(y0[1], y1[1], i) + 5 + j * L;
      var px = R(x + s.ox - 0.5), py = R(yv + s.oy - 0.5); if (px < 0 || py < 0 || px >= s.w || py >= s.h) continue;
      s.put(py * s.w + px, 2 - j * 4, SAIL, 0.15, -0.1 + j * 0.2, 0.97, x, yv, p);
    }
    // a hook at the tip for the lantern
    s.tube(function (t) { return [r.tip[0] + Math.sin(t * 2.6) * 8, r.tip[1] - 2 + t * 10]; }, function () { return 1.6; }, { z: 4, m: IRON });
  }
  function castleGeo(s) {
    // the stern castle, far behind, towering over the rail: galleon windows in rows
    s.box(-150, -520, 300, 170, { z: -70, m: WOOD, top: 12, side: 0 });
    s.tube(function (t) { return [lerp(-156, 156, t), -522]; }, function () { return 5; }, { z: -62, m: WOOD });
    for (var cx = -150; cx <= 150; cx += 15) s.tube(function (t) { return [cx, -522 - t * 18]; }, function () { return 2.2; }, { z: -64, m: WOOD, capped: true });
    s.tube(function (t) { return [lerp(-152, 152, t), -540]; }, function () { return 3; }, { z: -64, m: WOOD });
    [-470, -420].forEach(function (wy) { for (var wx = -132; wx <= 132; wx += 24) { s.poly([[wx - 7, wy - 12], [wx + 7, wy - 12], [wx + 7, wy + 10], [wx - 7, wy + 10]], { z: -66, m: IRON }); s.poly([[wx - 5, wy - 10], [wx + 5, wy - 10], [wx + 5, wy + 8], [wx - 5, wy + 8]], { z: -65, m: PORT }); } });
  }
  function mastGeo(s) {
    s.tube(function (t) { return [Math.sin(t * 3) * 2, lerp(-360, -720, t)]; }, function (t) { return lerp(14, 9, t); }, { z: 0, m: function (t) { var f = (t * 26) % 1; return f < 0.1 ? IRON : WOOD; } });
    s.ell(0, -716, 34, 13, { z: 4, dz: 18, m: WOOD });            // crow's nest basket
    s.ell(0, -710, 30, 10, { z: 10, dz: 12, m: IRON, clip: function (x, y, lx, ly) { return ly < 0.2; } });
    for (var k = -2; k <= 2; k++) s.tube(function (t) { return [k * 13, lerp(-716, -736, t)]; }, function () { return 2; }, { z: 18, m: IRON, capped: true });
    s.tube(function (t) { return [lerp(-30, 30, t), -736]; }, function () { return 2.4; }, { z: 18, m: IRON });
    s.tube(function (t) { return [Math.sin(t * 7) * 3 + 2, lerp(-720, -790, t)]; }, function (t) { return Math.max(1.5, 6 * (1 - t)); }, { z: 0, m: WOOD, capped: true });   // the snapped top
    // a tattered pennant
    var p = ++s.serial; for (var i = 0; i <= 1; i += 0.006) for (var j = -1; j <= 1; j += 0.05) { var w = 9 * (1 - i * 0.7); if (fbm(i * 8, j * 3, 61) > 0.68 && i > 0.3) continue; var x = 6 + i * 90, y = -782 + Math.sin(i * 7) * 6 + j * w, px = R(x + s.ox), py = R(y + s.oy); if (px < 0 || py < 0 || px >= s.w || py >= s.h) continue; s.put(py * s.w + px, -2, SAIL, 0, -0.3, 0.95, x, y, p); }
  }

  /* ============================================================ BUILD (once) */
  var G = null;
  function build() {
    var t0 = performance.now();
    G = {};
    G.hull = part([-232, -600, 232, 26], hullGeo, 760);
    G.ribs = RIBS.map(function (r) { var x0 = Math.min(r.b[0], r.tip[0]) - 60, x1 = Math.max(r.c2[0], r.tip[0]) + 40; return part([x0, r.tip[1] - 30, x1, r.b[1] + 20], function (s) { ribGeo(s, r); }, 230); });
    G.ribsL = G.ribs.map(function (p) { return { lv: p.lv.map(function (cv) { var o = mk(cv.width, cv.height), g = o.getContext('2d'); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); return o; }), x0: -(p.x0 + p.w), y0: p.y0, w: p.w, h: p.h }; });
    G.castle = part([-170, -566, 170, -330], castleGeo, 600);
    G.mast = part([-60, -800, 110, -350], mastGeo, 200);
    G.ms = R(performance.now() - t0);
    // water streams pour from these galleon-local points while it rises
    G.streams = [];
    for (var x = -190; x <= 190; x += 30) G.streams.push([x + R(hash(x, 4) * 4), railY(x) + 2, hash(x, 1)]);
    [-262, -150, -58].forEach(function (y0) { for (var x = -hw(y0) + 20; x < hw(y0) - 8; x += 64) G.streams.push([R(x + hash(x, y0) * 6), R(y0 - 0.0011 * x * x + 6), hash(x, y0 + 1)]); });
    PORTS.forEach(function (q) { G.streams.push([q[0] - 4, q[1] + 9, 0.2]); G.streams.push([q[0] + 4, q[1] + 9, 0.7]); });
    for (x = -36; x <= 36; x += 12) G.streams.push([x, -333, hash(x, 99)]);
    [-1, 1].forEach(function (sd) { G.streams.push([sd * 150, -440, 0.3]); G.streams.push([sd * 140, -430, 0.6]); G.streams.push([sd * 66, -410, 0.9]); });
  }

  /* ============================================================ TEXT (Jersey 25, drawn at art resolution and thresholded so it stays pixel-crisp) */
  function textImg(str, size, fill, ink, ow, shade) {
    var g0 = mk(4, 4).getContext('2d'); g0.font = size + "px 'Jersey 25'"; var w = Math.ceil(g0.measureText(str).width) + ow * 2 + 6, h = Math.ceil(size * 1.1) + ow * 2 + 4;
    var a = mk(w, h), g = a.getContext('2d'); g.font = size + "px 'Jersey 25'"; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(str, ow + 3, ow + 2);
    var src = g.getImageData(0, 0, w, h).data, o = mk(w, h), og = o.getContext('2d'), im = og.createImageData(w, h), d = im.data, F = SC.hex(fill), K = SC.hex(ink), S2 = shade ? SC.hex(shade) : F;
    function A(x, y) { return x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 110; }
    var top = h, bot = 0; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (A(x, y)) { top = Math.min(top, y); bot = Math.max(bot, y); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var q = (y * w + x) * 4;
      if (A(x, y)) { var c = (y - top) / Math.max(1, bot - top) > 0.62 ? S2 : F; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; continue; }
      var near = false; for (var dy = -ow; dy <= ow && !near; dy++) for (var dx = -ow; dx <= ow; dx++) if (Math.abs(dx) + Math.abs(dy) <= ow + 1 && A(x + dx, y + dy)) { near = true; break; }
      if (near) { d[q] = K[0]; d[q + 1] = K[1]; d[q + 2] = K[2]; d[q + 3] = 255; } }
    og.putImageData(im, 0, 0); return o;
  }

  /* ============================================================ DRAW HELPERS (art px) */
  var C, A, W, H, V, OUT, OG;
  function disc(c, x, y, r) { x = R(x); y = R(y); r = Math.max(0, R(r)); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function ringD(c, x, y, r, th) { x = R(x); y = R(y); for (var dy = -R(r + th); dy <= R(r + th); dy++) { var ro = Math.sqrt(Math.max(0, (r + th) * (r + th) - dy * dy)), ri = Math.sqrt(Math.max(0, r * r - dy * dy)); var a = Math.floor(ro), b = Math.floor(ri); if (Math.abs(dy) >= r) { c.fillRect(x - a, y + dy, 2 * a + 1, 1); } else { c.fillRect(x - a, y + dy, a - b, 1); c.fillRect(x + b + 1, y + dy, a - b, 1); } } }
  function halo(c, x, y, r, col, steps, al) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; for (var i = 0; i < steps; i++) { c.globalAlpha = al; disc(c, x, y, r * (1 - i / steps)); } c.restore(); }
  function hexA(hx, a) { var v = SC.hex(hx); return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')'; }

  /* ============================================================ THE CAMERA (top edge of the view in world y; x is centred on the prow) */
  var CAMV = [[0, -556], [1500, -580], [3900, -822], [8000, -846]];
  var CAMH = [[0, -284], [1450, -310], [3250, -792], [3600, -792], [3950, -612], [4450, -604], [4700, -486], [5420, -478], [5800, -552], [8000, -566]];
  function camAt(keys, t) { for (var i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], eio((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; }
  var SHAKES = [[60, 3, 300], [T.quake[0], 3, 500], [T.quake[1], 5, 400], [T.burst, 9, 700], [T.ribs[0][1], 3, 200], [T.ribs[1][1], 3, 200], [T.ribs[2][1], 4, 200], [T.lantern, 6, 450], [T.flare, 12, 650], [T.cannons[0], 6, 300], [T.cannons[1], 6, 300], [T.cannons[2], 9, 420], [T.card + 90, 10, 500], [T.stare, 7, 450]];
  function shake(t) { var x = 0, y = 0, f = Math.floor(t / 33.34); SHAKES.forEach(function (s, k) { var a = t - s[0]; if (a < 0 || a > s[2]) return; var m = s[1] * Math.pow(1 - a / s[2], 2); x += (hash(f, k * 3 + 1) - 0.5) * 2 * m; y += (hash(f, k * 3 + 2) - 0.5) * 2 * m; }); if (t > T.quake[0] - 300 && t < T.burst) { var q = clamp((t - (T.quake[0] - 300)) / 1100, 0, 1) * 2; x += (hash(f, 91) - 0.5) * 2 * q; y += (hash(f, 92) - 0.5) * q; } return [R(x), R(y)]; }

  /* rise (galleon offset in world y: positive = still under water) */
  function rise(t) { if (t < T.burst) return lerp(338, 290, eio(t / T.burst)); return lerp(290, 0, eo((t - T.burst) / (T.riseEnd - T.burst)) * 0.15 + eio((t - T.burst) / (T.riseEnd - T.burst)) * 0.85) + Math.sin(t / 700) * 2 * clamp((t - T.riseEnd) / 600, 0, 1); }
  function litLevel(t) { return clamp(Math.floor((t - T.lantern) / 70) + 1, 0, 4); }   // 0..4 in pixel steps after the lantern ignites
  function eyePow(t) { var p = 0.95 + 0.6 * Math.exp(-Math.abs(t - T.ignite) / 160); p += 0.08 * Math.sin(t / 160); if (t > T.flare) p += 1.2 * Math.exp(-(t - T.flare) / 500); if (t > T.stare) p += 0.9 * Math.exp(-(t - T.stare) / 400); return p; }

  /* ============================================================ SCENE */
  var STARS = []; (function () { for (var i = 0; i < 90; i++) STARS.push([hash(i, 1), hash(i, 2), hash(i, 3)]); })();
  var SPRAY = []; (function () { for (var i = 0; i < 260; i++) SPRAY.push({ x: (hash(i, 11) - 0.5) * 420, vx: (hash(i, 12) - 0.5) * 0.25, vy: 0.25 + hash(i, 13) * 0.55, t0: T.burst - 40 + hash(i, 14) * 900, s: hash(i, 15) < 0.3 ? 2 : 1 }); })();
  var CLOUDS = null, CLX0 = -420, CLY0 = -1150;
  function buildClouds() {
    var w = 840, h = 1040; CLOUDS = [0, 1].map(function (k) { var cv = mk(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
      var cols = k ? [[4, 7, 15], [10, 22, 30], [20, 52, 46], [36, 96, 74]] : [[4, 7, 15], [8, 13, 26], [12, 20, 36], [16, 28, 46]];
      for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) { var wy = y + CLY0, band = Math.exp(-Math.pow((wy + 560) / 300, 2)) * 0.9 + 0.25;
        var n = fbm(x / 140, y / 46, 90) * 0.75 + fbm(x / 40, y / 18, 91) * 0.25, v = n * band; if (v < 0.36) continue;
        var below = fbm(x / 140, (y + 8) / 46, 90) * 0.75 + fbm(x / 40, (y + 8) / 18, 91) * 0.25, edge = below * band < 0.36;   // the cloud's lit belly
        var ci = edge ? (v > 0.42 ? 3 : 2) : v > 0.5 ? 1 : 0; if (!edge && v < 0.4 && ((x + y) & 2)) continue; var col = cols[ci];
        for (var q = 0; q < 4; q++) { var i = ((y + (q >> 1)) * w + x + (q & 1)) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; } }
      g.putImageData(im, 0, 0); return cv; });
  }
  function drawSky(c, cam, lv, t) {
    var top = cam.t, bands = ['#010207', '#02040B', '#030610', '#050915', '#070C1C', '#0A1024', '#0B1026', '#0E1530'];
    var hz = -60 - top;   // horizon in view px
    for (var i = 0; i < 8; i++) { var y0 = R(hz - 900 + i * 112 + (i > 5 ? (i - 5) * 30 : 0)); c.fillStyle = bands[i]; c.fillRect(0, y0, W, 200); }
    c.fillStyle = bands[0]; c.fillRect(0, 0, W, R(hz - 900)); c.fillStyle = bands[7]; c.fillRect(0, R(hz - 70), W, 70);
    STARS.forEach(function (s, i) { var y = R(-1000 + s[1] * 920 - top), x = R(s[0] * W); if (y < 0 || y > hz - 40) return; var tw = (Math.floor(t / 220) + i) % 7; c.fillStyle = tw === 0 ? '#5A6A88' : s[2] > 0.85 ? '#AEB8D0' : '#3A4664'; c.fillRect(x, y, s[2] > 0.92 ? 2 : 1, 1); });
    // storm clouds (baked once from noise, two light states)
    var cl = CLOUDS[lv > 1 ? 1 : 0], dr = R(t * 0.006);
    c.drawImage(cl, R(-cam.l + CLX0 - dr), R(CLY0 - top));
    // low fog banks near the horizon; they take the green after the lantern
    var fogC = ['#0A1220', '#0C1826', '#0F1E2A', '#11262E', '#143034'][lv];
    for (var k = 0; k < 3; k++) { c.fillStyle = fogC; var fy = R(hz - 4 - k * 26), drift = t * 0.004 * (k + 1); for (var x = 0; x < W; x += 2) { var hh = R(3 + 12 * Math.max(0, fbm((x + drift + k * 300) / 50, k, 70) - 0.35)); if (((x >> 1) + k) & 1) c.fillRect(x, fy - hh, 2, hh); } }
    if (lv > 0) { var L = toView(cam, LANT[0], LANT[1] + rise(t)); halo(c, L[0], L[1], 120 + lv * 30, '#3CC888', 6, 0.018 * lv); }
  }
  function drawSea(c, cam, lv, t) {
    var hz = R(-60 - cam.t), cols = ['#081020', '#060C19', '#050A14', '#04070F', '#03050B'];
    var ys = [0, 10, 26, 54, 110]; for (var i = 0; i < 5; i++) { c.fillStyle = cols[i]; c.fillRect(0, hz + ys[i], W, H); }
    c.fillStyle = '#0E2234'; c.fillRect(0, hz, W, 1);
    for (var k = 0; k < 160; k++) { var gy = hz + 2 + R(Math.pow(hash(k, 31), 1.6) * (H - hz)), sp = 0.5 + (gy - hz) / 90, gx = ((hash(k, 32) * (W + 200) - t * 0.01 * sp) % (W + 200) + (W + 200)) % (W + 200) - 100; c.fillStyle = (gy - hz) < 40 ? '#10263A' : '#0C1C2C'; c.fillRect(R(gx), gy, 3 + R(hash(k, 33) * 8 + (gy - hz) / 30), 1); }
  }
  function toView(cam, x, y) { return [R(x - cam.l), R(y - cam.t)]; }
  function drawPart(c, cam, p, lv, dy, ox) { c.drawImage(p.lv[lv], R(p.x0 + (ox || 0) - cam.l), R(p.y0 + dy - cam.t)); }
  function lanternSprite(c, x, y, on, t, k) {
    x = R(x); y = R(y);
    c.fillStyle = '#020306'; c.fillRect(x - 4, y - 1, 9, 13); c.fillRect(x - 1, y - 4, 3, 4);
    c.fillStyle = '#20282C'; c.fillRect(x - 3, y, 7, 1); c.fillRect(x - 3, y + 10, 7, 1); c.fillRect(x - 3, y, 1, 11); c.fillRect(x + 3, y, 1, 11);
    if (on) { var fl = (Math.floor(t / 90) + k) % 3; c.fillStyle = '#56E090'; c.fillRect(x - 2, y + 1, 5, 9); c.fillStyle = '#7CFFB2'; c.fillRect(x - 1, y + 2 + (fl === 1 ? 1 : 0), 3, 7); c.fillStyle = '#E8FFF9'; c.fillRect(x, y + 4 + fl % 2, 1, 4); }
    else { c.fillStyle = '#0C1A14'; c.fillRect(x - 2, y + 1, 5, 9); }
  }
  /* our ship: small, side-on, in front; dark against the glow with a green rim on its top edges and warm windows */
  var OURS = null;
  function buildOurs() {
    var w = 170, h = 140, c = mk(w, h), g = c.getContext('2d'), ox = 78, oy = 112;
    function F(col, x, y, a, b) { g.fillStyle = col; g.fillRect(R(x + ox), R(y + oy), a, b); }
    var INK = '#010205', B = '#060910', B2 = '#0A0E18', RIMC = '#3CC888', RIMD = '#1E6A4A', SL = '#0E141C', SL2 = '#141C26';
    // hull: a sheer line, a raised stern, a dark side with one gold stripe
    function gun(x) { return x < -52 ? -18 : x > 50 ? -6 - (x - 50) * 0.55 : -6; }
    function kl(x) { return 16 - Math.max(0, Math.abs(x - 2) - 46) * 0.6; }
    for (var x = -66; x <= 70; x++) { var t0 = gun(x), b0 = kl(x); if (b0 <= t0) continue; F(INK, x, t0 - 1, 1, R(b0 - t0) + 2); F(B, x, t0, 1, R(b0 - t0)); F(B2, x, t0, 1, 3); F('#5A4418', x, t0 + 6, 1, 1); F(RIMC, x, t0 - 1, 1, 1); }
    for (x = -44; x < 46; x += 12) { F(INK, x, -1, 4, 3); }
    F(INK, -67, -30, 16, 13); F(B, -66, -29, 14, 11); F(RIMC, -66, -30, 14, 1);
    [[-63, -25], [-57, -25]].forEach(function (q) { F('#FFB03C', q[0], q[1], 3, 4); F('#FFE08A', q[0], q[1], 1, 2); });
    // masts with SET sails (dark canvas, edged by the galleon's green light)
    [[-26, -88, 20], [12, -100, 23], [42, -70, 15]].forEach(function (m) {
      F(INK, m[0] - 1, m[1], 3, -m[1]); F('#0C1016', m[0], m[1], 1, -m[1]);
      [[0.16, 0.42], [0.48, 0.78]].forEach(function (f, j) { var y0 = R(m[1] - m[1] * f[0]), y1 = R(m[1] - m[1] * f[1]), hl = R(m[2] * (1 - j * 0.12));
        for (var y = y0; y < y1; y++) { var bulge = R(Math.sin((y - y0) / (y1 - y0) * Math.PI) * 3), x0 = m[0] - hl + (j ? 0 : 2), x1 = m[0] + hl + bulge - (j ? 0 : 2);
          F(INK, x0 - 1, y, x1 - x0 + 2, 1); F(y - y0 < 2 ? SL2 : SL, x0, y, x1 - x0, 1); F(RIMD, x1 - 2, y, 2, 1); F(RIMC, x1 - 1, y, 1, 1); }
        F(INK, m[0] - hl - 2, y0 - 2, hl * 2 + 6, 3); F(RIMC, m[0] - hl - 1, y0 - 2, hl * 2 + 4, 1); });
      F(INK, m[0] - 3, m[1] + 4, 7, 3); });
    // rigging
    g.fillStyle = '#0A1A14'; for (var i = 0; i < 26; i++) { g.fillRect(R(ox + 12 + i * 2.3), R(oy - 100 + i * 3.6), 1, 1); g.fillRect(R(ox - 26 - i * 1.4), R(oy - 88 + i * 3.2), 1, 1); }
    // the flag
    for (var y = 0; y < 8; y++) F('#020204', 13, -112 + y, 14 - (y > 5 ? (y - 5) * 3 : 0), 1); F(INK, 12, -113, 1, 14); F('#D8D0C0', 18, -110, 3, 3); F('#020204', 19, -109, 1, 1);
    // bowsprit
    for (x = 0; x < 26; x++) F(INK, 66 + x, -12 - R(x * 0.5), 2, 2);
    // the captain on deck: sword raised at the galleon, orange hair, the blade catching the green
    F(INK, 4, -24, 7, 18); F('#0C1018', 5, -23, 5, 16); F('#E07A34', 5, -28, 6, 4); F('#FFB070', 6, -28, 2, 1); F(RIMC, 9, -22, 1, 12);
    F(INK, 10, -38, 3, 14); F('#E8FFF9', 11, -38, 1, 12); F('#7CFFB2', 11, -40, 1, 2);
    // the deck lantern: the only warm light in the shot
    F(INK, -10, -17, 5, 7); F('#FFB03C', -9, -16, 3, 5); F('#FFF4C0', -8, -15, 1, 2);
    OURS = { cv: c, ox: ox, oy: oy, w: w, h: h, lamp: [-8, -14], win: [-60, -23] };
  }
  function drawOurs(c, cam, t, wx, wy) {
    var ang = Math.sin(t / 520) * 0.035 + shake(t)[0] * 0.006 + (t > T.quake[0] && t < T.riseEnd ? Math.sin(t / 90) * 0.02 * clamp((t - T.quake[0]) / 600, 0, 1) * clamp((T.riseEnd - t) / 800, 0, 1) : 0);
    var bob = R(Math.sin(t / 600) * 2 + (t > T.burst ? Math.sin((t - T.burst) / 160) * 5 * Math.exp(-(t - T.burst) / 900) : 0));
    var p = toView(cam, wx, wy + bob), src = OURS.cv, g = OURS.cv.width;
    for (var x = 0; x < g; x++) { var dy = R((x - OURS.ox) * Math.tan(ang)); c.drawImage(src, x, 0, 1, OURS.h, p[0] - OURS.ox + x, p[1] - OURS.oy + dy, 1, OURS.h); }   // tilt by shifting columns (stays pixel-crisp)
    halo(c, p[0] + OURS.lamp[0], p[1] + OURS.lamp[1] + R(OURS.lamp[0] * Math.tan(ang)), 16, '#FFB03C', 3, 0.06);
    // its reflection: a few warm dashes
    c.fillStyle = '#3A2410'; for (var k = 0; k < 5; k++) { if ((Math.floor(t / 140) + k) % 3 === 0) continue; c.fillRect(p[0] - 8 + R(Math.sin(t / 200 + k) * 3), p[1] + 18 + k * 3, 6 - k, 1); }
  }
  function drawStreams(c, cam, t, ry, f) {
    if (f <= 0) return;
    var wl = R(0 - cam.t), cols = ['#E8FFF9', '#9AD8E0', '#4A8A9A', '#24505E'];
    G.streams.forEach(function (s, i) {
      if (hash(i, 77) > f * 1.15) return; var p = toView(cam, s[0], s[1] + ry); if (p[1] >= wl) return;
      var L = R((30 + hash(i, 78) * 120) * (0.4 + 0.6 * f)), wdt = s[2] > 0.66 ? 2 : 1, ph = s[2] * 40, end = Math.min(wl, p[1] + L);
      for (var y = p[1]; y < end; y++) { var d = (y - p[1]) / L, q = ((y - t * 0.45 - ph) % 13 + 13) % 13; if (q > 9 - d * 6) continue; c.fillStyle = cols[d < 0.08 ? 0 : d < 0.4 ? 1 : d < 0.75 ? 2 : 3]; c.fillRect(p[0] + R(Math.sin(y * 0.13 + i) * 0.7), y, wdt, 1); }
      // the drops that break off the end
      for (var k = 0; k < 3; k++) { var dy = ((t * 0.5 + k * 37 + i * 11) % 90); var yy = end + R(dy); if (yy < wl) { c.fillStyle = '#4A8A9A'; c.fillRect(p[0], yy, 1, 2); } }
    });
  }
  function drawFoam(c, cam, t, ry) {
    var wl = R(0 - cam.t), f = Math.floor(t / 66), W0 = hw(0) + 14;
    var churn = t < T.burst ? 0.5 : clamp(1.3 - (t - T.burst) / 4000, 0.35, 1.3);
    for (var i = 0; i < 220 * churn; i++) { var x = (hash(i, f) - 0.5) * 2 * (W0 + 40), y = -R(hash(i, f + 1) * 6 * churn) + R(hash(i, f + 3) * 4); var p = toView(cam, x, y); c.fillStyle = hash(i, f + 2) > 0.6 ? '#E8FFF9' : hash(i, f + 2) > 0.3 ? '#9AD8E0' : '#3E6E7E'; c.fillRect(p[0], p[1], hash(i, 5) > 0.7 ? 3 : 2, 1); }
    c.fillStyle = '#9AD8E0'; for (var x2 = -W0; x2 < W0; x2 += 2) { var p2 = toView(cam, x2, -1 + R(Math.sin(x2 * 0.2 + t / 120) * 1.4)); if (hash(x2, f) > 0.25) c.fillRect(p2[0], p2[1], 2, 1); }
  }
  function drawDome(c, cam, t) {   // before the hull bursts: the sea bulges around the skull
    var u = t < T.burst ? 1 : 1 - clamp((t - T.burst) / 420, 0, 1); if (u <= 0) return;
    var g = t < T.burst ? eo(t / T.burst) : 1, q0 = t > T.quake[0] && t < T.quake[0] + 300 ? 1 - (t - T.quake[0]) / 300 : 0, hgt = (64 + 30 * g + 14 * q0) * (t < T.burst ? 1 : u * u), wdt = 250 + 50 * g, f = Math.floor(t / 66);
    for (var x = -wdt; x <= wdt; x++) { var a = x / wdt, hh = hgt * Math.pow(Math.max(0, 1 - a * a), 0.9) * (1 + 0.06 * Math.sin(x * 0.09 + t / 200)); if (hh < 1) continue; var p = toView(cam, x, 0), top = R(p[1] - hh);
      c.fillStyle = '#050B16'; c.fillRect(p[0], top, 1, R(hh) + 1);
      c.fillStyle = '#0A1828'; c.fillRect(p[0], top, 1, R(hh * 0.25));
      c.fillStyle = '#1A3C50'; c.fillRect(p[0], top, 1, 1);
      var run = ((x * 7 + Math.floor(t / 40)) % 17); if ((x & 3) === 0 && hash(x, 3) > 0.4) { c.fillStyle = '#2A5A6A'; c.fillRect(p[0], top + 2 + R(run / 17 * hh * 0.7), 1, 3); }   // foam running down the bulge
      if (hash(x, f) > 0.5) { c.fillStyle = hash(x, f + 1) > 0.5 ? '#E8FFF9' : '#7AB8C8'; c.fillRect(p[0], top - R(hash(x, f + 2) * 3), 1, 1); } }
    var e = toView(cam, 0, -40); halo(c, e[0], e[1], 120, '#24A066', 4, 0.025 + 0.02 * g);
  }
  function drawSpray(c, cam, t) {
    SPRAY.forEach(function (s) { var a = t - s.t0; if (a < 0 || a > 1600) return; var y = -(s.vy * a - 0.0009 * a * a / 2 * 1.0) * 1, x = s.x + s.vx * a; if (y > 4) return; var p = toView(cam, x, y); c.fillStyle = a < 300 ? '#E8FFF9' : a < 800 ? '#9AD8E0' : '#3E6E7E'; c.fillRect(p[0], p[1], s.s, s.s); });
  }
  function eyes(c, cam, t, ry) {
    var pw = eyePow(t);
    EYES.forEach(function (e, k) { var p = toView(cam, e[0], e[1] + ry);
      halo(c, p[0], p[1], 26 + 12 * pw, '#2AA060', 5, 0.05 * pw);
      halo(c, p[0], p[1], 12 + 4 * pw, '#7CFFB2', 3, 0.1 * pw);
      c.fillStyle = '#FFFFFF'; disc(c, p[0], p[1] + 1, 2 + R(pw * 1.6));
      c.fillStyle = '#C8FFE0'; c.fillRect(p[0] - R(6 + pw * 8), p[1] + 1, R(12 + pw * 16) + 1, 1);   // a thin horizontal glint
    });
    if (t > T.stare && t < T.stare + 700) {   // the last beat: it looks at YOU
      var b2 = (t - T.stare) / 700, m2 = toView(cam, 0, EYES[0][1] + ry); c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = hexA('#7CFFB2', 0.7 * (1 - b2)); ringD(c, m2[0], m2[1], 14 + eo(b2) * 300, 2 + R((1 - b2) * 4)); c.fillStyle = hexA('#FFFFFF', 0.8 * (1 - b2)); c.fillRect(0, m2[1], W, 1); c.restore();
    }
    if (t > T.flare && t < T.flare + 900) {   // THE FLARE: anamorphic streak across the screen and a shock ring
      var a = (t - T.flare) / 900, mid = toView(cam, 0, EYES[0][1] + ry);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = hexA('#7CFFB2', 0.9 * (1 - a)); c.fillRect(0, mid[1] - 1, W, 3); c.fillStyle = hexA('#FFFFFF', 0.9 * (1 - a)); c.fillRect(0, mid[1], W, 1);
      c.fillStyle = hexA('#7CFFB2', 0.55 * (1 - a)); ringD(c, mid[0], mid[1], 20 + eo(a) * 380, 3 + R((1 - a) * 5));
      c.restore();
    }
  }
  function drawReflect(c, cam, t, ry) {   // the eyes in the water: two shivering columns of green
    var wl = R(0 - cam.t) + 1, pw = Math.min(1.4, eyePow(t));
    EYES.forEach(function (e, k) { var x = R(e[0] - cam.l); for (var j = 0; j < 26; j++) { var y = wl + 2 + j * 4 + (j > 6 ? (j - 6) * 2 : 0); if (y >= H) break; if ((Math.floor(t / 110) + j + k) % 4 === 0) continue; var wd = R((8 + j * 0.6) * pw * (0.6 + 0.4 * hash(j, Math.floor(t / 110)))); c.fillStyle = j < 4 ? '#56E090' : j < 12 ? '#24A066' : '#145A38'; c.fillRect(x - (wd >> 1) + R(Math.sin(t / 150 + j) * 2), y, wd, 1); } });
  }
  function lanterns(c, cam, t, ry, lv) {
    // rib lanterns (lit as each pair lands)
    RIBS.forEach(function (r, k) { var on = t > T.ribs[k][1] + 40; [1, -1].forEach(function (sd) { var ang = ribAngle(t, k) * sd, b = [sd * r.b[0], r.b[1]], tp = [sd * (r.tip[0] + 2), r.tip[1] + 10], dx = tp[0] - b[0], dy = tp[1] - b[1], ca = Math.cos(ang), sa = Math.sin(ang), x = b[0] + dx * ca - dy * sa, y = b[1] + dx * sa + dy * ca;
      var p = toView(cam, x, y + ry); lanternSprite(c, p[0], p[1], on, t, k + sd);
      if (on) { var a = t - (T.ribs[k][1] + 40); halo(c, p[0], p[1] + 5, 22 + (a < 160 ? 26 * (1 - a / 160) : 0), '#3CC888', 4, 0.05); if (a < 100) { c.fillStyle = '#FFFFFF'; disc(c, p[0], p[1] + 5, 9 * (1 - a / 100)); } } }); });
    // THE STORY LIGHT: the crow's nest lantern
    var mp = toView(cam, LANT[0], LANT[1] + ry + mastDY(t)); var lon = t > T.lantern;
    lanternSprite(c, mp[0], mp[1] - 6, lon, t, 9);
    if (lon) { var a2 = t - T.lantern; halo(c, mp[0], mp[1], 50 + lv * 6, '#56E090', 5, 0.05); halo(c, mp[0], mp[1], 18, '#C8FFE0', 3, 0.1);
      if (a2 < 600) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA('#7CFFB2', 0.8 * (1 - a2 / 600)); ringD(c, mp[0], mp[1], 10 + eo(a2 / 600) * 260, 3); c.restore(); }
      if (a2 < 90) { c.fillStyle = '#FFFFFF'; disc(c, mp[0], mp[1], 22 * (1 - a2 / 90)); } }
  }
  function ribAngle(t, k) { var u = (t - T.ribs[k][0]) / (T.ribs[k][1] - T.ribs[k][0]); return (1 - back(u, 1.4)) * (1.35 + k * 0.12); }   // radians; folded down and outward, unfolding up past upright and settling
  function mastDY(t) { return lerp(380, 0, eo((t - T.mast[0]) / (T.mast[1] - T.mast[0]))); }
  function drawRib(c, cam, p, ang, ry, lv, pivot) {
    if (Math.abs(ang) < 1e-4) { drawPart(c, cam, p, lv, ry); return; }
    var pv = toView(cam, pivot[0], pivot[1] + ry); c.save(); c.translate(pv[0], pv[1]); c.rotate(ang); c.drawImage(p.lv[lv], R(p.x0 - pivot[0]), R(p.y0 - pivot[1])); c.restore();
  }
  /* ghost crew: silhouettes rising at the rail, lanterns raised one by one */
  var CREW = [-178, -150, -122, -96, 96, 122, 150, 178];
  function crew(c, cam, t, ry) {
    if (t < T.crew - 50) return;
    CREW.forEach(function (x, i) { var t0 = T.crew + [3, 5, 1, 7, 2, 6, 0, 4][i] * 110, u = eo((t - t0) / 380); if (u <= 0) return;
      var y = railY(x) - 20 + R((1 - u) * 40), p = toView(cam, x, y + ry), sd = x < 0 ? 1 : -1, arm = clamp((t - t0 - 250) / 200, 0, 1), X = p[0], Y = p[1];
      c.fillStyle = '#010205'; c.fillRect(X - 8, Y - 22, 17, 30); c.fillRect(X - 5, Y - 32, 11, 11); c.fillRect(X - 11, Y - 36, 23, 4); c.fillRect(X - 5, Y - 42, 11, 7);   // coat, head, tricorn
      c.fillStyle = '#1E6A4A'; c.fillRect(X - 11, Y - 37, 23, 1); c.fillRect(X - 5, Y - 43, 11, 1); c.fillRect(X + (sd > 0 ? -8 : 8), Y - 21, 1, 26); c.fillRect(X - 7, Y - 22, 15, 1);
      c.fillStyle = '#7CFFB2'; c.fillRect(X - 3, Y - 28, 2, 2); c.fillRect(X + 2, Y - 28, 2, 2);   // their eyes
      var hx = X + sd * 12, hy = Y - 12 - R(arm * 30); c.fillStyle = '#010205'; c.fillRect(Math.min(X + sd * 6, hx) - 1, Math.min(Y - 18, hy), 4, Math.abs(Y - 18 - hy) + 4);
      var lit = t > t0 + 420; c.fillStyle = '#010205'; c.fillRect(hx - 3, hy - 11, 8, 11); c.fillStyle = lit ? '#7CFFB2' : '#0C1A14'; c.fillRect(hx - 2, hy - 10, 6, 8);
      if (lit) { c.fillStyle = '#E8FFF9'; c.fillRect(hx, hy - 8, 2, 4); halo(c, hx + 1, hy - 6, 18 + (t - t0 - 420 < 120 ? 16 : 0), '#3CC888', 3, 0.08); }
    });
  }
  function jet(c, x, y, sd, len, w0, w1, col) { for (var i = 0; i < len; i++) { var u = i / len, w = R(lerp(w0, w1, u) * (0.75 + 0.25 * Math.sin(i * 0.7))); c.fillStyle = col; c.fillRect(R(x + sd * i), R(y + u * 10 - w / 2), 1, w); } }
  function cannons(c, cam, t, ry) {
    var sets = [[0, 2, 4], [1, 3, 5], [6, 7, 8, 9, 0, 1]];
    T.cannons.forEach(function (t0, k) { var a = t - t0; if (a < 0 || a > 1100) return;
      sets[k].forEach(function (pi, j) { var q = PORTS[pi], aa = a - j * 40; if (aa < 0) return; var p = toView(cam, q[0], q[1] + ry), u = aa / 1100, sd = q[0] < 0 ? -1 : 1;
        if (aa < 300) { var v = aa / 300, L = R(30 + eo(v) * (150 + Math.abs(q[0]) * 0.6));
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - v * 0.8;
          jet(c, p[0], p[1], sd, L, 14, 70, 'rgba(42,160,96,0.55)'); jet(c, p[0], p[1], sd, R(L * 0.85), 8, 36, 'rgba(124,255,178,0.7)'); jet(c, p[0], p[1], sd, R(L * 0.6), 4, 12, 'rgba(232,255,249,0.9)');
          c.restore();
          c.fillStyle = '#FFFFFF'; disc(c, p[0], p[1], 11 * (1 - v) + 3); c.fillStyle = '#7CFFB2'; ringD(c, p[0], p[1], 10 + v * 30, 2);
          // rays
          c.fillStyle = '#C8FFE0'; for (var r = 0; r < 8; r++) { var an = r / 8 * Math.PI * 2 + j, rl = 18 + v * 40; for (var d = 8 + v * 20; d < rl; d += 1) c.fillRect(R(p[0] + Math.cos(an) * d), R(p[1] + Math.sin(an) * d), 1, 1); } }
        // the shot: a ghost-fire ball coming at the camera
        var bx = p[0] + sd * eo(u) * (90 + Math.abs(q[0])), by = p[1] - eo(u) * 30 + ei(u) * 120, br = 5 + ei(u) * 110;
        if (u < 0.85) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(42,160,96,' + (0.4 * (1 - u)) + ')'; disc(c, bx, by, br * 1.5); c.fillStyle = 'rgba(124,255,178,' + (0.75 * (1 - u)) + ')'; disc(c, bx, by, br); c.fillStyle = 'rgba(232,255,249,' + (0.85 * (1 - u)) + ')'; disc(c, bx, by, br * 0.45); c.restore(); }
        // green smoke, rolling outward
        for (var m = 0; m < 7; m++) { var sa = aa - 60 - m * 25; if (sa < 0) continue; var su = sa / 900; if (su > 1) continue; c.fillStyle = su < 0.3 ? '#2AA060' : su < 0.6 ? '#1E5A44' : '#123828'; disc(c, p[0] + sd * (10 + su * 60 + m * 6), p[1] - su * 36 - m * 3 + Math.sin(m) * 4, 5 + su * 12); }
      });
    });
  }
  /* ============================================================ the name card */
  var CARD = null;
  function buildCard() {
    if (V) CARD = { a: textImg('THE DAMNED', 58, '#E0D8C8', '#020306', 3, '#9E967D'), b: textImg('GALLEON', 118, '#7CFFB2', '#020306', 4, '#2AA060'), s: textImg('IT NEVER STOPPED SAILING', 34, '#E0D8C8', '#020306', 2, '#9E967D') };
    else CARD = { a: textImg('THE DAMNED GALLEON', 72, '#7CFFB2', '#020306', 3, '#2AA060'), s: textImg('IT NEVER STOPPED SAILING', 28, '#E0D8C8', '#020306', 2, '#9E967D') };
  }
  function card(c, t) {
    var a = t - T.card; if (a < 0) return;
    var u = clamp(a / 90, 0, 1), k = lerp(2.4, 1, ei(u)), y0 = V ? 690 : 262;
    function put(img, cy, kk, al) { var w = R(img.width * kk), h = R(img.height * kk); c.save(); c.globalAlpha = al; c.drawImage(img, R(W / 2 - w / 2), R(cy - h / 2), w, h); c.restore(); }
    // a dark band behind the words so they read on anything
    var bh = V ? 210 : 92; c.fillStyle = 'rgba(1,2,6,0.62)'; c.fillRect(0, R(y0 - bh / 2 + (V ? 16 : 10)), W, bh);
    c.fillStyle = '#2AA060'; c.fillRect(0, R(y0 - bh / 2 + (V ? 16 : 10)), W, 1); c.fillRect(0, R(y0 + bh / 2 + (V ? 15 : 9)), W, 1);
    if (V) { put(CARD.a, y0 - 58, k, u); put(CARD.b, y0 + 18, k, u); var s2 = clamp((a - 180) / 200, 0, 1); if (s2 > 0) typeOn(c, CARD.s, y0 + 92, s2); }
    else { put(CARD.a, y0 - 12, k, u); var s3 = clamp((a - 180) / 200, 0, 1); if (s3 > 0) typeOn(c, CARD.s, y0 + 36, s3); }
  }
  function typeOn(c, img, cy, u) { var w = R(img.width * u); c.drawImage(img, 0, 0, w, img.height, R(W / 2 - img.width / 2), R(cy - img.height / 2), w, img.height); }

  /* ============================================================ FRAME */
  function frame(t) {
    var tw = worldT(t), sh = shake(t), keys = V ? CAMV : CAMH, cam = { l: -W / 2 + sh[0], t: R(camAt(keys, tw)) + sh[1] }, ry = R(rise(tw)), lv = litLevel(tw), c = A.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    c.fillStyle = '#010207'; c.fillRect(0, 0, W, H);
    drawSky(c, cam, lv, tw); drawSea(c, cam, lv, tw);
    // the galleon, clipped at its waterline
    var wl = R(0 - cam.t);
    c.save(); c.beginPath(); c.rect(0, 0, W, wl + 1); c.clip();
    var md = mastDY(tw); if (md < 379) drawPart(c, cam, G.mast, lv, ry + md);
    var cd = lerp(230, 0, eo((tw - 1900) / 900)); if (cd < 229) drawPart(c, cam, G.castle, lv, ry + cd);
    for (var k = 2; k >= 0; k--) { if (tw < T.ribs[k][0] - 10) continue; var r = RIBS[k], an = ribAngle(tw, k); drawRib(c, cam, G.ribs[k], an, ry, lv, r.b); drawRib(c, cam, G.ribsL[k], -an, ry, lv, [-r.b[0], r.b[1]]); }
    crew(c, cam, tw, ry);
    drawPart(c, cam, G.hull, lv, ry);
    c.restore();
    lanterns(c, cam, tw, ry, lv);
    drawDome(c, cam, tw);
    drawReflect(c, cam, tw, ry);
    var sf = tw < T.burst ? 0.25 : clamp(1 - (tw - T.riseEnd) / 2200, 0.08, 1); drawStreams(c, cam, tw, ry, sf);
    drawFoam(c, cam, tw, ry); drawSpray(c, cam, tw);
    eyes(c, cam, tw, ry);
    cannons(c, cam, tw, ry);
    drawOurs(c, cam, tw, V ? -170 : -236, V ? 92 : 28);
    // a vignette in hard steps (keeps the eye on the centre)
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, 0, 10, H); c.fillRect(W - 10, 0, 10, H); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(10, 0, 8, H); c.fillRect(W - 18, 0, 8, H);
    card(c, t);
    // flash frames
    var fl = [[T.flare, 70, '#FFFFFF'], [T.flare + 70, 35, '#7CFFB2'], [T.lantern, 35, '#C8FFE0'], [T.burst, 33, '#9AD8E0'], [T.card + 90, 34, '#FFFFFF'], [T.cannons[2], 34, '#7CFFB2'], [T.stare, 34, '#7CFFB2']];
    fl.forEach(function (f) { if (t >= f[0] && t < f[0] + f[1]) { c.globalAlpha = f[2] === '#FFFFFF' ? 0.92 : 0.55; c.fillStyle = f[2]; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } });
    // up-scale to the output (integer, nearest neighbour)
    OG.imageSmoothingEnabled = false; OG.drawImage(A, 0, 0, W * 2, H * 2);
  }

  window.GAL = {
    ready: false, T: T, LEN: T.len,
    setup: function (o) {
      V = !!o.vertical; W = V ? 540 : 640; H = V ? 960 : 360; OUT = o.canvas; OUT.width = W * 2; OUT.height = H * 2; OG = OUT.getContext('2d'); A = mk(W, H);
      return document.fonts.load("40px 'Jersey 25'").then(function () { build(); buildOurs(); buildCard(); buildClouds(); window.GAL.ready = true; window.GAL.bakeMs = G.ms; return { w: OUT.width, h: OUT.height }; });
    },
    draw: function (t) { frame(clamp(t, 0, T.len)); }
  };
})();
