/* THE KRAKEN'S GIFT (brief 096, 2026-12-15). The rarest chest arrives as a GIFT: the sea goes still, a kraken rises, holds up
   a modelled one-of-a-kind chest, sets it before the captain, bows and sinks; the chest is the brightest, coolest object on screen.
   A 640 x 360 art canvas shown at 2x on a 1280 x 720 stage (the chest lab's deck layers, the captain from PEOPLE).
   Every frame is a pure function of (variant, ms).
     cradle    the beats of brainstorm 59 section 3: stillness, bubbles + shadow, the ship lifts, tentacles cradle the ship,
               the head rises, the eye opens and softens, one tentacle holds the chest HIGH, sets it down, the kraken bows and sinks
     offering  the head never shows: tentacles rise in a ring and pass the chest arm to arm toward the captain, the last one sets it down
   THE CHEST (sculpt kit bake, one per size and state): black pearl-shell (a scallop lid), the BANDS ARE TENTACLES with glowing teal
   suckers whose tips curl into its feet, the LOCK IS A BEAK, a coral crown, one huge warm pearl on the front (its ONE focal glow).
   window.KRAKENGIFT = { variants, DUR, play(ctx, opts, done), drawChest(ctx, x, y, scale, t, state), frame(ctx, v, ms), ready(fn),
                         measure(v, ms), errors(), bakeMs() }
     play: ctx = 2D context of a 1280 x 720 canvas; opts = { variant: 'cradle'|'offering' }; done() once after DUR ms; returns { stop() }.
     drawChest: x, y = bottom-centre in ctx px; scale 1 = fight size (92 px wide: 46 art px at 2x), 2 = on the deck (184 px), 2.83 = reveal (260 px);
                t = ms (pearl pulse); state = 'closed' | 'open'.
   Needs (loaded before): shared/state.js, shared/people.js, ../art/seaking/sculpt.js, ../art/seaking/kit.js.
   HOST CONTRACT (brief 099, added; every old call works as before): opts.host = { backdrop(ctx, ms), chest(ctx, x, y, scale, t, state),
     chestPos: { x, y, scale }, captain(ctx, ms, pose) optional, mask optional (a canvas: its opaque pixels are the host's foreground, drawn over the kraken;
     default = the chest lab's deck-us + deck-deck layers) }. All host calls get a 1280 x 720 ctx with an identity transform.
     Hosted: the host's backdrop replaces sky/sea/ship (the teal night is a tint over it, lifted again by the end), no camera push, the kraken's chest is set
     down with its bottom-centre AT chestPos and as wide as the host's chest; the title fades out by the end; done({ chest: 'kraken', pos: { x, y, scale } })
     where pos.scale is in drawChest units (so drawChest(ctx, pos.x, pos.y, pos.scale, t, 'closed') draws exactly the last frame's chest).
     captain poses: 'idle' | 'stagger' | 'lookup' | 'shield' | 'cheer'.  frame(ctx, v, ms, host) and measure(v, ms, host) take the host as an optional 4th/3rd arg. */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round, DUR = 7400, T_TITLE = 6000;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }

  var CAPX = 196, FEET = 252, CX = 322, CBY = 268, SEA = 198, KX = 470;   // captain, chest landing spot (bottom-centre), sea line behind the rail, kraken
  var CW = 92;                                                            // the chest on the deck: 92 art px wide (the lab's regular chest is 70: x1.31)
  var base = (document.currentScript && document.currentScript.src || '').replace(/kraken\.js.*$/, '');
  var art = document.createElement('canvas'); art.width = AW * 2; art.height = AH * 2; var X = art.getContext('2d'); X.imageSmoothingEnabled = false;   // the work canvas is 1280 x 720; X draws in art px under a 2x transform
  var FG = document.createElement('canvas'); FG.width = AW * 2; FG.height = AH * 2; var FX = FG.getContext('2d'); FX.imageSmoothingEnabled = false;   // hosted: the host's foreground (deck) snapshot
  var shipC = document.createElement('canvas'); shipC.width = AW; shipC.height = AH; var SX = shipC.getContext('2d'); SX.imageSmoothingEnabled = false;
  var IMG = {}, me = null, KR = null, ok = false, waiters = [], ERR = [], BAKE_MS = 0;
  var H = null, HW = 0, CWL = CW, HELDW = 138, HELDB = 69;   // the held chest is the 69 art px bake drawn at exactly 2x (4 screen px per px)   // H = the current host (or null); HW = the host chest's width in host px; CWL = landing width (art px); HELDW = held-up width (1.5x)
  var DEF = { CAPX: CAPX, FEET: FEET, CX: CX, CBY: CBY };
  /* the host's chest width: draw it once off screen and measure its opaque box (halos and shadows are translucent) */
  var HWC = {};
  function hostChestW(h) { var key = h.chestPos.scale + '|' + h.chestPos.x; if (HWC.h === h && HWC.key === key) return HWC.w;
    var c = document.createElement('canvas'); c.width = 1280; c.height = 720; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; var w = 0;
    try { h.chest(g, 640, 600, h.chestPos.scale, 0, 'closed'); var d = g.getImageData(0, 0, 1280, 720).data, x0 = 1e9, x1 = -1;
      for (var y = 0; y < 720; y++) for (var x = 0; x < 1280; x++) if (d[(y * 1280 + x) * 4 + 3] >= 250) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
      w = x1 >= x0 ? x1 - x0 + 1 : 0; } catch (e) { ERR.push('host.chest: ' + e.message); }
    HWC = { h: h, key: key, w: w || 184 }; return HWC.w; }
  function setHost(h) {
    H = h && h.backdrop && h.chestPos ? h : null;
    if (!H) { CAPX = DEF.CAPX; FEET = DEF.FEET; CX = DEF.CX; CBY = DEF.CBY; CWL = CW; return; }
    CX = H.chestPos.x / 2; CBY = H.chestPos.y / 2; CAPX = CX - 126; FEET = CBY - 16;
    HW = H.chest ? hostChestW(H) : 184; CWL = clamp(R(HW / 2), 40, 140);
  }
  function hostCall(fn) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; try { fn(X); } catch (e) { if (ERR.length < 50) ERR.push('host: ' + e.message); } X.restore(); X.imageSmoothingEnabled = false; }
  /* the foreground mask (the deck and our own rig): the host's own mask, else the lab deck's layers */
  var MASK = null;
  function maskCanvas() { if (H && H.mask) return H.mask; if (MASK) return MASK; MASK = document.createElement('canvas'); MASK.width = AW; MASK.height = AH; var g = MASK.getContext('2d'); g.drawImage(IMG.us, 0, 0); g.drawImage(IMG.deck, 0, 0); return MASK; }
  function snapFG() { FX.setTransform(1, 0, 0, 1, 0, 0); FX.globalCompositeOperation = 'source-over'; FX.clearRect(0, 0, FG.width, FG.height); FX.drawImage(maskCanvas(), 0, 0, FG.width, FG.height);
    FX.globalCompositeOperation = 'source-in'; FX.drawImage(art, 0, 0); FX.globalCompositeOperation = 'source-over'; }
  function pasteFG() { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(FG, 0, 0); X.restore(); }
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ------------------------------------------------ drawing helpers (copied from calamity.js, read only there) */
  function rect(x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function ellRows(cx, cy, rx, ry, fill, G) { G = G || X; G.fillStyle = fill; for (var dy = -R(ry); dy <= R(ry); dy++) { var w = rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))); if (w >= 0.5) G.fillRect(R(cx - w), R(cy + dy), R(2 * w), 1); } }
  function disc(cx, cy, r, fill) { ellRows(cx, cy, r, r, fill); }
  function overlay(op, col, a, x, y, w, h) { if (a <= 0) return; X.globalCompositeOperation = op; X.fillStyle = rgba(col, a); X.fillRect(x || 0, y || 0, w || AW, h || AH); X.globalCompositeOperation = 'source-over'; }
  function bez(a, b, c, u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]; }
  function resample(pts, N) {
    var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var out = [], k = 1, tot = L[L.length - 1] || 1; for (i = 0; i < N; i++) { var s = tot * i / (N - 1); while (k < L.length - 1 && L[k] < s) k++; var a = (s - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]); out.push([lerp(pts[k - 1][0], pts[k][0], a), lerp(pts[k - 1][1], pts[k][1], a)]); }
    return out;
  }
  function mixPts(a, b, u) { return a.map(function (p, i) { return [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]; }); }

  /* ================================================ THE KRAKEN'S CHEST (sculpt bake) */
  var CM = {   // materials
    SHELL: 0, SKIN: 1, SUCK: 2, BEAK: 3, PEARL: 4, CORAL: 5, NACRE: 6, GLOW: 7, BARN: 8, BEAKD: 9 };
  function chestMats() {
    function scallop(c) { var k = c.k, dx = c.x / k, dy = c.y / k + 36, a = Math.atan2(dx, -dy), rib = Math.cos(a * 15), rr = Math.hypot(dx, dy) / 6; return (rib > 0.55 ? 0.13 : rib < -0.7 ? -0.16 : 0) + ((rr % 1) < 0.14 ? -0.08 : 0); }
    return [
      /* SHELL: black pearl: violet-black darks, peacock-teal mids, pink-silver lights (the hue sweep along the ramp is the sheen) */
      /* (099: darker, true black pearl: near-black body, the lit side sweeps aubergine -> peacock green -> rose-silver) */
      /* (099 style pass: the game's look = flat blocks, 3 tones per material + one highlight, dark 1-art-px outline, no noise) */
      { ramp: ['#0C0818', '#1E1434', '#3A2A5C'], ink: '#020106', spec: 0.1, hi: '#E8B8E0', tex: null },
      /* SKIN: the kraken's own plum */
      { ramp: ['#4A1640', '#7E2A52', '#B04A60'], ink: '#14040E', spec: 0.25, hi: '#F0A090' },
      /* SUCK: glowing teal suckers (emissive) */
      { ramp: ['#18A896', '#5CF0D4', '#C8FFF2'], ink: '#021A18', noInk: true, emis: function (c) { return c.nz > 0.85 ? 2 : c.nz > 0.45 ? 1 : 0; } },
      /* BEAK: ONE hooked beak, dark glossy (black lacquer with a violet sheen and a hard white highlight) */
      { ramp: ['#08040E', '#1A1028', '#3A2C50'], ink: '#000000', spec: 0.9, hi: '#F4EEFF' },
      /* PEARL: pearl shading, not a flat disc: a cool-to-warm body, a soft pink (lower right) / teal (upper left) iridescent rim, one sharp highlight.
         Emissive (always this bright: the pearl is the one focal glow), indices into ramp, or 100+ into emisRamp for the rim. */
      { ramp: ['#8E98B4', '#D2CAD2', '#FFF2EC', '#FFFFFF'], emisRamp: ['#F08CB8', '#5CD4CC'], ink: '#2A2430', noInk: true,
        emis: function (c) { var d = -0.5 * c.nx - 0.58 * c.ny + 0.64 * c.nz, rim = 1 - c.nz;
          if (d > 0.97) return 3;                                                    // the sharp highlight (a few px)
          if (rim > 0.5) return 100 + (c.nx + c.ny > 0.15 ? 0 : 1);                  // iridescent rim: pink lower right, teal upper left
          return d > 0.84 ? 2 : d > 0.52 ? 1 : 0; } },
      /* CORAL: hot coral */
      { ramp: ['#962030', '#D84A40', '#FF8A60'], ink: '#14020A', spec: 0.2, hi: '#FFE0C8' },
      /* NACRE rosette */
      { ramp: ['#2E3450', '#5A7486', '#A8C0C8'], ink: '#030208', spec: 0.3, hi: '#E8F8FF' },
      /* GLOW: the inside, open */
      { ramp: ['#FFD878', '#FFF0B8', '#FFFFFF'], ink: '#FFD878', noInk: true, noOutline: true, emis: function (c) { return c.nz > 0.8 ? 2 : c.nz > 0.45 ? 1 : 0; } },
      /* BARN: pale barnacles */
      { ramp: ['#34303E', '#6E6A76', '#B8B2B0'], ink: '#05030A' },
      /* BEAKD: (unused since 099) */
      { ramp: ['#1E0E04', '#3A1E08', '#5E340E'], ink: '#050201' }
    ];
  }
  /* geometry in UNITS (the chest is 100 units wide), origin = bottom-centre, y up is negative; k = art px per unit */
  function lidSurf(x, y, cy) { return 28 * Math.sqrt(Math.max(0, 1 - (x / 50) * (x / 50) - ((y - cy) / 26) * ((y - cy) / 26))); }
  function bodySurf(x, y) { return 24 * Math.sqrt(Math.max(0, 1 - (x / 51) * (x / 51) - ((y + 23) / 58) * ((y + 23) / 58))); }
  function bakeChest(Wa, state) {
    var k = Wa / 100, open = state === 'open', w = Math.ceil(150 * k) + 6, h = Math.ceil(158 * k) + 6, ox = R(w / 2), oy = Math.ceil(130 * k) + 3;
    var s = window.SCULPT.make(w, h, ox, oy), M = chestMats(), U = function (v) { return v * k; }, fbm = window.SCULPT.fbm;
    M[0].tex = function (c) { var dx = c.x / k, dy = c.y / k;
      if (dy < -45.5 - (open ? 20 : 0) + 1 && dy > -80) { var a = Math.atan2(dx, -(dy + 36 + (open ? 20 : 0))), rib = Math.cos(a * 15), rr = Math.hypot(dx, dy + 36 + (open ? 20 : 0)) / 6;   // scallop ribs on the lid
        return (rib > 0.55 ? 0.22 : rib < -0.72 ? -0.3 : 0); }                      // scallop ribs, flat bands (099: no noise)
      var g = ((-dy) / 9) % 1; return g < 0.12 ? -0.3 : 0; };                         // growth lines, flat   // growth lines on the body
    var LY = open ? -66 : -46, LZ = open ? -8 : 0;   // the lid's hinge line (open: lifted 20 units and pushed back)
    /* body: a barrel of black shell (an ellipsoid clipped flat top and bottom) */
    s.ell(0, U(-23), U(51), U(58), { dz: U(24), m: CM.SHELL, clip: function (px, py) { return py < U(-46) || py > 0; } });
    /* barnacles crusting the lower corners */
    [[-40, -6, 3.2], [-44, -12, 2.4], [-35, -3, 2.2], [41, -7, 3], [45, -14, 2.2], [36, -3, 2.4], [-46, -22, 1.8], [47, -26, 1.8]].forEach(function (b) {
      s.ell(U(b[0]), U(b[1]), U(b[2]), U(b[2]), { dz: U(b[2] * 0.8), z: U(bodySurf(b[0], b[1]) - 1), m: CM.BARN }); });
    /* open: the light inside */
    if (open) s.ell(0, U(-47), U(46), U(9), { dz: U(5), z: U(12), m: CM.GLOW });
    /* lid: a black scallop dome with a wavy lower lip */
    s.ell(0, U(LY), U(50), U(26), { dz: U(28), z: U(LZ), m: CM.SHELL, clip: function (px, py) { var ux = px / k, uy = py / k; return uy > LY + 1.6 * (0.5 + 0.5 * Math.cos(ux * 0.62)); } });
    /* coral crown on the lid */
    var top = function (x) { return LY - 26 * Math.sqrt(Math.max(0, 1 - (x / 50) * (x / 50))); };
    [[-17, 15, -0.42], [-8, 21, -0.18], [0, 25, 0.02], [9, 20, 0.2], [18, 14, 0.44]].forEach(function (b, i) {
      var bx = b[0], by = top(bx) + 3, L = b[1], lean = b[2], tip = [bx + Math.sin(lean) * L, by - Math.cos(lean) * L];
      s.tube(function (t) { return [U(lerp(bx, tip[0], t) + Math.sin(t * 3 + i) * 1.2), U(lerp(by, tip[1], t))]; }, function (t) { return U(lerp(3.1, 1.9, t)); }, { z: U(LZ + 3), m: CM.CORAL });
      s.ell(U(tip[0]), U(tip[1]), U(2.3), U(2.3), { dz: U(2.3), z: U(LZ + 3), m: CM.CORAL });
      var sd = lean >= 0 ? 1 : -1, m0 = [lerp(bx, tip[0], 0.5), lerp(by, tip[1], 0.5)], st = [m0[0] + sd * 7, m0[1] - 6];   // one side branch each
      s.tube(function (t) { return [U(lerp(m0[0], st[0], t)), U(lerp(m0[1], st[1], t) - Math.sin(t * 3.1) * 1.5)]; }, function (t) { return U(lerp(2.2, 1.4, t)); }, { z: U(LZ + 4), m: CM.CORAL });
      s.ell(U(st[0]), U(st[1]), U(1.8), U(1.8), { dz: U(1.8), z: U(LZ + 4), m: CM.CORAL });
    });
    /* the BANDS are tentacles: over the lid, down the front, the tips curl out into the chest's feet (closed);
       open: they let go of the lid and rise from the body's shoulders, curling outward like opening arms */
    [-29, 29].forEach(function (bx, bi) {
      var sd = bx < 0 ? -1 : 1, pts = [], zs = [], rs = [], i;
      if (!open) {
        var yT = top(bx) + 1;
        for (i = 0; i <= 20; i++) { var y = lerp(yT, -46, i / 20); pts.push([bx + Math.sin(i * 0.5 + bi) * 0.8, y]); zs.push(lidSurf(bx, y, -46) - 2.6); rs.push(lerp(6.4, 6, i / 20)); }
        for (i = 1; i <= 18; i++) { var y2 = lerp(-46, -9, i / 18); pts.push([bx + sd * i * 0.18, y2]); zs.push(bodySurf(bx, y2) - 2.4); rs.push(lerp(6, 4.8, i / 18)); }
        var st = pts[pts.length - 1], cc = [bx + sd * 11, -11], a0 = Math.atan2(st[1] - cc[1], st[0] - cc[0]), r00 = Math.hypot(st[0] - cc[0], st[1] - cc[1]);
        for (i = 1; i <= 22; i++) { var u = i / 22, an = a0 - sd * u * 5.4, rr = r00 * (1 - u * 0.55); pts.push([cc[0] + Math.cos(an) * rr, cc[1] + Math.sin(an) * rr]); zs.push(bodySurf(bx, -8) + 1); rs.push(lerp(4.6, 1.6, u)); }
      } else {
        for (i = 0; i <= 14; i++) { var y3 = lerp(-6, -44, i / 14); pts.push([bx, y3]); zs.push(bodySurf(bx, y3) - 2.4); rs.push(lerp(4.8, 6, i / 14)); }
        var p0 = [bx, -44], p1 = [bx + sd * 10, -64], p2 = [bx + sd * 24, -76];
        for (i = 1; i <= 16; i++) { var q = bez(p0, p1, p2, i / 16); pts.push(q); zs.push(14 - i * 0.4); rs.push(lerp(6, 4.4, i / 16)); }
        var c2 = [p2[0] + sd * 6, p2[1] + 4]; for (i = 1; i <= 20; i++) { var u2 = i / 20, a2 = Math.atan2(p2[1] - c2[1], p2[0] - c2[0]) - sd * u2 * 4.6, r2 = 7 * (1 - u2 * 0.6); pts.push([c2[0] + Math.cos(a2) * r2, c2[1] + Math.sin(a2) * r2]); zs.push(8); rs.push(lerp(4.4, 1.6, u2)); }
      }
      var n = pts.length - 1, fi = function (t) { var f = t * n, j = Math.min(n - 1, Math.floor(f)), a = f - j; return j + a; };
      var at = function (arr, t) { var f = fi(t), j = Math.floor(f), a = f - j; return j >= n ? arr[n] : lerp(arr[j], arr[j + 1], a); };
      s.tube(function (t) { var f = fi(t), j = Math.floor(f), a = f - j; var P = j >= n ? pts[n] : [lerp(pts[j][0], pts[j + 1][0], a), lerp(pts[j][1], pts[j + 1][1], a)]; return [U(P[0]), U(P[1])]; },
        function (t) { return U(at(rs, t)); }, { z: function (t) { return U(at(zs, t)); }, m: CM.SKIN });
      /* glowing suckers in a row along the band */
      var cnt = open ? 7 : 8; for (i = 0; i < cnt; i++) { var tt = open ? 0.08 + i * 0.1 : 0.05 + i * 0.075, f2 = fi(tt), j2 = Math.min(n, R(f2)), r0 = rs[j2]; if (r0 < 3.2) continue;
        s.ell(U(pts[j2][0] + (i % 2 ? 1 : -1) * 0.9), U(pts[j2][1]), U(r0 * 0.36), U(r0 * 0.36), { dz: U(1.2), z: U(zs[j2] + r0 * 0.85), m: CM.SUCK }); }
    });
    /* the LOCK is ONE hooked beak (099): a single fat curved shape that grows from the lid's lip, bulges forward over the seam and hooks back
       down to a sharp point just above the pearl (a parrot / squid beak seen from the front-left: the curve reads as a hook, not two horns) */
    var BY = open ? -60 : -47;   // brief 101: the sculpted beak tube (it read as a QUESTION MARK) is gone: a PIXEL beak is stamped on after the bake (beakPix)
    /* the pearl in a nacre rosette */
    for (var p = 0; p < 9; p++) { var an = p / 9 * Math.PI * 2 - Math.PI / 2; s.ell(U(Math.cos(an) * 14.5), U(-22 + Math.sin(an) * 14.5), U(4.6), U(3.2), { rot: an, dz: U(3), z: U(bodySurf(0, -22) - 3), m: CM.NACRE }); }
    s.ell(0, U(-22), U(12.5), U(12.5), { dz: U(12), z: U(bodySurf(0, -22) - 4), m: CM.PEARL });
    var r = s.bake(M, { light: [-0.55, -0.75, 0.62], amb: 0.1, wrap: 0.3, shadowLen: R(18 * k + 4), inkThr: Math.max(3, R(5 * k)), rim: { col: '#5CF0D4', nz: 0.22 } });
    beakPix(r.cv, ox, oy + (BY - 9) * k, Wa);
    return { cv: r.cv, ox: ox, oy: oy, k: k, pearl: [0, -22 * k], pr: 12.5 * k };
  }
  /* brief 101: THE LOCK = a SIDE-VIEW HOOKED BEAK in the game's pixel style: the big upper mandible curves down OVER the small lower one, its hook
     tip bending back under; glossy black (3 tones) with ONE highlight, a 1-art-px black outline. Drawn on the bake's own art grid (1 px = 1 art px);
     a 16 x 17 beak for bakes >= 60 px wide, an 8 x 8 one at fight size, doubled for bakes >= 120 px. (x, top) = the top-centre of the beak. */
  var BEAK_BIG = ['....oooooo......', '..oohhhlllooo...', '.ohhllllllmmmo..', 'ohllllllmmmmmdo.', 'olllllmmmmmmmddo', 'ollmmmmmmmmmmddo', 'olmmmmmmmmmmdddo', 'oommmmmmmmmmddro', '.ooooooooommddro', '.oNNNNNNooommdro', '.onnnnnnoo.omdro', '..onnnnoo..odrro', '...oooo...odrro.', '..........odro..', '.........odro...', '.........oro....', '.........oo.....'];
  var BEAK_SMALL = ['..ooooo.', '.ohhlmmo', 'ohlmmmdr', 'olmmmddr', 'oommdddr', '.oooomdr', '.oNnomdo', '..oo.oo.'];
  var BEAK_COL = { o: '#000000', h: '#F4EEFF', l: '#4A3A68', m: '#22163A', d: '#0C0614', n: '#5A2A54', N: '#8A4A7A', r: '#5CF0D4' };   // r: the teal rim light that cuts it off the dark shell; n/N: the lower mandible, plum
  function beakPix(cv, x, top, Wa) {
    var B = Wa >= 60 ? BEAK_BIG : BEAK_SMALL, z = Wa >= 120 ? 2 : 1, w = B[0].length, g = cv.getContext('2d'), x0 = R(x - w * z / 2), y0 = R(top);
    for (var j = 0; j < B.length; j++) for (var i = 0; i < B[j].length; i++) { var ch = B[j][i]; if (!BEAK_COL[ch]) continue; g.fillStyle = BEAK_COL[ch]; g.fillRect(x0 + i * z, y0 + j * z, z, z); }
  }
  var CHEST = {};
  function chestImg(Wa, state) { var key = Wa + state; if (!CHEST[key]) { var t0 = performance.now(); CHEST[key] = bakeChest(Wa, state); BAKE_MS += performance.now() - t0; } return CHEST[key]; }
  /* the chest with its light, on any 2D context G; (x, by) = bottom-centre in G px; Wa = width in art px; z = G px per art px */
  function chestLit(G, x, by, Wa, z, t, state, glow) {
    glow = glow === undefined ? 1 : glow;
    var im = chestImg(Wa, state), pu = 0.5 + 0.5 * Math.sin(t / 260), px = x + im.pearl[0] * z, py = by + im.pearl[1] * z, k = im.k;
    G.save(); G.imageSmoothingEnabled = false;
    if (glow > 0) { G.globalCompositeOperation = 'lighter';   // the pearl's warm halo (behind the chest too)
      for (var i = 0; i < 6; i++) ellRows(px, py - 8 * k * z, (16 + i * 11) * k * z * (1 + 0.06 * pu), (14 + i * 9) * k * z * (1 + 0.06 * pu), 'rgba(255,214,140,' + (0.075 * glow).toFixed(3) + ')', G);
      G.globalCompositeOperation = 'source-over'; }
    if (state === 'open' && glow > 0) {   // light pours up out of the open chest
      G.globalCompositeOperation = 'lighter';
      for (var s2 = 0; s2 < 90 * k; s2 += 1 / z) { var hw = (44 + s2 * 0.5) * k; G.fillStyle = 'rgba(255,236,170,' + (0.2 * glow * (1 - s2 / (90 * k))).toFixed(3) + ')'; G.fillRect(R(x - hw * z), R(by - (48 * k + s2) * z), R(2 * hw * z), Math.max(1, R(z))); }
      for (var b = 0; b < 5; b++) { var an = -0.6 + 1.2 * b / 4; G.fillStyle = 'rgba(255,246,210,' + (0.16 * glow).toFixed(3) + ')'; for (var s3 = 0; s3 < 120 * k; s3 += 1) { var yy = by - (50 * k + s3) * z, xx = x + Math.sin(an) * (s3 * 0.9 + 12 * k) * z, ww = (3 + s3 * 0.12) * k * z; G.fillRect(R(xx - ww / 2), R(yy), Math.max(1, R(ww)), Math.max(1, R(z))); } }
      G.globalCompositeOperation = 'source-over'; }
    G.drawImage(im.cv, R(x - im.ox * z), R(by - im.oy * z), im.cv.width * z, im.cv.height * z);
    if (glow > 0) {   // the pearl's own bloom on top + a 4-point glint
      G.globalCompositeOperation = 'lighter';
      /* (099) no bloom ON the pearl any more: it flattened the pearl's shading into a white disc; the halo behind and the glint do the glow */
      G.globalCompositeOperation = 'source-over';
      var gl = R((2 + 2.5 * pu) * Math.max(1, k * 1.4) * z), gx = R(px - im.pr * 0.35 * z), gy = R(py - im.pr * 0.4 * z), th = Math.max(1, R(z));
      G.fillStyle = 'rgba(255,255,255,' + glow.toFixed(3) + ')'; G.fillRect(gx - gl, gy, 2 * gl + th, th); G.fillRect(gx, gy - gl, th, 2 * gl + th);
    }
    G.restore();
    return im;
  }
  /* a chest of display width Wd art px drawn from the bake of width Wb (nearest scaling; only while it moves) */
  function chestLitW(G, x, by, Wb, Wd, z, t, state, glow) { return chestLit(G, x, by, Wb, z * Wd / Wb, t, state, glow); }
  function drawChest(G, x, y, scale, t, state) { var Wa = Math.max(16, R(46 * (scale || 1))); return chestLit(G, x, y, Wa, 2, t || 0, state || 'closed', 1); }

  /* ================================================ THE KRAKEN (sculpt kit bake; the head from brief 092, eyes softened) */
  function buildKraken() {
    var K = window.KIT, P = K.parts, q = K.q, fbm = window.SCULPT.fbm;
    var SK = 0, SCL = 1, IRI = 2, PUP = 3, GL = 4, LIP = 5, SUK = 6;
    var M = [
      { ramp: ['#08030E', '#14061A', '#220A26', '#341034', '#4A1640', '#621E4A', '#7E2A52', '#9C3A58', '#BC5060'], ink: '#05020A', spec: 0.18, hi: '#FFD0C0',
        tex: function (c) { var Q = q(c); return (fbm(Q.x / 16, Q.y / 16 + Q.z / 16, 50) - 0.5) * 0.3 + (fbm(Q.x / 4.5, Q.y / 4.5 + Q.z / 7, 51) > 0.73 ? 0.18 : 0); } },
      { ramp: ['#021C1A', '#063A34', '#0A5E54', '#14907E', '#34C4AC', '#6CDCC4'], ink: '#011210', noInk: true, glow: true, noRim: true },   // sclera: capped below the pearl
      { ramp: ['#140C00', '#3A2200', '#6A4200', '#A06C0C', '#C8941E', '#E8BC4C'], ink: '#0A0600', noInk: true, glow: true, noRim: true },
      { ramp: ['#030004'], ink: '#030004', noInk: true, glow: true, noRim: true, emis: function () { return 0; } },
      { ramp: ['#9CDCD0'], ink: '#9CDCD0', noInk: true, glow: true, noRim: true, emis: function () { return 0; } },
      { ramp: ['#08030E', '#14061A', '#220A26', '#341034', '#4A1640', '#621E4A'], ink: '#05020A', shadow: false },
      { ramp: ['#0A4A44', '#18A896', '#4CD8C0'], ink: '#021A18', noInk: true, glow: true, noRim: true, emis: function () { return 1; } }
    ];
    M[1].emis = P.eyeEmis.sclera(true); M[2].emis = P.eyeEmis.iris;
    var light = { pointLight: [-40, 150, 260, 330], amb: 0.13, wrap: 0.2, shadowLen: 30, inkThr: 5 };
    var rc = { bounds: [-180, -260, 180, 100], pitch: 0, mats: M, light: light, edgeRim: { col: '#5CF0D4', w: 2, dir: [-1, -1], face: 0.15 },
      root: { at: [0, 0, 0], draw: function (w, pose) {
        w.ell([0, -128, -50], [104, 120, 84], { m: SK });
        w.ell([0, -6, 0], [122, 74, 90], { m: SK });
        w.ell([-50, -46 + pose.brow, 58], [50, 17, 26], { m: SK }); w.ell([50, -46 + pose.brow, 58], [50, 17, 26], { m: SK });
        w.ell([0, 34, 52], [70, 22, 34], { m: LIP });
        P.eye(w.at([0, -4, 64], []), { r: 40, iris: 0.6, pupil: pose.pupil, pupilW: pose.pw, lid: pose.lid, m: { sclera: SCL, iris: IRI, pupil: PUP, lid: SK, glint: GL } });
        for (var i = 0; i < 6; i++) { (function (i) { var x = -110 + i * 44, sd = x < 0 ? -1 : 1;
          w.tube(function (t) { return [x * (1 + 0.35 * t) + sd * Math.sin(t * 3) * 6, 46 + t * 70, 44 - Math.abs(x) * 0.15 - t * 10]; }, function (t) { return lerp(27, 21, t); }, { m: SK }); })(i); }
        [[-80, -150], [-40, -190], [30, -200], [85, -160], [-95, -100], [100, -110]].forEach(function (p) { w.ell([p[0], p[1], 60], [7, 7, 4], { m: SUK }); });   // glowing spots on the mantle
      } } };
    var out = {};
    [['closed', 1, 0.18, 0], ['open', 0, 0.16, 0], ['wide', 0, 0.34, 4, 'round'], ['soft', 0.4, 0.34, 8, 'round'], ['low', 0.66, 0.3, 10, 'round']].forEach(function (s) { out[s[0]] = K.bake(K.geo(rc, { lid: s[1], pw: s[2], brow: s[3], pupil: s[4] || 'slit' }, { yaw: 0 }), rc); });
    /* 'low' (099): the eye half-closed AND the whole head pushed into shadow, for the held-up moment (the gift is the star, not the giver) */
    var lo = out.low, c2 = document.createElement('canvas'); c2.width = lo.cv.width; c2.height = lo.cv.height; var g2 = c2.getContext('2d');
    g2.drawImage(lo.cv, 0, 0); g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = 'rgba(2,8,16,0.5)'; g2.fillRect(0, 0, c2.width, c2.height);
    out.low = Object.assign({}, lo, { cv: c2 });
    return out;
  }

  /* ------------------------------------------------ tentacles in 2D (animated every frame): ink, base, lit side, highlight, glowing suckers */
  var TPAL = { ink: '#05020A', base: '#4A1640', mid: '#7E2A52', lit: '#B04A60', rim: '#5CF0D4' };
  function tentacle(pts, rad, rimA, glow) {
    var n = pts.length, i, L = [-0.55, -0.83]; glow = glow === undefined ? 1 : glow;
    for (i = 0; i < n; i++) disc(pts[i][0], pts[i][1], rad(i / (n - 1)) + 1.5, TPAL.ink);
    if (rimA > 0) for (i = 0; i < n; i++) { var r0 = rad(i / (n - 1)); disc(pts[i][0] - 1.5, pts[i][1] - 1.5, r0, rgba(TPAL.rim, rimA)); }
    for (i = 0; i < n; i++) { var r = rad(i / (n - 1)); disc(pts[i][0] + 1, pts[i][1] + 1, r, TPAL.base); }
    for (i = 0; i < n; i++) { var r2 = rad(i / (n - 1)); disc(pts[i][0] + L[0] * r2 * 0.25, pts[i][1] + L[1] * r2 * 0.25, r2 * 0.68, TPAL.mid); }
    for (i = 0; i < n; i++) { var r3 = rad(i / (n - 1)); disc(pts[i][0] + L[0] * r3 * 0.45, pts[i][1] + L[1] * r3 * 0.45, r3 * 0.3, TPAL.lit); }
    var acc = 0; for (i = 1; i < n; i++) { var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy) || 1, r4 = rad(i / (n - 1)); acc += l;
      if (acc > r4 * 1.3 && r4 > 3.5) { acc = 0; var nx = dy / l, ny = -dx / l; if (nx * L[0] + ny * L[1] > 0) { nx = -nx; ny = -ny; }
        var sx = pts[i][0] + nx * r4 * 0.62, sy = pts[i][1] + ny * r4 * 0.62, sr = Math.max(1.5, r4 * 0.27);
        disc(sx, sy, sr + 1, TPAL.ink); disc(sx, sy, sr, glow > 0.5 ? '#18A896' : '#7A2A40'); if (glow > 0.5) disc(sx - 0.5, sy - 0.5, sr * 0.5, '#9CFFE8'); } }
  }
  /* a rising arm: root, bezier to a tip, then a curl */
  function armPts(root, tip, ctrl, curl, curlR, side) {
    var pts = [], i; for (i = 0; i <= 30; i++) pts.push(bez(root, ctrl, tip, i / 30));
    var d = [tip[0] - ctrl[0], tip[1] - ctrl[1]], dl = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / dl * side, ny = d[0] / dl * side, cc = [tip[0] + nx * curlR, tip[1] + ny * curlR], s0 = Math.atan2(tip[1] - cc[1], tip[0] - cc[0]);
    for (i = 1; i <= 14; i++) { var u = i / 14, an = s0 + side * u * curl * 6.283, rr = curlR * (1 - u * 0.55); pts.push([cc[0] + Math.cos(an) * rr, cc[1] + Math.sin(an) * rr]); }
    return pts;
  }
  /* the PALM: an arm that holds the chest from BELOW (a cradle, never a hook over the lid). c = chest bottom-centre, side +1 = enters from the left */
  function palmPts(root, c, side, hw) {
    hw = hw || CW / 2; var e = [c.x - side * (hw - 4), c.by + 5], f = [c.x + side * (hw - 8), c.by + 6], pts = [], i;
    var ctrl = [lerp(root[0], e[0], 0.5) - side * 30, Math.max(root[1], e[1]) + 10];
    if (root[1] > e[1]) ctrl = [lerp(root[0], e[0], 0.15) - side * 10, lerp(root[1], e[1], 0.5) + 18];
    for (i = 0; i <= 26; i++) pts.push(bez(root, ctrl, e, i / 26));
    for (i = 1; i <= 10; i++) { var u = i / 10; pts.push([lerp(e[0], f[0], u), lerp(e[1], f[1], u) + Math.sin(u * Math.PI) * 3]); }
    var cc = [f[0], f[1] - 12], a0 = Math.PI / 2; for (i = 1; i <= 16; i++) { var u2 = i / 16, an = a0 - side * u2 * 4.2, rr = 12 * (1 - u2 * 0.55) + 2; pts.push([cc[0] + side * 6 * u2 + Math.cos(an) * rr * side * side, cc[1] + Math.sin(an) * rr]); }
    return resample(pts, 56);
  }
  function armRad(r0) { return function (u) { return Math.max(2.6, u < 0.55 ? lerp(r0, r0 * 0.62, u / 0.55) : lerp(r0 * 0.62, 3, (u - 0.55) / 0.45)); }; }

  /* ------------------------------------------------ the world */
  var STARS = []; for (var si = 0; si < 60; si++) STARS.push([R(hash(si, 1) * AW), R(hash(si, 2) * 130), hash(si, 3)]);
  function night(t) { return eo(seg(t, 0, 900)) * (1 - 0.25 * seg(t, 6000, 7000)); }
  function wind(t) { return t < 6000 ? 1 - eio(seg(t, 0, 650)) : eio(seg(t, 6000, 6900)); }
  function endFade(t) { return H ? 1 - eio(seg(t, 6300, 7300)) : 1; }   // hosted: the mood lifts again so the last frame is the host's own scene
  function drawSkySea(t) {
    var n = night(t), wd = wind(t);
    if (H) {   // the host's world, the teal night as a tint over it, then the foreground (deck) is kept aside to go back over the kraken
      hostCall(function (g) { H.backdrop(g, t); });
      var nt = n * endFade(t);
      if (nt > 0) { X.globalCompositeOperation = 'multiply'; X.fillStyle = rgba('#2C6478', nt); X.fillRect(0, 0, AW, AH); X.globalCompositeOperation = 'source-over'; X.fillStyle = rgba('#020C16', 0.35 * nt); X.fillRect(0, 0, AW, AH); }
      snapFG(); return;
    }
    X.drawImage(IMG.sky, 0, 0);
    /* teal night: banded sky + flat dark sea */
    var SKY = ['#040814', '#06101E', '#081828', '#0A2030', '#0C2A38', '#10343E', '#143E44', '#1A4A4A'];
    X.globalAlpha = n; for (var i = 0; i < SKY.length; i++) rect(0, i * 19.5, AW, 20, SKY[i]); X.globalAlpha = 1;
    if (n > 0) STARS.forEach(function (s) { var tw = 0.5 + 0.5 * Math.sin(t / 300 + s[2] * 20); rect(s[0], s[1], 1, 1, rgba('#BFEFE6', n * (0.35 + 0.5 * tw))); });
    /* the moon (dim: the pearl must out-shine it) */
    if (n > 0) { disc(96, 54, 13, rgba('#2A4A50', n * 0.6)); disc(96, 54, 11, rgba('#90B0AC', n)); disc(93, 51, 8, rgba('#A8C4C0', n)); disc(100, 58, 2.5, rgba('#88A8A6', n)); }
    var SEAC = ['#0A2A34', '#082430', '#071E2A', '#061826', '#051420', '#04101A'];
    X.globalAlpha = n; for (var j = 0; j < SEAC.length; j++) rect(0, 155 + j * 8, AW, 8, SEAC[j]); X.globalAlpha = 1;
    /* wind: moving glints and streaks (they stop dead when the wind dies; the moon's reflection becomes a clean still column) */
    for (var g = 0; g < 26; g++) { var gx = (hash(g, 7) * AW + t * 0.05 * (1 + hash(g, 8)) * wd) % AW, gy = 160 + R(hash(g, 9) * 36), gw = 4 + R(hash(g, 10) * 10);
      rect(gx, gy, gw * (0.3 + 0.7 * wd), 1, rgba('#7EC0C0', 0.5 * wd * n + 0.4 * (1 - n))); }
    if (wd > 0) for (var w = 0; w < 7; w++) { var wx = ((hash(w, 11) * AW + t * 0.45) % (AW + 200)) - 100, wy = 20 + hash(w, 12) * 120; rect(wx, wy, 40 + hash(w, 13) * 40, 1, rgba('#D8F0F0', 0.35 * wd)); }
    for (var mr = 0; mr < 7; mr++) { var my = 158 + mr * 5, mw = 18 - mr * 2 + (wd > 0.05 ? R(3 * Math.sin(t / 60 + mr)) : 0); rect(96 - mw / 2 + (wd > 0.05 ? R(2 * Math.sin(t / 47 + mr * 2)) : 0), my, mw, 1, rgba('#A8D0CC', 0.55 * n)); }
  }
  /* bubbles rising in a ring around the ship (the far half of the ring shows over the rail) */
  function bubbles(t, cx) {
    if (t < 600 || t > 2600) return;
    for (var i = 0; i < 46; i++) { var th = Math.PI + (i / 45) * Math.PI, t0 = 600 + hash(i, 21) * 900, a = t - t0; if (a < 0 || a > 700) continue;
      var bx = cx + Math.cos(th) * 340, by = 200 + Math.sin(th) * 40, u = a / 700, r = 1 + 3 * eo(u);
      if (u < 0.75) { disc(bx, by - u * 4, r + 1, '#04101A'); disc(bx, by - u * 4, r, '#4CC8C0'); rect(bx - r * 0.4, by - u * 4 - r * 0.5, 1, 1, '#D8FFF8'); }
      else { var rr = 3 + (u - 0.75) * 40; X.fillStyle = rgba('#8CE8DC', 1 - (u - 0.75) * 4); X.fillRect(R(bx - rr), R(by - 2), R(2 * rr), 1); } }
  }
  /* the huge shadow sliding under the hull (in the sea band) with its glowing spots */
  function shadow(t, x0, x1) {
    var a = seg(t, 500, 900) * (1 - seg(t, 2200, 2600)); if (a <= 0) return; var x = lerp(x0, x1, eio(seg(t, 600, 1700)));
    X.save(); X.beginPath(); X.rect(0, 156, AW, SEA - 156); X.clip();
    ellRows(x, 196, 190, 34, rgba('#010608', 0.75 * a)); ellRows(x, 198, 140, 24, rgba('#000204', 0.6 * a));
    for (var i = 0; i < 9; i++) { var sx = x - 150 + i * 36 + 6 * Math.sin(t / 200 + i), sy = 186 + 6 * Math.sin(i * 1.7); disc(sx, sy, 2, rgba('#30E0C0', 0.55 * a * (0.6 + 0.4 * Math.sin(t / 150 + i)))); }
    X.restore();
  }
  function foam(cx, w, t, a) { if (a <= 0) return; for (var f = 0; f < w / 8; f++) { var fx = cx - w / 2 + f * 8 + 3 * Math.sin(t / 120 + f), fy = SEA - 2 + 2 * Math.sin(t / 90 + f * 2); disc(fx, fy, (3 + (f % 3)) * a, f % 2 ? '#C8F2F4' : '#8EDCEA'); } }
  function ring(cx, t, t0) { var a = t - t0; if (a < 0 || a > 900) return; var u = a / 900; for (var k = 0; k < 3; k++) { var rr = 30 + (u * 220) - k * 40; if (rr < 10) continue; X.fillStyle = rgba('#9CE8E0', 0.6 * (1 - u)); X.fillRect(R(cx - rr), SEA - 4 - k * 3, R(2 * rr), 1); } }
  /* water pouring off a held object: thin streams of drops, deterministic in t */
  function pour(x, y, w, t, a, ground) {
    if (a <= 0) return; ground = ground || SEA;
    /* brief 101: FAT drips (2 art px wide, 3-7 tall, a 2x2 foam head): no 1-px lines (rule 7); 5 streams, 6 drops each */
    for (var s = 0; s < 5; s++) { var sx = R(x - w / 2 + (s + 0.5) * w / 5 + (hash(s, 31) - 0.5) * 6);
      for (var d = 0; d < 6; d++) { var ph = ((t / 520 + d / 6 + hash(s, 32)) % 1), yy = R(y + ph * ph * (ground - y + 10)), hh = 3 + R(ph * 4); if (yy > ground) continue;
        var al = a * (0.95 - ph * 0.45); rect(sx, yy, 2, hh, rgba('#8EDCEA', al)); rect(sx, yy + hh - 2, 2, 2, rgba('#E0FFFF', al)); } }
  }
  /* the flag at the masthead: streams in the wind, drops limp when the wind dies, lifts again when it returns */
  function flag(t, dy) {
    if (H) return; var wd = wind(t), px = 60, py = 47 + dy, L = 34, i;
    for (i = 0; i <= 10; i++) { var u = i / 10, ang = lerp(1.45, 0.12, wd), fx = px + Math.sin(ang) * u * L + (wd > 0.05 ? Math.sin(t / 70 - u * 5) * 2 * u * wd : 0), fy = py + Math.cos(ang) * u * L + Math.sin(t / 80 - u * 6) * 3 * u * wd, hh = R(lerp(9, 2, u));
      var col = i % 4 === 3 ? '#E8D8B0' : '#A01C2C'; rect(fx - 1, fy - 1, 3, hh + 2, '#140810'); rect(fx, fy, 2, hh, col); }
  }
  /* (099) bigger reactions: a real step back at 1.4 s (with a hop), LOOKS UP at 2.4 s (leaning back), SHIELDS HIS EYES at the set-down (4.7 s), cheers at 6 s */
  function capPose(t) { return t < 1400 ? 'idle' : t < 2400 ? 'stagger' : t < 4700 ? 'lookup' : t < 6000 ? 'shield' : 'cheer'; }
  function drawCaptain(t, dy, react) {
    var an = 'idle', tk = Math.floor(t / 100) % Math.max(1, PEOPLE.len(me, 'idle')), x = CAPX, hop = 0, pose = react ? capPose(t) : 'idle';
    if (H && H.captain) { hostCall(function (g) { H.captain(g, t, pose); }); return; }
    if (react) { var back = eo(seg(t, 1400, 1750)) * (1 - eio(seg(t, 5300, 5800)));
      x = CAPX - 30 * back; hop = t > 1400 && t < 1750 ? -R(Math.sin(Math.PI * (t - 1400) / 350) * 6) : 0;
      if (pose === 'stagger') { an = 'stagger'; tk = Math.min(PEOPLE.len(me, 'stagger') - 1, Math.floor((t - 1400) / 90)); }
      else if (pose === 'lookup') { an = 'hit'; tk = 3; }
      else if (pose === 'shield') { an = 'victory'; tk = 6; }
      else if (pose === 'cheer') { an = 'victory'; tk = 6 + Math.floor((t - 6000) / 100); tk = tk % Math.max(1, PEOPLE.len(me, 'victory')); } }
    PEOPLE.draw(X, me, R(x), FEET + dy + hop, { size: 'stage', anim: an, tick: tk, noWeapon: true });
  }
  function shipLayer(t, dy) {
    if (H) { pasteFG(); return; }
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-over'; SX.clearRect(0, 0, AW, AH);
    SX.drawImage(IMG.us, 0, dy); SX.drawImage(IMG.deck, 0, dy);
    SX.globalCompositeOperation = 'source-atop'; SX.fillStyle = rgba('#06222C', 0.5 * night(t)); SX.fillRect(0, 0, AW, AH); SX.globalCompositeOperation = 'source-over';
    X.drawImage(shipC, 0, 0);
  }
  function liftOf(t) { if (H) return 0; return -R(6 * eo(seg(t, 1400, 1800)) * (1 - eio(seg(t, 2000, 2900)))); }

  /* ================================================ VARIANT A: CRADLE */
  /* (099) while the gift is held up (3.3-4.6 s) the head sinks lower and drifts back to the right, eye half-closed and in shadow */
  function holdBack(t) { return eio(seg(t, 3250, 3750)) * (1 - eio(seg(t, 4550, 5050))); }
  function kxOf(t) { return KX + 56 * holdBack(t); }
  function krakenY(t) {
    if (t < 2400) return 440; if (t < 3200) return lerp(440, 120, eio(seg(t, 2400, 3200)));
    if (t < 5200) return 120 + 3 * Math.sin((t - 3200) / 380) + 62 * holdBack(t);
    if (t < 5500) return lerp(120 + 3 * Math.sin(2000 / 380), 152, eo(seg(t, 5200, 5500)));   // the bow: the head dips
    return lerp(152, 480, Math.pow(seg(t, 5500, 5880), 0.85));
  }
  function eyeState(t) { return t < 2750 ? 'closed' : t < 2950 ? 'open' : t < 3250 ? 'wide' : t < 3400 ? 'soft' : t < 4700 ? 'low' : t < 5350 ? 'soft' : 'closed'; }
  function cradleArms(t, layer) {   // the cradle: arms rise around the ship and curve INWARD (cupping, never striking)
    var rise = eo(seg(t, 1400, 2300)) * (1 - eio(seg(t, 5400, 6100))), sw = t / 600; if (rise <= 0.03) return;
    var A = layer === 'back' ? [
      { root: [70, SEA], tip: [150 + 8 * Math.sin(sw), 40], ctrl: [30, 90], curl: 0.6, r: 20, side: 1, r0: 20 },
      { root: [610, SEA], tip: [560 + 8 * Math.sin(sw + 1), 30], ctrl: [650, 80], curl: 0.6, r: 22, side: -1, r0: 22 },
      { root: [250, SEA], tip: [300 + 6 * Math.sin(sw + 2), 96], ctrl: [230, 120], curl: 0.5, r: 13, side: 1, r0: 13 } ] : [
      { root: [-20, 400], tip: [64 + 5 * Math.sin(sw + 3), 92], ctrl: [-30, 150], curl: 0.62, r: 16, side: 1, r0: 30 },
      { root: [660, 400], tip: [580 + 5 * Math.sin(sw + 4), 84], ctrl: [672, 150], curl: 0.62, r: 16, side: -1, r0: 30 } ];
    A.forEach(function (a) { var dy = (1 - rise) * (layer === 'back' ? 220 : 260), tip = [a.tip[0], a.tip[1] + dy], ctrl = [a.ctrl[0], a.ctrl[1] + dy];
      tentacle(armPts(a.root, tip, ctrl, a.curl, a.r, a.side), armRad(a.r0), 0.7, 1); });
  }
  /* the holder: rises from the sea with the chest in its palm, holds it high, lays it before the captain, slides back */
  var HROOT = [400, SEA + 4];
  /* (099) held HIGH and CENTRED, 1.5x the deck size (HELDW 138 art px), in a moonbeam; then lowered and shrunk to the landing width CWL at (CX, CBY) */
  function cradleChest(t) {
    var hi = { x: 320, by: 150 + 2 * Math.sin(t / 300) };
    if (t < 3200) return null;
    if (t < 3800) return { x: 320, by: lerp(330, hi.by, eo(seg(t, 3200, 3800))), w: HELDW, grip: 1, clipSea: true };
    if (t < 4400) return { x: hi.x, by: hi.by, w: HELDW, grip: 1 };
    /* brief 101: the set-down SHRINKS IN WHOLE STEPS on beats (4 -> 3 -> 2 screen px per art px; never a smooth non-whole scale):
       4400-4600 the held bake at 4 px, 4600-4800 at 3 px, 4800-5000 the landing bake at 2 px; each step lands with a 1-art-px hop; the path is snapped to whole art px */
    if (t < 5000) { var u = eio(seg(t, 4400, 5000)), st = t < 4600 ? 0 : t < 4800 ? 1 : 2, a2 = t - [4400, 4600, 4800][st], hop = st > 0 && a2 < 60 ? 1 : 0;
      return { x: R(lerp(hi.x, CX, u)), by: R(lerp(hi.by, CBY, u) - Math.sin(Math.PI * u) * 10) - hop, w: [HELDW, HELDB * 1.5, CWL][st], step: st, grip: 1 }; }
    return { x: CX, by: CBY, w: CWL, grip: 1 - eio(seg(t, 5000, 5450)), front: true };
  }
  /* whole multiples only: at rest the chest is its own bake at 1 (landing) or the 69 bake at 2 (held); only while it MOVES between the two sizes is it scaled */
  function drawHeld(c, t, glow) { if (c.step === 1) { chestLit(X, R(c.x), R(c.by), HELDB, 1.5, t, 'closed', glow); return; } if (Math.abs(c.w - CWL) < 0.5) chestLit(X, R(c.x), R(c.by), CWL, 1, t, 'closed', glow); else if (Math.abs(c.w - HELDW) < 0.5) chestLit(X, R(c.x), R(c.by), HELDB, 2, t, 'closed', glow); else chestLitW(X, R(c.x), R(c.by), HELDB, c.w, 1, t, 'closed', glow); }
  function holderPts(t, c) {
    var root = [HROOT[0], HROOT[1]], palm = palmPts(root, c, -1, (c.w || CW) / 2), out = palm;
    if (c.grip < 1) { var n = R(palm.length * (0.25 + 0.75 * c.grip)); out = palm.slice(0, Math.max(6, n)); var back = 1 - c.grip;   // slides back out from under the chest and over the rail
      out = out.map(function (p, i) { var w = i / out.length; return [lerp(p[0], lerp(root[0], p[0], 0.5), back * w), p[1] + back * 30 * w * w]; }); }
    return out;
  }
  function drawCradle(t) {
    var dy = liftOf(t), ky = krakenY(t), c = cradleChest(t), es = eyeState(t), kx = kxOf(t);
    drawSkySea(t);
    shadow(t, 760, KX);
    X.save(); X.beginPath(); X.rect(0, 0, AW, SEA); X.clip();
    if (ky < 330) cradleArms(t, 'back');
    if (KR && ky < 430) { var im = KR[es]; X.drawImage(im.cv, R(kx + im.x0), R(ky + im.y0)); }
    /* the eye's light: strong as it opens, then OFF while the gift is held up (099), back a little for the bow */
    var eg = seg(t, 2750, 2950) * (1 - seg(t, 3150, 3450)) + 0.25 * seg(t, 4700, 5000) * (1 - seg(t, 5300, 5500));
    if (eg > 0) { X.globalCompositeOperation = 'lighter'; for (var e = 0; e < 5; e++) ellRows(kx, ky - 4, 46 + e * 20, 40 + e * 16, rgba('#30E0C0', 0.07 * eg)); X.globalCompositeOperation = 'source-over'; }
    if (ky < 430 && t < 3300) pour(kx, ky - 130, 220, t, seg(t, 2400, 2700) * (1 - seg(t, 3000, 3300)));
    /* the holder + the chest while over the sea */
    if (c && !c.front && t < 4400) { beam(c, seg(t, 3300, 3700) * (1 - seg(t, 4300, 4600)), t);
      var hp = holderPts(t, c); tentacle(hp, armRad(19), 0.8, 1);
      if (c.clipSea) { X.save(); X.beginPath(); X.rect(0, 0, AW, SEA - 1); X.clip(); }
      X.save(); drawHeld(c, t, 0.4 + 0.6 * seg(t, 3200, 3700)); X.restore();
      if (c.clipSea) X.restore();
      pour(c.x, c.by + 6, c.w - 16, t, 1 - seg(t, 4100, 4400)); }
    X.restore();
    foam(KX, 300, t, ky < 330 ? 1 - seg(t, 6100, 6500) : 0); bubbles(t, 330); ring(KX, t, 6000);
    if (c && t < 4400 && t >= 3200) foam(HROOT[0], 40, t, 1);
    shipLayer(t, dy); flag(t, dy);
    /* the warm pool the chest throws on the deck */
    if (c) { var pa = c.front ? 0.5 : t >= 4400 ? 0.4 * seg(t, 4400, 5000) : 0.12 * seg(t, 3400, 3800); pa *= endFade(t); X.globalCompositeOperation = 'lighter'; ellRows(c.x, CBY - 2, 120 * CWL / CW, 16, rgba('#FFC878', pa * 0.5)); ellRows(c.x, CBY - 2, 70 * CWL / CW, 10, rgba('#FFE0A0', pa * 0.6)); X.globalCompositeOperation = 'source-over'; }
    drawCaptain(t, dy, true);
    if (c && (c.front || t >= 4400)) {
      if (t < 5000) beam(c, (1 - seg(t, 4300, 4600)), t);
      if (c.grip > 0.02) { var hp2 = holderPts(t, c); tentacle(hp2, armRad(19), 0.8, 1); }
      drawHeld(c, t, 1);
      if (t < 4700) pour(c.x, c.by + 6, c.w - 16, t, 1 - seg(t, 4400, 4700), CBY + 6);
    }
    cradleArms(t, 'front');
    return c;
  }

  /* ================================================ VARIANT B: OFFERING (no head: a procession of arms) */
  var OARMS = [   // the passers (rise behind the rail; each holds the chest in turn) + the ring
    { root: [540, SEA + 4], rest: [535, 66], side: -1, hold: [512, 140], r0: 17 },
    { root: [462, SEA + 4], rest: [455, 58], side: -1, hold: [430, 122], r0: 17 },
    { root: [388, SEA + 4], rest: [380, 70], side: -1, hold: [350, 134], r0: 17 } ];
  var PASS = [[2400, 3100, 'rise'], [3700, 4100], [4100, 4500]];   // chest: A rises with it, hold (brightest from 3.2 s), A->B, B->C, C lays it down 4500-5100
  function offerChest(t) {
    var A = OARMS, bob = 2 * Math.sin(t / 300);
    if (t < 2400) return null;
    if (t < 3100) return { x: A[0].hold[0], by: lerp(320, A[0].hold[1], eo(seg(t, 2400, 3100))), who: 0, clipSea: true };
    if (t < 3700) return { x: A[0].hold[0], by: A[0].hold[1] + bob, who: 0 };
    if (t < 4100) { var u = eio(seg(t, 3700, 4100)); return { x: lerp(A[0].hold[0], A[1].hold[0], u), by: lerp(A[0].hold[1], A[1].hold[1], u) - Math.sin(Math.PI * u) * 22 + bob, who: u < 0.5 ? 0 : 1, pass: [0, 1, u] }; }
    if (t < 4500) { var u2 = eio(seg(t, 4100, 4500)); return { x: lerp(A[1].hold[0], A[2].hold[0], u2), by: lerp(A[1].hold[1], A[2].hold[1], u2) - Math.sin(Math.PI * u2) * 22 + bob, who: u2 < 0.5 ? 1 : 2, pass: [1, 2, u2] }; }
    if (t < 5100) { var u3 = eio(seg(t, 4500, 5100)); return { x: lerp(A[2].hold[0], CX, u3), by: lerp(A[2].hold[1], CBY, u3) - Math.sin(Math.PI * u3) * 12, who: 2, front: u3 > 0.5 }; }
    return { x: CX, by: CBY, who: 2, front: true, rel: eio(seg(t, 5100, 5500)) };
  }
  function gripOf(i, t, c) {
    if (!c) return 0;
    if (c.pass) { var g = c.pass[2]; if (i === c.pass[0]) return 1 - eio(seg(g, 0.45, 1)); if (i === c.pass[1]) return eio(seg(g, 0, 0.55)); return 0; }
    if (i === c.who) return c.rel === undefined ? 1 : 1 - c.rel; return 0;
  }
  function offerArmPts(i, t, c) {
    var a = OARMS[i], rise = i === 0 ? 1 : eo(seg(t, 1400 + i * 180, 2300 + i * 180)), sink = eio(seg(t, 5300 + i * 160, 6000 + i * 160)), sw = t / 600 + i;
    var idle = resample(armPts(a.root, [a.rest[0] + 6 * Math.sin(sw), a.rest[1] + (1 - rise) * 300 + sink * 320], [a.root[0] + 30 * a.side, 120 + (1 - rise) * 280 + sink * 300], 0.55, 14, a.side), 56);
    var g = gripOf(i, t, c); if (i === 0 && t < 2400) return null; if (g <= 0 && (rise < 0.03 || sink > 0.97)) return null;
    if (g <= 0) return idle;
    var palm = palmPts(a.root, c, a.side < 0 ? (c.x < a.root[0] ? -1 : 1) : 1);
    return mixPts(idle, palm, g);
  }
  function ringArms(t, layer) {   // the rest of the ring: they rise, sway, and (at the end) dip toward the captain before they sink
    var rise = eo(seg(t, 1400, 2300)), sink = eio(seg(t, 5300, 6100)), sw = t / 600, bow = eo(seg(t, 5100, 5500)) * (1 - sink);
    if (rise <= 0.03 || sink >= 0.97) return; var dy = (1 - rise) * 300 + sink * 320;
    var A = layer === 'back' ? [
      { root: [70, SEA], tip: [140 + 8 * Math.sin(sw) - bow * 10, 50 + bow * 30], ctrl: [30, 100], curl: 0.6, r: 18, side: 1, r0: 18 },
      { root: [250, SEA], tip: [290 + 6 * Math.sin(sw + 2) - bow * 10, 80 + bow * 30], ctrl: [220, 120], curl: 0.5, r: 13, side: 1, r0: 14 } ] : [
      { root: [-20, 400], tip: [64 + 5 * Math.sin(sw + 3) + bow * 10, 92 + bow * 40], ctrl: [-30, 150], curl: 0.62, r: 16, side: 1, r0: 30 },
      { root: [660, 400], tip: [580 + 5 * Math.sin(sw + 4) - bow * 10, 84 + bow * 40], ctrl: [672, 150], curl: 0.62, r: 16, side: -1, r0: 30 } ];
    A.forEach(function (a) { tentacle(armPts(a.root, [a.tip[0], a.tip[1] + dy], [a.ctrl[0], a.ctrl[1] + dy], a.curl, a.r, a.side), armRad(a.r0), 0.7, 1); });
  }
  function drawOffering(t) {
    var dy = liftOf(t), c = offerChest(t);
    drawSkySea(t);
    shadow(t, 760, 470);
    X.save(); X.beginPath(); X.rect(0, 0, AW, SEA); X.clip();
    ringArms(t, 'back');
    var P = []; for (var i = 0; i < 3; i++) { P.push(offerArmPts(i, t, c)); if (P[i]) tentacle(P[i], armRad(OARMS[i].r0), 0.8, 1); }
    if (c && !c.front) {
      if (c.clipSea) { X.save(); X.beginPath(); X.rect(0, 0, AW, SEA - 1); X.clip(); }
      beam(c, seg(t, 2900, 3200) * (1 - seg(t, 4500, 4800)));
      chestLit(X, R(c.x), R(c.by), CWL, 1, t, 'closed', 0.4 + 0.6 * seg(t, 2600, 3200));
      if (c.clipSea) X.restore();
      pour(c.x, c.by + 6, CWL - 10, t, 1 - seg(t, 3300, 3800)); }
    X.restore();
    bubbles(t, 330); ring(470, t, 6000);
    for (var f = 0; f < 3; f++) if (t > 1400 + f * 180 && t < 6000 + f * 160) foam(OARMS[f].root[0], 36, t, 1 - seg(t, 5600 + f * 160, 6100 + f * 160));
    foam(90, 40, t, seg(t, 1400, 1800) * (1 - seg(t, 5600, 6100))); foam(260, 30, t, seg(t, 1400, 1800) * (1 - seg(t, 5600, 6100)));
    shipLayer(t, dy); flag(t, dy);
    if (c) { var pa = c.front ? 0.5 : t >= 4500 ? 0.4 * seg(t, 4500, 5100) : 0.12 * seg(t, 2800, 3200); X.globalCompositeOperation = 'lighter'; ellRows(c.x, CBY - 2, 120, 16, rgba('#FFC878', pa * 0.5)); ellRows(c.x, CBY - 2, 70, 10, rgba('#FFE0A0', pa * 0.6)); X.globalCompositeOperation = 'source-over'; }
    drawCaptain(t, dy, true);
    if (c && c.front) { var g = gripOf(2, t, c); if (g > 0.02 && P[2]) { var pts = P[2]; if (c.rel) { var n = R(pts.length * (0.25 + 0.75 * (1 - c.rel))); pts = pts.slice(0, Math.max(6, n)); } tentacle(pts, armRad(OARMS[2].r0), 0.8, 1); }
      chestLit(X, R(c.x), R(c.by), CWL, 1, t, 'closed', 1); }
    ringArms(t, 'front');
    return c;
  }

  /* ------------------------------------------------ the ending, the title, the blit */
  function ending(t, c) {
    var a = seg(t, 5600, 6200) * endFade(t); if (a <= 0 || !c) return;
    /* the world steps back: a dark vignette everywhere but the chest */
    X.save(); X.globalCompositeOperation = 'source-over';
    for (var i = 0; i < 5; i++) { X.fillStyle = rgba('#020810', 0.08 * a); X.beginPath(); X.rect(0, 0, AW, AH); X.moveTo(c.x + 200 - i * 18, c.by - 50); X.ellipse(c.x, c.by - 50, 200 - i * 18, 130 - i * 10, 0, 0, Math.PI * 2); X.fill('evenodd'); }
    /* moonlight falls on the gift */
    X.globalCompositeOperation = 'lighter'; for (var b = 0; b < 4; b++) { var hw = 30 + b * 14; X.fillStyle = rgba('#9CF0E0', 0.035 * a); X.beginPath(); X.moveTo(c.x - 12 - b * 4, 0); X.lineTo(c.x + 12 + b * 4, 0); X.lineTo(c.x + hw, c.by); X.lineTo(c.x - hw, c.by); X.fill(); } X.globalCompositeOperation = 'source-over';
    X.restore();
    /* motes rising from the pearl: teal and gold */
    for (var m = 0; m < 22; m++) { var ph = ((t - 5600) / 1600 + hash(m, 41)) % 1, mx = c.x + (hash(m, 42) - 0.5) * 120 + Math.sin(t / 300 + m) * 4, my = c.by - 30 - ph * 140; rect(mx, my, 2, 2, rgba(m % 3 ? '#E8C070' : '#40C8B0', a * (1 - ph))); }
  }
  function title(V, t) {
    if (t < T_TITLE) return; var a = t - T_TITLE, sc = a < 160 ? 1 + 0.5 * (1 - eo(a / 160)) : 1, fo = H ? 1 - seg(t, 7000, 7380) : 1, al = clamp(a / 120, 0, 1) * fo;
    V.save(); V.globalAlpha = al; V.translate(640, 72); V.scale(sc, sc); V.font = '100px "Jersey 25"'; V.textAlign = 'center'; V.textBaseline = 'middle';
    try { V.letterSpacing = '4px'; } catch (e) { }
    V.lineJoin = 'round'; V.fillStyle = '#02060A'; V.fillText("THE KRAKEN'S GIFT", 6, 8);
    V.lineWidth = 12; V.strokeStyle = '#06141A'; V.strokeText("THE KRAKEN'S GIFT", 0, 0);
    var gr = V.createLinearGradient(0, -40, 0, 40); gr.addColorStop(0, '#FFF8E4'); gr.addColorStop(0.52, '#FFE6A8'); gr.addColorStop(0.53, '#3CE0C4'); gr.addColorStop(1, '#1AA898');
    V.fillStyle = gr; V.fillText("THE KRAKEN'S GIFT", 0, 0); V.restore();
    var b = t - T_TITLE - 300; if (b < 0) return; var s2 = b < 140 ? 1 + 0.4 * (1 - eo(b / 140)) : 1;
    V.save(); V.globalAlpha = clamp(b / 100, 0, 1) * fo; V.translate(640, 612); V.scale(s2, s2);   // LUCK x10,000 = tools/chain-sim.py (099)
    V.fillStyle = '#06141A'; V.fillRect(-168, -28, 336, 56); V.fillStyle = '#0C3A40'; V.fillRect(-164, -24, 328, 48); V.fillStyle = '#16606A'; V.fillRect(-164, -24, 328, 4);
    V.font = '44px "Jersey 25"'; V.textAlign = 'center'; V.textBaseline = 'middle'; V.fillStyle = '#02060A'; V.fillText('LUCK x10,000', 3, 4); V.fillStyle = '#FFE6A8'; V.fillText('LUCK x10,000', 0, 0); V.restore();
  }
  function shakeOf(v, t) { var a = 0; if (t > 2400 && t < 3200 && v === 'cradle') a = 1.5; if (t > 1400 && t < 1700) a = Math.max(a, 1.5); var b = Math.floor(t / 50); return [R((hash(b, 1) - 0.5) * 2 * a), R((hash(b, 2) - 0.5) * 2 * a)]; }
  /* the moonbeam: a cone from the top of the sky onto the held chest (099: wider with the chest, a brighter core, dust motes drifting in it) */
  function beam(c, a, t) { if (a <= 0) return; var wk = (c.w || CW) / CW; X.globalCompositeOperation = 'lighter';
    for (var b = 0; b < 5; b++) { var hw = (26 + b * 13) * wk; X.fillStyle = rgba(b < 2 ? '#C8FFF4' : '#9CF0E0', (b < 2 ? 0.07 : 0.05) * a); X.beginPath(); X.moveTo(c.x - (8 + b * 5) * wk, 0); X.lineTo(c.x + (8 + b * 5) * wk, 0); X.lineTo(c.x + hw, c.by + 4); X.lineTo(c.x - hw, c.by + 4); X.fill(); }
    t = t || 0; for (var m = 0; m < 14; m++) { var ph = ((t / 2600 + hash(m, 61)) % 1), mx = c.x + (hash(m, 62) - 0.5) * 50 * wk + Math.sin(t / 400 + m) * 3, my = ph * (c.by - 20); rect(mx, my, 1, 1, rgba('#E0FFF8', 0.7 * a * Math.sin(Math.PI * ph))); }
    X.globalCompositeOperation = 'source-over'; }
  /* the ending: the camera pushes in on the chest (to an exact 2x, so the held frames stay whole pixels) */
  function camOf(t) { var u = H ? 0 : eio(seg(t, 5700, 6250)); return { z: 1 + u, x: lerp(320, CX, u), y: lerp(180, 230, u) }; }
  var LAST = {};
  function render(v, t, host) {
    if (host !== undefined) setHost(host);
    X.setTransform(2, 0, 0, 2, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.imageSmoothingEnabled = false;
    var c = v === 'offering' ? drawOffering(t) : drawCradle(t); ending(t, c); LAST = { v: v, t: t, chest: c }; return c;
  }
  /* frame(ctx, v, ms[, host]): host omitted = standalone (as before 099) */
  function frame(V, v, t, host) {
    t = clamp(t, 0, DUR); render(v, t, host || null); var s = shakeOf(v, t);
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    if (H) { V.drawImage(art, 0, 0); if (s[0] || s[1]) V.drawImage(art, s[0], s[1]); }   // hosted: 1:1, no camera push, so the last frame is the host's scene
    else { V.fillStyle = '#02060A'; V.fillRect(0, 0, 1280, 720);
      var cam = camOf(t), sw = AW / cam.z, sh = AH / cam.z, sx = clamp(cam.x - sw / 2, 0, AW - sw), sy = clamp(cam.y - sh / 2, 0, AH - sh);
      V.drawImage(art, sx * 2, sy * 2, sw * 2, sh * 2, 0, 0, 1280, 720); if (s[0] || s[1]) V.drawImage(art, sx * 2, sy * 2, sw * 2, sh * 2, s[0] * 2, s[1] * 2, 1280, 720); }   // 099: no overscan scaling (whole multiples only)
    title(V, t);
  }
  /* luminance: the chest box vs the kraken's eye (art px, no title); host optional; eyeR = the eye's visible radius (art px, lit pixels of the iris + sclera) */
  function measure(v, t, host) {
    var c = render(v, t, host || null), d = X.getImageData(0, 0, AW * 2, AH * 2).data, ky = krakenY(t), kx = kxOf(t);
    function L(x, y) { var i = (y * 2 * AW * 2 + x * 2) * 4; return 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; }
    function stats(x0, y0, x1, y1) { var a = []; for (var y = Math.max(0, y0); y < Math.min(AH, y1); y++) for (var x = Math.max(0, x0); x < Math.min(AW, x1); x++) a.push(L(x, y));
      if (!a.length) return { max: 0, p98: 0, mean: 0 }; var mean = a.reduce(function (s, q) { return s + q; }, 0) / a.length; a.sort(function (m, n) { return m - n; }); return { max: R(a[a.length - 1]), p98: R(a[Math.floor(a.length * 0.98)]), mean: R(mean) }; }
    var hw = c ? (c.w || CWL) / 2 : 0, ch = c ? stats(R(c.x - hw), R(c.by - hw * 2.1), R(c.x + hw), R(c.by + 4)) : null, eye = v === 'cradle' && ky < 300 ? stats(R(kx - 44), R(ky - 48), R(kx + 44), R(ky + 40)) : null;
    var all = stats(0, 0, AW, AH);
    return { t: t, chest: ch, chestW: c ? R(c.w || CWL) : 0, eye: eye, sceneMax: all.max, sceneMean: all.mean, hosted: !!H };
  }
  function play(V, opts, done) {
    opts = opts || {}; var v = opts.variant || 'cradle', host = opts.host || null, t0 = null, stopped = false, fired = false;
    function step(now) { if (stopped) return; if (t0 === null) t0 = now; var t = now - t0; frame(V, v, t, host);
      if (t >= DUR) { if (!fired) { fired = true; if (done) { if (H) done({ chest: 'kraken', pos: { x: CX * 2, y: CBY * 2, scale: CWL / 46 } }); else done(); } } return; } requestAnimationFrame(step); }
    ready(function () { requestAnimationFrame(step); });
    return { stop: function () { stopped = true; } };
  }
  function ready(fn) { if (ok) fn(); else waiters.push(fn); }

  (function load() {
    var n = 0, need = 4; function one() { if (++n === need) { try { var t0 = performance.now(); KR = buildKraken(); chestImg(CW, 'closed'); chestImg(CW, 'open'); chestImg(HELDB, 'closed'); BAKE_MS += performance.now() - t0; } catch (e) { ERR.push('bake: ' + (e && e.stack || e)); console.error(e); }
      (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(function () { ok = true; waiters.splice(0).forEach(function (f) { f(); }); }); } }
    ['sky', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.onload = one; im.onerror = function () { ERR.push('missing deck-' + k + '.png'); one(); }; im.src = base + 'deck-' + k + '.png'; IMG[k] = im; });
    PEOPLE.ready(function () { me = PEOPLE.avatar(); one(); });
  })();

  window.KRAKENGIFT = { variants: ['cradle', 'offering'], DUR: DUR, play: play, drawChest: drawChest, frame: frame, ready: ready, measure: measure,
    chestAt: function (v, t, host) { render(v, t, host || null); return LAST.chest; },
    bakes: function () { var o = {}; [[46, 'fight'], [92, 'deck'], [130, 'reveal']].forEach(function (w) { ['closed', 'open'].forEach(function (st) { o['chest-' + w[1] + '-' + st] = chestImg(w[0], st).cv.toDataURL(); }); });
      if (KR) Object.keys(KR).forEach(function (k) { o['head-' + k] = KR[k].cv.toDataURL(); }); return o; }, errors: function () { return ERR.slice(); }, bakeMs: function () { return R(BAKE_MS); } };
})();
