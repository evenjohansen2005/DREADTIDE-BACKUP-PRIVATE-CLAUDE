/* chest2 (brief 246): made by tools/patch.py from lab/reveal4v2/stage.js. Do not edit by hand: edit tools/patch.py and run it. */
/* STAGE4: the world of reveal 4 (brief 135). A 640 x 360 art canvas (the deck at dusk), a camera that crops and scales it to 1280 x 720
   (one pixel size per frame: everything in the world shares the camera's scale), and every in-world effect: the rarity FLOOD of the sky,
   ray bursts, the chest with its aura, light pool, lightning, the sea, the kraken, the weapon, the actors, particles.
   window.STAGE4 = { init(cb), newState(), draw(S, screenCtx), W, H, CHX, GY }  (the state S is plain numbers the script tweens) */
(function () {
  'use strict';
  var F = window.FX4, M = window.MODEL4, C4 = window.CHEST4, R = Math.round, clamp = F.clamp, lerp = F.lerp;
  var W = 640, H = 360, CHX = 320, GY = 248, HORIZ = 155, DECKY = 222, RAILY = 199;   // chest2: GY = the fight's deck line (the captain's feet at art y 250 = stage y 500)
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, ''), LIVE = null;
  var IMG = {}, WC, WG, SILS = {}, BANDS = {}, RAYW, RAYT, LINES, READY = false, E, M4, HERO, CREW = {};
  var ST = window.STAGE4 = { W: W, H: H, CHX: CHX, GY: GY, DECKY: DECKY };

  ST.live = null;   // chest2: set by the plug-in: function () -> { all, ship, us, deck } (640 x 360 canvases of the fight's own living backdrop, this frame)
  ST.init = function (cb) { var names = [], n = 0;
    WC = F.canvas(W, H); WG = WC.getContext('2d'); WG.imageSmoothingEnabled = false;
    function step() { if (++n < names.length + 4) return; RAYW = F.rays('wide', 12, 0.5, 20, 560, 420, 24, true); RAYT = F.rays('thin', 28, 0.32, 34, 560, 420, 24, false); LINES = bakeLines(); C4.bake(); READY = true; cb(); }
    loadWeapons(step); ['busts_captain'].forEach(function (k) { var im = new Image(); im.onload = step; im.onerror = function () { console.error('missing ' + k); step(); }; im.src = BASE + k + '.png'; IMG[k] = im; });
    names.forEach(function (k) { var im = new Image(); im.onload = step; im.onerror = function () { console.error('missing deck-' + k); step(); }; im.src = 'deck-' + k + '.png'; IMG[k] = im; });
    (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(step, step);
    window.PEOPLE.ready(function () { E = window.DJ; M4 = window.M4; var go = function () { HERO = E.hero; (window.PEOPLE.crew || []).forEach(function (c) { CREW[c.id] = window.PEOPLE.crewmate(c.id); }); ST.crewIds = Object.keys(CREW); step(); };
      if (!document.getElementById('lab')) { var lab = F.canvas(1280, 720); lab.id = 'lab'; lab.style.display = 'none'; document.body.appendChild(lab); }
      (function wait() { if (E.ready) go(); else setTimeout(wait, 50); })(); });   // chest2: the fight page boots the engine itself
  };
  function bakeLines() { var c = F.canvas(W, H), g = c.getContext('2d'); for (var i = 0; i < 46; i++) { var a = F.hash(i, 3) * Math.PI * 2, r0 = 120 + F.hash(i, 5) * 80, r1 = 420, w = 0.012 + F.hash(i, 9) * 0.02; F.poly(g, [[320 + Math.cos(a) * r0, 180 + Math.sin(a) * r0 * 0.62], [320 + Math.cos(a - w) * r1, 180 + Math.sin(a - w) * r1], [320 + Math.cos(a + w) * r1, 180 + Math.sin(a + w) * r1]], '#fff'); } return c; }
  function sil(name, col) { var k = name + col; if (SILS[k]) return SILS[k]; var c = F.canvas(W, H), g = c.getContext('2d'); g.drawImage(LIVE.mask[name], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H); return (SILS[k] = c); }
  /* the flood sky of a rarity: flat bands with dithered joins, a bright horizon, a darker sea with glints */
  function bands(r) { if (BANDS[r]) return BANDS[r]; var f = M.RAR[r].f, c = F.canvas(W, DECKY), g = c.getContext('2d'), y, x;
    var cols = [f[0], F.mix(f[0], f[1], 0.5), f[1], F.mix(f[1], f[2], 0.4), F.mix(f[1], f[2], 0.75), f[2]], edges = [0, 34, 66, 96, 120, 140, HORIZ];
    for (var i = 0; i < 6; i++) { g.fillStyle = cols[i]; g.fillRect(0, edges[i], W, edges[i + 1] - edges[i]); if (i > 0) { g.fillStyle = cols[i - 1]; for (x = 0; x < W; x += 2) { g.fillRect(x, edges[i], 1, 1); g.fillRect(x + 1, edges[i] + 1, 1, 1); } } }
    g.fillStyle = f[3]; g.fillRect(0, HORIZ - 2, W, 2); g.fillStyle = M.RAR[r].hi; g.fillRect(0, HORIZ - 1, W, 1);
    g.fillStyle = F.mix(f[0], f[1], 0.7); g.fillRect(0, HORIZ, W, DECKY - HORIZ); g.fillStyle = f[1]; g.fillRect(0, HORIZ, W, 4);
    for (i = 0; i < 70; i++) { var gx = F.hash(i, 11) * W, gy = HORIZ + 3 + F.hash(i, 17) * (DECKY - HORIZ - 6), gw = 4 + F.hash(i, 23) * 12; g.fillStyle = F.hash(i, 31) < 0.3 ? f[3] : f[2]; g.fillRect(R(gx), R(gy), R(gw), 1); }
    return (BANDS[r] = c); }

  ST.newState = function () { return {
    t: 0, amb: 0, cam: { x: 320, y: 180, z: 2 }, shake: 0, night: 0, moon: 0, moonRed: 0, letter: 0, tint: { c: '#000000', a: 0 }, lines: 0, linesCol: '#FFFFFF', vig: 0, moonBig: 0, moonUp: 1, mono: { a: 0, c: '#C81444' }, black: 0, crack: 0, shatter: -1, shC: [320, 170], orb: 0, eclipse: 0, sun: 0, bsun: 0, vortex: 0, vz: 1, thr: 0, ice: 0, face: 0, mono2: 0,
    flood: { r: 0, prev: 0, lv: 0, prevLv: 0, wipe: 1, flat: false }, rays: { a: 0, b: 0 }, pool: 0,
    chest: { on: false, x: CHX, y: GY, lift: 0, type: 'regular', type2: null, wipe: 0, rar: 0, open: 0, gap: 0, sx: 1, sy: 1, jit: 0, aura: 0, glow: 0, sil: 0, heap: 2, bob: 0, struck: 0, beam: 0, beamW: 1, dark: 0, rot: 0, arc: 0, arcCol: '#7CC8FF' },
    cap: { h: null, x: 214, y: GY + 2, anim: 'idle', t0: 0, flip: false, vis: true, hop: 0, hold: null, holdAura: null }, crew: [], boss: { on: 0, x: 452, puff: 0, vis: false, sil: 0, fall: 0, kx: 0 },
    parts: new F.Parts(), bolts: [], sea: { wave: 0, rise: 0, mael: 0, spout: 0 }, kr: { eye: 0, ex: 204, ey: 184, arms: 0, gift: -1, giftOut: 0, sway: 0 }, wave: { u: -1 },
    weapon: { on: false, id: null, x: CHX, y: 200, len: 64, ang: 0, aura: 0, alpha: 1, sx: 1, temper: -1, heat: 0, sil: 0 }, ringFx: [], ui: {} }; };

  /* ------------------------------------------------ backdrop of one flood rung (drawn whole, or inside the wipe disc) */
  function backdrop(g, S, fr, lv) { var f = M.RAR[fr].f, amb = S.amb, i;
    g.drawImage(LIVE.all, 0, 0);   // chest2: the fight's own backdrop of this frame (sky, clouds, far ships, the moored ship, lanterns, the sea look of this sea)
    if (S.night > 0) { g.globalAlpha = 0.86 * S.night; g.fillStyle = '#060A1C'; g.fillRect(0, 0, W, DECKY); g.globalAlpha = 1; if (S.night > 0.5) { g.fillStyle = '#C8D8FF'; for (i = 0; i < 40; i++) { if (F.hash(i, 77) < 0.5 + 0.5 * Math.sin(amb / 600 + i)) g.fillRect(R(F.hash(i, 3) * W), R(F.hash(i, 5) * 120), 1, 1); } } }
    if (lv > 0 && fr > 0 && fr < 6) { g.globalAlpha = clamp(lv, 0, 1); g.drawImage(bands(fr), 0, 0); g.globalAlpha = 1; }
    if (fr === 6 && lv > 0) throne(g, S, lv);
    if (S.moon > 0) moon(g, S);
    if (fr < 6 || lv <= 0) rays(g, S, fr, lv);
    if (S.kr.eye > 0) eye(g, S);
    seaFx(g, S, fr, lv);
    var dark = Math.max(S.night * 0.9, (fr > 0 ? lv : 0) * 0.92);
    g.drawImage(LIVE.ship, 0, 0); if (dark > 0) { g.globalAlpha = clamp(dark, 0, 1); g.drawImage(sil('ship', S.night > lv ? '#04060F' : F.mix(f[0], '#000000', 0.25)), 0, LIVE.bob); g.globalAlpha = 1; }
    if (S.kr.arms > 0) arms(g, S);
    g.drawImage(LIVE.us, 0, 0); if (dark > 0) { g.globalAlpha = clamp(dark, 0, 1); g.drawImage(sil('us', S.night > lv ? '#04060F' : F.mix(f[0], '#000000', 0.25)), 0, 0); g.globalAlpha = 1; }
    g.drawImage(LIVE.deck, 0, 0);
    if (S.night > 0) { g.globalAlpha = 0.62 * S.night; g.fillStyle = '#080C22'; g.fillRect(0, RAILY, W, H - RAILY); g.globalAlpha = 1; }
    if (lv > 0 && fr > 0) { g.globalAlpha = 0.58 * lv; g.fillStyle = F.mix(f[0], f[1], 0.35); g.fillRect(0, RAILY, W, H - RAILY); g.globalAlpha = 1; }
  }
  function rays(g, S, fr, lv) { var ra = S.rays, c = S.chest, cx = c.x, cy = c.y - c.lift - 30, f = M.RAR[fr].f; if (ra.a <= 0 && ra.b <= 0) return;
    var fa = Math.floor(S.amb / 70) % 24, fb = 23 - (Math.floor(S.amb / 110) % 24);
    if (ra.a > 0) F.tinted(g, RAYW.frames[fa], f[2], cx - 280, cy - 210, ra.a * 0.85);
    if (ra.b > 0) F.tinted(g, RAYT.frames[fb], f[3], cx - 280, cy - 210, ra.b * 0.5);
    if (ra.a > 0) { g.globalAlpha = 0.35 * ra.a; F.disc(g, cx, cy, 74, f[2]); g.globalAlpha = 0.45 * ra.a; F.disc(g, cx, cy, 52, f[3]); g.globalAlpha = 1; } }
  function moon(g, S) { var b = S.moonBig || 0, up = S.moonUp === undefined ? 1 : S.moonUp, mx = R(lerp(480, S.chest.x, b)), my = R(lerp(62, 102, b) + (1 - up) * 130), rad = lerp(22, 70, b), k = rad / 22, a = S.moon, red = S.moonRed, c1 = F.mix('#E8F0FF', '#E8245A', red), c2 = F.mix('#A8B8E0', '#8A0C30', red), c3 = F.mix('#FFFFFF', '#FF6A8C', red), glow = F.mix('#5A78C8', '#FF2E63', red), i;
    g.globalAlpha = 0.14 * a; F.disc(g, mx, my, 46 * k, glow); g.globalAlpha = 0.2 * a; F.disc(g, mx, my, 34 * k, glow); g.globalAlpha = a; F.disc(g, mx, my, rad, c1);
    if (b > 0.3) { F.disc(g, mx + 5, my + 6, rad - 7, F.mix(c1, c2, 0.5)); F.disc(g, mx - 3, my - 3, rad - 9, c1); F.disc(g, mx - rad * 0.3, my - rad * 0.34, rad * 0.3, c3); F.disc(g, mx - rad * 0.26, my - rad * 0.3, rad * 0.3, c1); }
    [[6, -5, 4], [-8, 6, 6], [-3, -10, 3], [11, 8, 3], [-13, -3, 2]].forEach(function (q, j) { if (j < 3 || b > 0.3) F.disc(g, mx + q[0] * k, my + q[1] * k, q[2] * k, c2); });
    if (b > 0.3) { [[6, -5, 4], [-8, 6, 6], [11, 8, 3]].forEach(function (q) { F.disc(g, mx + q[0] * k + 2, my + q[1] * k + 2, q[2] * k - 3, F.mix(c2, '#000000', 0.25)); }); }
    g.fillStyle = c1; for (i = 0; i < 9; i++) { var w = R((26 - i * 2) * (1 + b * 2.4)) + R(Math.sin(S.amb / 400 + i) * 3); g.globalAlpha = a * (0.75 - i * 0.07) * up; g.fillRect(mx - (w >> 1), HORIZ + 4 + i * 6, w, 2); } g.globalAlpha = 1; }
  function seaFx(g, S, fr, lv) { var s = S.sea; if (s.rise > 0) { var f = M.RAR[fr].f, base = DECKY - 4, a = S.amb / 260; for (var layer = 0; layer < 3; layer++) { var pts = [[0, DECKY]], amp = (6 + layer * 5) * s.rise, lift = (14 + layer * 16) * s.rise; for (var x = 0; x <= W; x += 8) pts.push([x, base - lift - Math.sin(x / (34 - layer * 6) + a * (1 + layer * 0.4) + layer * 2) * amp - Math.sin(x / 13 + a * 2.1) * amp * 0.3]); pts.push([W, DECKY]); F.poly(g, pts, layer === 0 ? F.mix(f[0], f[1], 0.5) : layer === 1 ? f[1] : F.mix(f[1], f[2], 0.5));
          g.fillStyle = layer === 2 ? M.RAR[fr].hi : f[3]; for (x = 0; x <= W; x += 8) { if (F.hash(x, layer + (Math.floor(a * 2) | 0)) < 0.45) g.fillRect(x, R(base - lift - Math.sin(x / (34 - layer * 6) + a * (1 + layer * 0.4) + layer * 2) * amp - Math.sin(x / 13 + a * 2.1) * amp * 0.3), 5, 1); } } } }
  function maelstrom(g, S, lv) { var c = S.chest, cx = c.x, cy = 206, t = S.amb / 1000, i;
    g.fillStyle = '#060918'; g.fillRect(0, 0, W, DECKY); g.fillStyle = '#0B1026'; g.fillRect(0, 96, W, DECKY - 96);
    for (i = 9; i >= 0; i--) { var rx = (26 + i * 44) * lv, ry = rx * 0.42, col = i % 2 ? '#0B1026' : i < 3 ? '#19D3C5' : i < 6 ? '#0E7C88' : '#0A4A5E'; F.ell(g, cx, cy, rx, ry, col); }
    for (i = 0; i < 10; i++) { var rxx = (36 + i * 44) * lv, ryy = rxx * 0.42, sp = (1.9 - i * 0.14), n = 4 + (i >> 1); for (var k = 0; k < n; k++) { var a0 = t * sp + k * Math.PI * 2 / n + i * 0.7, len = 0.5 + 0.25 * Math.sin(i + k); g.fillStyle = (i + k) % 3 === 0 ? '#E8FFF9' : '#7CF0E0';
        for (var a = a0; a < a0 + len; a += 2.2 / Math.max(20, rxx)) { var px = cx + Math.cos(a) * rxx, py = cy + Math.sin(a) * ryy; if (py < DECKY && py > 40) g.fillRect(R(px), R(py), 2, (a - a0) < len * 0.5 ? 2 : 1); } } }
    g.globalAlpha = 0.5 * lv; F.ell(g, cx, cy, 30 * lv, 12 * lv, '#E8FFF9'); g.globalAlpha = 1; F.ell(g, cx, cy, 18 * lv, 7 * lv, '#E8FFF9');
    if (S.eclipse > 0) { var e = S.eclipse, ex = cx, ey = 66, er = 34 * e, fa = S.amb / 1400; for (i = 0; i < 12; i++) { var an = fa * (i % 2 ? 1 : -0.7) + i * Math.PI / 6, flr = er + (i % 3 === 0 ? 46 : 26) * e * (0.8 + 0.2 * Math.sin(S.amb / 300 + i)); F.poly(g, [[ex + Math.cos(an - 0.16) * er, ey + Math.sin(an - 0.16) * er], [ex + Math.cos(an) * flr, ey + Math.sin(an) * flr], [ex + Math.cos(an + 0.16) * er, ey + Math.sin(an + 0.16) * er]], i % 2 ? '#0E7C88' : '#19D3C5'); }
      g.globalAlpha = 0.25; F.disc(g, ex, ey, er + 16, '#19D3C5'); g.globalAlpha = 1; F.disc(g, ex, ey, er + 7, '#19D3C5'); F.disc(g, ex, ey, er + 3, '#E8FFF9'); F.disc(g, ex, ey, er, '#04060F'); g.fillStyle = '#FFFFFF'; g.fillRect(R(ex + er * 0.7), R(ey - er * 0.72), 3, 3); g.fillRect(R(ex + er * 0.7) - 2, R(ey - er * 0.72) + 1, 7, 1); g.fillRect(R(ex + er * 0.7) + 1, R(ey - er * 0.72) - 2, 1, 7); }
    if (S.sea.spout > 0) { var hgt = (cy - (c.y - c.lift) + 4) * S.sea.spout, w0 = 30; for (var y = 0; y < hgt; y += 2) { var u = y / Math.max(1, hgt), ww = w0 * (0.62 + 0.38 * Math.abs(Math.sin(u * 3 + t * 5))) + (u < 0.15 ? (0.15 - u) * 120 : 0); g.fillStyle = '#0E7C88'; g.fillRect(R(cx - ww), R(cy - y), R(ww * 2), 2); g.fillStyle = '#19D3C5'; g.fillRect(R(cx - ww * 0.7), R(cy - y), R(ww * 1.4), 2); g.fillStyle = '#E8FFF9'; g.fillRect(R(cx - ww * 0.3 + Math.sin(y / 5 - t * 9) * ww * 0.25), R(cy - y), 3, 2); g.fillRect(R(cx + ww * 0.45 + Math.sin(y / 4 - t * 7) * 3), R(cy - y), 2, 2); } } }

  /* ------------------------------------------------ the kraken: one eye in the black water, arms that rise around the ship, the arm that brings the gift */
  function eye(g, S) { var k = S.kr, o = clamp(k.eye, 0, 1), ex = k.ex, ey = k.ey, rx = 54, ry = Math.max(1, 21 * o);
    g.globalAlpha = 0.16 * o; F.ell(g, ex, ey, rx + 40, ry + 22, '#19D3C5'); g.globalAlpha = 0.22 * o; F.ell(g, ex, ey, rx + 22, ry + 12, '#19D3C5'); g.globalAlpha = 0.4 * o; F.ell(g, ex, ey, rx + 8, ry + 5, '#19D3C5'); g.globalAlpha = 1;
    F.ell(g, ex, ey, rx, ry, '#04141C'); F.ell(g, ex, ey, rx - 3, Math.max(1, ry - 2), '#19D3C5'); F.ell(g, ex, ey, rx - 12, Math.max(1, ry - 3), '#7CF0E0'); F.ell(g, ex, ey, 22, Math.max(1, ry - 4), '#0E7C88');
    var look = R(Math.sin(S.amb / 900) * 3 - 8 * (k.look || 0)); F.ell(g, ex + look, ey, 5 + 2 * (1 - o), Math.max(1, ry - 3), '#04060F'); if (o > 0.6) { g.fillStyle = '#E8FFF9'; g.fillRect(ex + look - 12, ey - R(ry * 0.5), 5, 3); g.fillRect(ex + look - 15, ey - R(ry * 0.5) + 3, 2, 2); }
    g.fillStyle = '#19D3C5'; for (var i = 0; i < 12; i++) { var u = i / 11, xx = ex - 150 + u * 300, yy = ey + 16 + Math.sin(u * 7 + S.amb / 700) * 5; if (F.hash(i, Math.floor(S.amb / 240)) < o) g.fillRect(R(xx), R(yy), 2, 1); } }
  function armPts(x0, hgt, lean, curl, ph, rise, t) { var pts = [], n = 16, sw = Math.sin(t / 900 + ph) * 6; for (var i = 0; i <= n; i++) { var s = i / n, y = DECKY + 8 - hgt * rise * s, x = x0 + lean * s * s * rise + sw * s * s + Math.sin(s * 3 + ph + t / 1300) * 5 * s; if (s > 0.7) { var q = (s - 0.7) / 0.3, a = q * q * 3.6 * curl; x += Math.sin(a) * 16 * (curl > 0 ? 1 : -1) * Math.abs(curl) * q; y += (1 - Math.cos(a)) * 14 * q; } pts.push([x, y]); } return pts; }
  function drawArm(g, pts, r0, r1, t, seed) { F.tube(g, pts, r0 + 1.2, r1 + 1.2, '#1E0620'); F.tube(g, pts, r0, r1, '#6A1658'); var hi = pts.map(function (p) { return [p[0] - r0 * 0.3, p[1] - 1]; }); F.tube(g, hi, r0 * 0.5, r1 * 0.4, '#A82A80');
    for (var i = 2; i < pts.length - 1; i++) { var u = i / (pts.length - 1), r = lerp(r0, r1, u), on = F.hash(seed + i, Math.floor(t / 300)) < 0.82; g.fillStyle = on ? '#19D3C5' : '#0E7C88'; var sx = R(pts[i][0] + r * 0.45), sy = R(pts[i][1]); g.fillRect(sx, sy, r > 4 ? 2 : 1, r > 4 ? 2 : 1); if (on && r > 5) { g.fillStyle = '#E8FFF9'; g.fillRect(sx, sy, 1, 1); } } }
  var ARMS = [[44, 150, 20, 1, 0.3, 9], [118, 112, -14, -1, 1.7, 6.5], [236, 96, 12, 1, 3.1, 5.5], [520, 128, -18, -1, 4.2, 7.5], [598, 164, -30, -1, 5.5, 10], [170, 74, 10, 1, 0.9, 4.5], [560, 86, 8, 1, 2.4, 5]];
  function arms(g, S) { var k = S.kr; ARMS.forEach(function (a, i) { var rise = clamp(k.arms * 1.5 - i * 0.07, 0, 1); if (rise <= 0.02) return; var pts = armPts(a[0], a[1], a[2], a[3], a[4], F.eo(rise), S.amb); drawArm(g, pts, a[5], 1.4, S.amb, i * 17); }); }
  /* the gift arm: u 0..1 = rise out of the sea holding the chest high, then lower it to the deck; out 0..1 = let go and slide back */
  ST.giftPos = function (S) { var u = clamp(S.kr.gift, 0, 1), c = S.chest; var p; if (u < 0.45) { var q = F.eo(u / 0.45); p = [lerp(470, 400, q), lerp(250, 188, q)]; } else { var q2 = F.eio((u - 0.45) / 0.55); p = [lerp(400, CHX, q2), lerp(188, GY, q2) - Math.sin(q2 * Math.PI) * 10]; } return p; };
  function giftArm(g, S, front) { var k = S.kr; if (k.gift < 0) return; var out = clamp(k.giftOut, 0, 1), tip = ST.giftPos(S), bx = 486, by = DECKY + 6;
    if (out > 0) { tip = [lerp(tip[0], 500, F.ei(out)), lerp(tip[1] - 30, 260, F.ei(out))]; }
    var hold = out > 0 ? 0 : 1, tx = tip[0], ty = tip[1] - (hold ? 24 : 0), mid = [lerp(bx, tx, 0.5) + 46 * (1 - out), Math.min(by, ty) - 46 * (1 - out) - 10];
    var base = F.spline([[bx + 6, by + 30], [bx, by], mid, [tx + 44, ty - 6], [tx + 36, ty + 22 * hold], [tx - 4, ty + 34 * hold + 4], [tx - 40, ty + 20 * hold], [tx - 44, ty - 14 * hold], [tx - 30, ty - 24 * hold]], 5);
    if (!front) { drawArm(g, base, 10, 3, S.amb, 99); g.drawImage(LIVE.deck, bx - 30, RAILY, 60, DECKY - RAILY + 2, bx - 30, RAILY, 60, DECKY - RAILY + 2); if (S.night > 0) { g.globalAlpha = 0.62 * S.night; g.fillStyle = '#080C22'; g.fillRect(bx - 30, RAILY, 60, DECKY - RAILY + 2); g.globalAlpha = 1; } var n = base.length, cut = Math.floor(n * 0.2); drawArm(g, base.slice(cut), lerp(10, 3, cut / n), 3, S.amb, 99); }
    else if (hold) { var n2 = base.length, c0 = Math.floor(n2 * 0.56), c1 = Math.floor(n2 * 0.8); drawArm(g, base.slice(c0, c1), lerp(10, 3, c0 / n2), lerp(10, 3, c1 / n2), S.amb, 99); } }

  /* ------------------------------------------------ the chest with its light */
  function chestXY(S) { var c = S.chest, jx = c.jit ? R((F.hash(Math.floor(S.t / 34), 7) - 0.5) * 2 * c.jit) : 0, jy = c.jit ? R((F.hash(Math.floor(S.t / 34), 13) - 0.5) * c.jit) : 0, bob = c.bob ? R(Math.sin(S.amb / 420) * c.bob) : 0; return [c.x + jx, c.y - R(c.lift) + bob + jy]; }
  function chestBack(g, S) { var c = S.chest; if (!c.on) return; var f = M.RAR[c.rar].f, hi = M.RAR[c.rar].hi, p = chestXY(S), x = p[0], y = p[1], cy = y - 30;
    var sw = 46 - Math.min(18, c.lift * 0.5); g.globalAlpha = 0.34; F.ell(g, c.x, c.y + 1, sw, 5, '#0A0612'); g.globalAlpha = 1;
    if (S.pool > 0) { g.globalAlpha = 0.16 * S.pool; F.ell(g, c.x, c.y + 6, 150, 30, f[3]); g.globalAlpha = 0.2 * S.pool; F.ell(g, c.x, c.y + 4, 104, 20, f[3]); g.globalAlpha = 0.26 * S.pool; F.ell(g, c.x, c.y + 3, 64, 11, hi); g.globalAlpha = 1; }
    if (c.glow > 0) { var pul = 1 + 0.06 * Math.sin(S.amb / 230); g.globalAlpha = 0.16 * c.glow; F.disc(g, x, cy, 78 * pul, f[3]); g.globalAlpha = 0.22 * c.glow; F.disc(g, x, cy, 60 * pul, f[3]); g.globalAlpha = 0.3 * c.glow; F.disc(g, x, cy, 44 * pul, hi); g.globalAlpha = 1; }
    if (c.beam > 0) { var bw = 30 * c.beamW, top = cy - 260, a = c.beam; g.globalAlpha = 0.3 * a; F.poly(g, [[x - bw - 8, y - 40], [x + bw + 8, y - 40], [x + bw * 2.6 + 30, top], [x - bw * 2.6 - 30, top]], f[2]); g.globalAlpha = 0.5 * a; F.poly(g, [[x - bw, y - 40], [x + bw, y - 40], [x + bw * 1.9, top], [x - bw * 1.9, top]], f[3]); g.globalAlpha = 0.8 * a; F.poly(g, [[x - bw * 0.45, y - 40], [x + bw * 0.45, y - 40], [x + bw * 0.8, top], [x - bw * 0.8, top]], hi); g.globalAlpha = 1; } }
  function chestDraw(g, S) { var c = S.chest; if (!c.on) return; var p = chestXY(S), x = p[0], y = p[1], rc = M.RAR[c.rar], o = { open: c.open >= 1 ? 1 : 0, gap: c.gap, rar: c.rar, sx: c.sx, sy: c.sy, heap: c.heap, gapCol: rc.hi }, i;
    if (c.aura > 0) { var n = Math.min(3, Math.ceil(c.aura)), cols = [rc.f[3], rc.f[2], rc.f[1]]; for (i = n; i >= 1; i--) { var d = i + (i === n && (Math.floor(S.amb / 160) % 2) ? 1 : 0), so = { open: o.open, gap: c.gap, sx: c.sx, sy: c.sy, sil: cols[i - 1] }; [[-d, 0], [d, 0], [0, -d], [0, d], [-d + 1, -d + 1], [d - 1, -d + 1], [-d + 1, d - 1], [d - 1, d - 1]].forEach(function (q) { C4.draw(g, c.type, x + q[0], y + q[1], so); }); } }
    if (c.sil > 0) { var ws = { open: o.open, gap: c.gap, sx: c.sx, sy: c.sy, sil: '#FFFFFF' }; [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { C4.draw(g, c.type, x + q[0], y + q[1], ws); }); }
    if (o.open) o.inside = function (gg, cx, seam) { gg.fillStyle = rc.f[2]; gg.fillRect(cx - 33, seam - 30, 66, 30); gg.fillStyle = rc.f[3]; gg.fillRect(cx - 27, seam - 26, 54, 26); gg.fillStyle = rc.hi; gg.fillRect(cx - 17, seam - 20, 34, 20); };
    C4.draw(g, c.type, x, y, o);
    if (c.type2 && c.wipe > 0) { var hh = 100, wy = R(y - hh * c.wipe); g.save(); g.beginPath(); g.rect(x - 90, wy, 180, y - wy + 8); g.clip(); o.rar = c.rar; C4.draw(g, c.type2, x, y, o); g.restore(); if (c.wipe < 1) { g.fillStyle = '#FFFFFF'; g.fillRect(x - 46, wy - 1, 92, 2); g.fillStyle = '#FFF6B0'; g.fillRect(x - 52, wy + 1, 104, 1); } }
    if (c.dark > 0) { g.globalAlpha = c.dark; C4.draw(g, c.type, x, y, { open: o.open, gap: c.gap, sx: c.sx, sy: c.sy, sil: '#04060F' }); g.globalAlpha = 1; }
    // the heart's own glint: a small + that breathes
    if (!c.dark) { var hy = y - C4.heartY, ph = Math.floor(S.amb / 140) % 6; if (ph < 2 && c.rar > 0) F.spark(g, x - 3, hy - 3, ph === 0 ? 2 : 1, rc.hi, '#FFFFFF'); }
    var arcN = c.struck > 0 ? 2 + Math.floor(c.struck * 2) : (c.arc || 0), arcC = c.struck > 0 ? '#7CC8FF' : c.arcCol; if (arcN > 0) { for (i = 0; i < arcN; i++) { var seed = Math.floor(S.amb / 90) * 13 + i * 7, a0 = F.hash(seed, 1) * Math.PI * 2, r0 = 40 + F.hash(seed, 2) * 12, a1 = a0 + 0.5 + F.hash(seed, 3) * 0.6; var pts = F.boltPts(x + Math.cos(a0) * r0, y - 30 + Math.sin(a0) * r0 * 0.8, x + Math.cos(a1) * (r0 + 6), y - 30 + Math.sin(a1) * (r0 + 6) * 0.8, seed, 5); F.bolt(g, pts, 2, arcC, null); F.bolt(g, pts, 1, '#FFFFFF', null); } } }
  /* orbiters: small lights that circle the chest on a flat ellipse (EPIC and up); drawn behind, then in front */
  function orbs(g, S, front) { var n = S.orb | 0; if (n <= 0 || !S.chest.on) return; var c = S.chest, p = chestXY(S), rc = M.RAR[c.rar], t = S.amb / 620; for (var i = 0; i < n; i++) { var a = t * (1 + (i % 2) * 0.25) + i * Math.PI * 2 / n, sn = Math.sin(a); if ((sn > 0) !== front) continue; var x = p[0] + Math.cos(a) * 62, y = p[1] - 32 + sn * 15 + Math.cos(a * 2 + i) * 3; for (var k = 3; k >= 1; k--) { var a2 = a - k * 0.13; g.fillStyle = k === 3 ? rc.f[2] : rc.c; g.fillRect(R(p[0] + Math.cos(a2) * 62), R(p[1] - 32 + Math.sin(a2) * 15 + Math.cos(a2 * 2 + i) * 3), k === 1 ? 2 : 1, k === 1 ? 2 : 1); } F.spark(g, x, y, 2, rc.hi, '#FFFFFF'); } }

  /* ------------------------------------------------ the weapon (m4 raster, grip-relative) */
  /* ---- weapons v2: the army's sprites (army/w1 and army/w2, the lead's mixed set), drawn 1 art px = 1 world px, tip UP in the file.
     The fill mask's R channel is THE TEMPER ORDER (1..255 from the guard to the tip; 0 = grip, never darkened). ---- */
  var WPN = {}, WR = new Map(), GRIP = { common: [9, 54], uncommon: [11, 43], rare: [11, 57], epic: [16, 54], legendary: [14, 47], mythical: [15, 57], calamity: [12, 53] };
  function loadWeapons(done) { var ids = M.WEAPON, n = 0; ids.forEach(function (id) { var w = WPN[id] = { id: id }, k = 0; function one() { if (++k < 2) return; prepWeapon(w); if (++n === ids.length) done(); }
    w.im = new Image(); w.im.onload = one; w.im.onerror = function () { console.error('missing weapon ' + id); one(); }; w.im.src = BASE + 'weapons/' + id + '.png';
    w.fm = new Image(); w.fm.onload = one; w.fm.onerror = function () { console.error('missing fill ' + id); one(); }; w.fm.src = BASE + 'weapons/' + id + '-fill.png'; }); }
  function prepWeapon(w) { var W0 = w.im.width, H0 = w.im.height, c = F.canvas(W0, H0), g = c.getContext('2d', { willReadFrequently: true }), x, y, i; g.drawImage(w.im, 0, 0); var d = g.getImageData(0, 0, W0, H0).data; g.clearRect(0, 0, W0, H0); g.drawImage(w.fm, 0, 0); var m = g.getImageData(0, 0, W0, H0).data;
    var x0 = W0, y0 = H0, x1 = 0, y1 = 0, ord = new Uint8Array(W0 * H0), sy = new Float32Array(256), sn = new Float32Array(256);
    for (y = 0; y < H0; y++) for (x = 0; x < W0; x++) { i = y * W0 + x; if (d[i * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; var o = m[i * 4 + 3] > 40 ? m[i * 4] : 0; ord[i] = o; sy[o] += y; sn[o]++; } }
    var oy = new Float32Array(256), lastY = y1; for (i = 1; i < 256; i++) { if (sn[i]) lastY = sy[i] / sn[i]; oy[i] = lastY; } oy[0] = oy[1];
    w.w = W0; w.h = H0; w.px = d; w.ord = ord; w.oy = oy; w.bb = { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }; w.gx = GRIP[w.id][0]; w.gy = GRIP[w.id][1]; w.L = w.gy - y0;
    w.tc = F.canvas(W0, H0); w.tg = w.tc.getContext('2d'); w.tid = w.tg.createImageData(W0, H0); w.tkey = ''; }
  function wdef(id) { return WPN[id] || null; }
  ST.wdef = wdef;
  function q64(a) { return R(a / 5.625) * 5.625; }
  /* the sprite turned about its grip (nearest neighbour, cached); col = a flat silhouette of it */
  function wr(w, ang, col) { var key = w.id + '|' + ang + '|' + (col || ''), r = WR.get(key); if (r) return r; var bb = w.bb, mr = 0; [[bb.x0, bb.y0], [bb.x1 + 1, bb.y0], [bb.x0, bb.y1 + 1], [bb.x1 + 1, bb.y1 + 1]].forEach(function (q) { mr = Math.max(mr, Math.hypot(q[0] - w.gx, q[1] - w.gy)); });
    var D = 2 * Math.ceil(mr) + 6, c = F.canvas(D, D), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(D / 2, D / 2); g.rotate(ang * Math.PI / 180); g.drawImage(w.im, -w.gx, -w.gy); g.setTransform(1, 0, 0, 1, 0, 0);
    if (col) { g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, D, D); } r = { c: c, ox: D / 2, oy: D / 2 }; WR.set(key, r); return r; }
  /* centred at (x, y) = the middle of grip -> tip; ang degrees (0 = tip up, 90 = tip to the right) */
  function weaponAt(g, id, len, x, y, ang, aura, alpha, sx, tp) { var d = wdef(id); if (!d) return; ang = q64(ang); var a = ang * Math.PI / 180, gx = x - 0.5 * d.L * Math.sin(a), gy = y + 0.5 * d.L * Math.cos(a); weaponGrip(g, d, gx, gy, ang, aura, alpha, sx, tp); }
  /* THE TEMPER picture of a weapon: behind the front its true colours, ahead of it the same sprite darkened 74 % toward ink, the front a two-step hot band. Nothing is tinted. */
  function temperCanvas(w, u, heat) { var thr = R(clamp(u, 0, 1) * 255), key = thr + (heat > 0 ? 'h' : 'c'); if (w.tkey === key) return w.tc; var d = w.px, o = w.tid.data, ord = w.ord, n = w.w * w.h, i, q, v;
    for (i = 0; i < n; i++) { q = i * 4; if (d[q + 3] <= 40) { o[q + 3] = 0; continue; } v = ord[i]; o[q + 3] = 255;
      if (v === 0 || v <= thr) { o[q] = d[q]; o[q + 1] = d[q + 1]; o[q + 2] = d[q + 2]; }
      else if (heat > 0 && v <= thr + 5) { o[q] = 255; o[q + 1] = 244; o[q + 2] = 216; }
      else if (heat > 0 && v <= thr + 11) { o[q] = 255; o[q + 1] = 176; o[q + 2] = 96; }
      else { o[q] = R(d[q] * 0.26 + 22 * 0.74); o[q + 1] = R(d[q + 1] * 0.26 + 20 * 0.74); o[q + 2] = R(d[q + 2] * 0.26 + 40 * 0.74); } }
    w.tg.putImageData(w.tid, 0, 0); w.tkey = key; return w.tc; }
  function weaponGrip(g, d, gx, gy, ang, aura, alpha, sx, tp) { if (!d) return; sx = sx || 1; gx = R(gx); gy = R(gy); g.save(); g.globalAlpha = alpha === undefined ? 1 : alpha; g.imageSmoothingEnabled = false;
    if (tp && tp.u >= 0) { var tc = temperCanvas(d, tp.u, tp.heat), bb = d.bb; g.translate(gx, gy); g.scale(sx, 1); g.rotate(Math.PI / 2); g.drawImage(tc, -d.gx, -d.gy); g.restore();
      tp.x0 = gx - (bb.y1 - d.gy); tp.w = bb.h; tp.y0 = gy + (bb.x0 - d.gx); tp.h = bb.w; tp.fx = gx + (d.gy - d.oy[R(clamp(tp.u, 0, 1) * 255)]); tp.fy = gy + ((bb.x0 + bb.x1) / 2 - d.gx); return; }
    var r = wr(d, ang), x0 = R(gx - r.ox * sx), y0 = gy - r.oy, w = R(r.c.width * sx), h = r.c.height;
    if (aura) { (Array.isArray(aura) ? aura : [aura]).forEach(function (col, i, arr) { var s = wr(d, ang, col), o = arr.length - i; [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, o], [-o, o], [o, -o]].forEach(function (v) { g.drawImage(s.c, x0 + v[0], y0 + v[1], w, h); }); }); }
    g.drawImage(r.c, x0, y0, w, h); g.restore(); }
  ST.weaponAt = weaponAt;
  /* the tight box of a weapon drawn centred at (0,0): { w, h, dx, dy } (dx, dy = box centre relative to the weapon's centre) */
  ST.weaponBox = function (id, len, ang) { var d = wdef(id); if (!d) return { w: 50, h: 10, dx: 0, dy: 0 }; var a = q64(ang) * Math.PI / 180, bb = d.bb, ca = Math.cos(a), sa = Math.sin(a), xs = [], ys = [];
    [[bb.x0, bb.y0], [bb.x1 + 1, bb.y0], [bb.x0, bb.y1 + 1], [bb.x1 + 1, bb.y1 + 1]].forEach(function (q) { var dx = q[0] - d.gx, dy = q[1] - d.gy; xs.push(dx * ca - dy * sa); ys.push(dx * sa + dy * ca); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys); return { w: x1 - x0, h: y1 - y0, dx: (x0 + x1) / 2 - 0.5 * d.L * sa, dy: (y0 + y1) / 2 + 0.5 * d.L * ca }; };
  ST.warmWeapon = function () {};

  /* ------------------------------------------------ actors */
  function capSpr(anim, tick, nw) { return nw ? E.spr(HERO, anim, tick, false, '#010101', '', 1) : E.spr(HERO, anim, tick, false, E.TRAIL, ''); }
  function gripOf(anim, tick) { return M4.grip(anim, tick, false) || M4.grip('idle', 0, false) || { dx: 8, dy: -30, ang: 40 }; }
  function actorTick(S, a) { var n = window.PEOPLE.len(a.h || HERO, a.anim), tk = Math.floor((S.t - a.t0) / 100); if (a.anim === 'idle' || a.loop) return ((tk % n) + n) % n; return clamp(tk, 0, n - 1); }
  function drawCap(g, S) { var a = S.cap; if (!a.vis) return; var tk = actorTick(S, a), y = a.y - R(a.hop), x = R(a.x);
    if (a.hold) { var gr = gripOf(a.anim, tk), d = wdef(a.hold), ang = q64(a.holdAng === undefined ? gr.ang : a.holdAng), hx = x + gr.dx * (a.flip ? -1 : 1), hy = y + gr.dy; weaponGrip(g, d, hx, hy, ang, a.holdAura); }
    var s = capSpr(a.anim, tk, !!a.hold); if (a.flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(s, 0, 0, 200, 150, -100, y - 130, 200, 150); g.restore(); } else g.drawImage(s, 0, 0, 200, 150, x - 100, y - 130, 200, 150); }
  function drawCrew(g, S) { S.crew.forEach(function (a) { if (!a.vis) return; var h = CREW[a.id]; if (!h) return; a.h = h; window.PEOPLE.draw(g, h, R(a.x), a.y - R(a.hop || 0), { size: 'stage', anim: a.anim, tick: actorTick(S, a), flip: a.flip, noAura: true }); }); }
  ST.bust = function (g, who, x, y, k) { var h = who === 'cap' ? HERO : CREW[who]; if (!h) return; var c = ST._bust || (ST._bust = {}), key = who; if (!c[key]) { var b = F.canvas(28, 28); window.PEOPLE.draw(b.getContext('2d'), h, 0, 0, { size: 'bust' }); c[key] = b; } g.imageSmoothingEnabled = false; g.drawImage(c[key], 0, 0, 28, 28, R(x), R(y), 28 * k, 28 * k); };

  /* ---- v2 set pieces. Each is one dominant picture, redrawn here in this page's flat stepped style after an army piece (credits in NOTES.md) ---- */
  /* THE HARBOUR WARDEN (cut out of boss1/rest.png): he takes the last hit, tips over backwards and is gone */
  function warden(g, S) { var b = S.boss, im = IMG.warden; if (!im || !im.width) return; var u = clamp(b.fall, 0, 1), x = R(b.x + b.kx), y = GY + 2; g.save(); g.translate(x, y); g.rotate(F.ei(u) * 1.45); g.imageSmoothingEnabled = false;
    if (b.sil > 0) { [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(function (v) { g.drawImage(wardenSil('#FFFFFF'), -34 + v[0], -91 + v[1]); }); g.drawImage(wardenSil('#12020A'), -34, -91); } else g.drawImage(im, -34, -91); g.restore(); }
  function wardenSil(col) { var k = 'warden' + col; if (SILS[k]) return SILS[k]; var im = IMG.warden, c = F.canvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return (SILS[k] = c); }
  /* LEGENDARY (after army/a08): the speed lines become the rays of a full-frame sunburst; the chest alone on gold */
  function sunburst(g, S) { var c = S.chest, cx = c.x, cy = c.y - c.lift - 30, rad = S.sun * 780, n = 20, a0 = S.amb / 2600, i; g.save(); g.beginPath(); g.arc(cx, cy, rad, 0, 6.2832); g.clip();
    var sc = S.sunCol || ['#E09A10', '#FFD23C', '#FFF0A0', '#F2B01E', '#FFFBD0', '#7A4206']; g.fillStyle = sc[0]; g.fillRect(0, 0, W, H); for (i = 0; i < n; i += 2) { var a = a0 + i * 6.2832 / n, b = a + 6.2832 / n; F.poly(g, [[cx, cy], [cx + Math.cos(a) * 800, cy + Math.sin(a) * 800], [cx + Math.cos(b) * 800, cy + Math.sin(b) * 800]], sc[1]); }
    for (i = 0; i < n; i += 2) { var a2 = a0 + (i + 0.36) * 6.2832 / n, b2 = a2 + 0.28 * 6.2832 / n; F.poly(g, [[cx, cy], [cx + Math.cos(a2) * 800, cy + Math.sin(a2) * 800], [cx + Math.cos(b2) * 800, cy + Math.sin(b2) * 800]], sc[2]); }
    g.restore(); F.disc(g, cx, cy, Math.min(rad, 96), sc[3]); F.disc(g, cx, cy, Math.min(rad, 74), sc[1]); F.disc(g, cx, cy, Math.min(rad, 52), sc[2]);
    if (S.sun < 1) { F.ring(g, cx, cy, rad, 4, sc[4]); F.ring(g, cx, cy, rad - 5, 2, sc[5]); } }
  /* MYTHICAL (after army/b03, the idea first seen in a07): a black sun eats the gold one; the world is black shapes on crimson and the chest is the only thing left in colour */
  function blackSun(g, S) { var c = S.chest, cx = c.x, cy = c.y - c.lift - 30, t = S.amb, pr = Math.sin(t / 170), i, a, rad = 98;
    g.fillStyle = '#E01A50'; g.fillRect(0, 0, W, H); g.fillStyle = '#C81444'; g.fillRect(0, 0, W, 132); g.fillStyle = '#A00E36'; g.fillRect(0, 0, W, 112);
    for (i = 0; i < 3; i++) { g.fillStyle = '#C81444'; g.fillRect(0, 134 + i * 4, W, 2 - (i > 1 ? 1 : 0)); g.fillStyle = '#A00E36'; g.fillRect(0, 114 + i * 4, W, 2 - (i > 1 ? 1 : 0)); }
    g.drawImage(sil('ship', '#0A0206'), 0, 0); g.drawImage(sil('us', '#0A0206'), 0, 0); g.drawImage(sil('deck', '#7A0A2A'), 0, 0); g.fillStyle = '#0A0206'; g.fillRect(0, RAILY, W, 3); g.fillRect(0, DECKY - 2, W, 3); for (i = 0; i < 6; i++) { g.fillStyle = '#5E0820'; g.fillRect(0, 300 + i * 10, W, 2 + i); }
    for (i = 0; i < 20; i++) { a = t / 3600 + i * 6.2832 / 20; var lg = i % 2 === 0, r1 = rad + (lg ? 62 + pr * 5 : 30 - pr * 3), wd = lg ? 0.05 : 0.04; F.poly(g, [[cx + Math.cos(a - wd) * (rad + 6), cy + Math.sin(a - wd) * (rad + 6)], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a + wd) * (rad + 6), cy + Math.sin(a + wd) * (rad + 6)]], lg ? '#FFD0DC' : '#FF8AA8'); }
    F.ring(g, cx, cy, rad + 18 + pr * 2, 1, '#FF8AA8'); F.ring(g, cx, cy, rad + 5, 5, '#FFFFFF'); F.ring(g, cx, cy, rad + 1, 2, '#FFD0DC'); F.disc(g, cx, cy, rad, '#0A0206');
    F.ring(g, cx, cy, rad - 8 - pr, 1, '#5E0820'); F.ring(g, cx, cy, 70 + pr * 2, 1, '#3A0614');
    g.fillStyle = '#C81444'; for (i = 0; i < 16; i++) { var ma = F.hash(i, 31) * 6.2832 + t / 2400, mr = 46 + F.hash(i, 37) * 34; if (F.hash(i, Math.floor(t / 240)) < 0.7) g.fillRect(R(cx + Math.cos(ma) * mr), R(cy + Math.sin(ma) * mr * 0.9), 1, 1); } }
  /* THE BREAK (after army/b06 and the dive of army/f3): behind the broken black there is no deck any more, only the throat of a teal vortex, and we fall into it */
  function vortex(g, S) { var cx = 320, cy = 180, z = S.vz, t = S.amb / 1000, k, i; g.fillStyle = '#060918'; g.fillRect(0, 0, W, H);
    for (i = 7; i >= 0; i--) { var rr = (30 + i * 46) * (0.6 + 0.4 * z); if (rr > 700) continue; F.disc(g, cx, cy, rr, i % 2 ? '#0B1026' : '#0A2A44'); }
    for (k = 0; k < 4; k++) { var prev = null; for (i = 0; i <= 34; i++) { var a = k * 1.5708 + i * 0.2 + t * (3.4 + z * 0.25), r = 5 * Math.exp(i * 0.135) * z, wd = r * 0.3, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86, cx + Math.cos(a) * (r + wd), cy + Math.sin(a) * (r + wd) * 0.86];
        if (prev && r < 900) { F.poly(g, [[prev[0], prev[1]], [p[0], p[1]], [p[2], p[3]], [prev[2], prev[3]]], i < 6 ? '#E8FFF9' : i < 14 ? '#19D3C5' : i < 24 ? '#0E7C88' : '#0A4A5E'); if (i > 4 && i % 3 === 0) F.poly(g, [[prev[0], prev[1]], [p[0], p[1]], [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2]], '#7CF0E0'); } prev = p; } }
    var er = 6 * z + (S.veye || 0); F.disc(g, cx, cy, er, '#020308'); if (er < 420) { F.ring(g, cx, cy, er + 2, 2, '#E8FFF9'); if (er > 30) F.ring(g, cx, cy, er + 7, 1, '#19D3C5'); }
    var ck = S.vchest, wob = S.vwob || 0; if (ck > 0.05) C4.draw(g, S.chest.type, cx + R(Math.sin(t * 9) * wob), cy + 31 * ck + R(Math.cos(t * 7) * wob * 0.6), { rar: 6, k: ck }); }
  /* CALAMITY ARRIVAL (after army/b08): the sea has stood up around the ship; two breakers curl over the chest like the back and arms of a throne, and FREEZE.
     The two pictures (water, ice) are baked once. */
  var THR = {};
  function throneImg(ice) { var key = ice ? 'i' : 'w'; if (THR[key]) return THR[key];
    var half = F.canvas(330, H), g = half.getContext('2d'), T = ice ? ['#0E6C7C', '#14A0A4', '#19D3C5', '#E8FFF9', '#0A4A5E'] : ['#0A3A54', '#0E5C74', '#128A98', '#7CF0E0', '#072A40'], i;
    var O = [[-6, 236], [-6, 58], [30, 34], [78, 16], [130, 10], [178, 18], [214, 38], [236, 66], [242, 96], [232, 120], [216, 128], [222, 108], [214, 86], [196, 68], [172, 60], [150, 66], [134, 84], [126, 110], [128, 144], [140, 180], [160, 210], [182, 236]];
    /* a second, farther wave behind (one tone), then the body */
    F.poly(g, O.map(function (p) { return [-6 + (p[0] + 6) * 0.86 - 34, 236 + (p[1] - 236) * 1.22]; }), T[4]);
    F.poly(g, O, T[0]);
    /* the lit back of the wave, and the foam cap on its edge */
    F.poly(g, [[-6, 58], [30, 34], [78, 16], [130, 10], [178, 18], [214, 38], [236, 66], [242, 96], [232, 120], [224, 112], [229, 94], [223, 72], [203, 50], [174, 33], [130, 25], [80, 31], [36, 49], [-6, 76]], T[1]);
    F.poly(g, [[-6, 58], [30, 34], [78, 16], [130, 10], [178, 18], [214, 38], [236, 66], [242, 96], [232, 120], [228, 116], [236, 95], [231, 68], [210, 43], [176, 24], [130, 16], [80, 22], [32, 40], [-6, 64]], T[3]);
    /* the foam claws of the lip */
    [[[240, 90], [252, 108], [238, 104]], [[236, 112], [244, 134], [229, 121]], [[222, 124], [222, 144], [213, 127]], [[236, 62], [250, 66], [240, 76]], [[214, 36], [228, 34], [224, 48]]].forEach(function (q) { F.poly(g, q, T[3]); });
    /* the inside of the barrel: a brighter face, then the flow lines */
    F.poly(g, [[214, 86], [196, 68], [172, 60], [150, 66], [134, 84], [126, 110], [128, 144], [140, 180], [160, 210], [182, 236], [166, 236], [144, 212], [124, 182], [112, 146], [110, 108], [120, 78], [142, 55], [172, 48], [200, 56], [220, 78]], T[2]);
    [[24, T[1]], [42, T[1]], [62, T[4]], [84, T[4]]].forEach(function (q, n) { var prev = null; [[214, 86], [196, 68], [172, 60], [150, 66], [134, 84], [126, 110], [128, 144], [140, 180], [160, 210], [182, 236]].forEach(function (p, k) { var d = q[0], x = p[0] - d * (k < 3 ? 0.5 : 1), y = p[1] - d * (k < 4 ? 0.8 : 0.1); if (k < 1 + n) { prev = null; return; } if (prev && (k + n) % 4 !== 0) F.line(g, prev[0], prev[1], x, y, ice ? 1 : 2, q[1]); prev = [x, y]; }); });
    if (ice) { /* frozen: icicles under the lip, hard facets, frost sparkles */
      [[152, 67, 14], [160, 64, 22], [168, 62, 10], [176, 61, 26], [184, 64, 12], [192, 67, 20], [200, 72, 9], [207, 79, 16], [213, 86, 8], [218, 127, 16], [226, 122, 9], [136, 84, 10], [143, 73, 7]].forEach(function (q) { F.poly(g, [[q[0] - 2, q[1]], [q[0] + 3, q[1]], [q[0], q[1] + q[2]]], '#E8FFF9'); g.fillStyle = '#7CF0E0'; g.fillRect(q[0], q[1] + 1, 1, Math.max(1, q[2] - 4)); });
      [[10, 110, 70, 60], [70, 60, 120, 96], [20, 180, 92, 130], [92, 130, 112, 190], [40, 70, 20, 130], [70, 150, 60, 226], [150, 30, 190, 44]].forEach(function (q) { F.line(g, q[0], q[1], q[2], q[3], 1, '#19D3C5'); });
      g.fillStyle = '#FFFFFF'; [[40, 52], [96, 30], [160, 26], [206, 52], [232, 88], [60, 120], [100, 170], [28, 200], [150, 100], [120, 60]].forEach(function (q) { g.fillRect(q[0] - 2, q[1], 5, 1); g.fillRect(q[0], q[1] - 2, 1, 5); }); }
    else { g.fillStyle = '#E8FFF9'; for (i = 0; i < 26; i++) g.fillRect(R(150 + F.hash(i, 41) * 100), R(20 + F.hash(i, 43) * 120), 1 + (i % 3 === 0 ? 1 : 0), 1 + (i % 3 === 0 ? 1 : 0)); }
    var full = F.canvas(W, H), x = full.getContext('2d'); x.drawImage(half, 0, 0); x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(half, 0, 0); x.restore(); return (THR[key] = full); }
  function throne(g, S, lv) { var c = S.chest, cx = c.x, rise = clamp(S.thr, 0, 1), ice = S.ice > 0, t = S.amb, i;
    g.fillStyle = '#060918'; g.fillRect(0, 0, W, DECKY + 14); g.fillStyle = '#0B1026'; g.fillRect(0, 96, W, DECKY - 82); g.fillStyle = '#0B1026'; for (i = 0; i < 3; i++) g.fillRect(0, 84 + i * 4, W, 2 - (i < 1 ? 1 : 0));
    g.fillStyle = '#C8F4FF'; for (i = 0; i < 30; i++) { if (F.hash(i, 91) < 0.6 + 0.4 * Math.sin(t / 500 + i)) g.fillRect(R(F.hash(i, 13) * W), R(F.hash(i, 17) * 150), 1, 1); }
    var rc = [cx, c.y - c.lift - 30]; for (i = 0; i < 16; i += 2) { var a = (ice ? 0.3 : t / 5200) + i * 6.2832 / 16, b = a + 6.2832 / 16 * 0.7; F.poly(g, [rc, [rc[0] + Math.cos(a) * 520, rc[1] + Math.sin(a) * 520], [rc[0] + Math.cos(b) * 520, rc[1] + Math.sin(b) * 520]], '#0C2444'); }
    F.disc(g, rc[0], rc[1], 96, '#0A2A44'); F.disc(g, rc[0], rc[1], 70, '#0E4A66'); if (ice) F.ring(g, rc[0], rc[1], 98, 1, '#19D3C5');
    var drop = R((1 - F.eb(rise, 1.2)) * 250), wob = ice ? 0 : R(Math.sin(t / 90) * 1.5); g.drawImage(throneImg(ice), wob, drop + 30); }
  /* the seat of the throne: the spout that lifts the chest (water, then ice) */
  function throneSeat(g, S) { var c = S.chest, cx = c.x, ice = S.ice > 0, top = R(c.y - c.lift) + 1, base = GY + 8, T = ice ? ['#0E6C7C', '#14A0A4', '#19D3C5', '#E8FFF9'] : ['#0A3A54', '#0E5C74', '#128A98', '#7CF0E0'], wob = ice ? 0 : R(Math.sin(S.amb / 70) * 1.5); if (base - top < 6) return;
    F.poly(g, [[cx - 58, base], [cx - 46, base - (base - top) * 0.45], [cx - 36, base]], T[0]); F.poly(g, [[cx + 36, base], [cx + 48, base - (base - top) * 0.55], [cx + 60, base]], T[0]);
    F.poly(g, [[cx - 40, base], [cx - 26 + wob, top + 8], [cx - 12, top], [cx + 12, top], [cx + 26 - wob, top + 8], [cx + 40, base]], T[1]);
    F.poly(g, [[cx - 12, top], [cx + 2, top], [cx - 4 + wob, base], [cx - 24, base]], T[2]); F.poly(g, [[cx + 14, top + 4], [cx + 22 - wob, top + 10], [cx + 30, base], [cx + 20, base]], T[0]);
    g.fillStyle = T[3]; g.fillRect(cx - 12, top, 24, 2); g.fillRect(cx - 22, top + 6, 8, 2); g.fillRect(cx + 16, top + 6, 8, 2);
    if (ice) { [[-33, 0.5, 10], [-18, 0.2, 14], [30, 0.4, 12], [8, 0.15, 9]].forEach(function (q) { var x0 = cx + q[0], y0 = top + (base - top) * q[1]; F.poly(g, [[x0 - 2, y0], [x0 + 2, y0], [x0, y0 + q[2]]], '#E8FFF9'); }); } }
  /* THE FACE (after army/a08 and f4; the bust is revealkit-art/busts "captain_wow"): the reaction comes first, in a full-screen cut-in with speed lines */
  function faceZoom(V, S) { var im = IMG.busts_captain, t = S.amb, k = S.faceK || 5, col = S.faceCol || ['#1A0E2E', '#3A1C0A', '#FFD23C', '#FFF6B0'], i; V.fillStyle = col[0]; V.fillRect(0, 0, 1280, 720); V.fillStyle = col[1]; V.fillRect(0, 430, 1280, 290);
    for (i = 0; i < 26; i++) { var a = (i + ((Math.floor(t / 60) % 2) ? 0.5 : 0)) * 6.2832 / 26, r0 = 330 + F.hash(i, Math.floor(t / 60)) * 90, wd = 0.022 + F.hash(i, 9) * 0.03; F.poly(V, [[640 + Math.cos(a - wd) * 1200, 360 + Math.sin(a - wd) * 1200], [640 + Math.cos(a) * r0, 360 + Math.sin(a) * r0 * 0.7], [640 + Math.cos(a + wd) * 1200, 360 + Math.sin(a + wd) * 1200]], i % 3 ? col[2] : col[3]); }
    if (im && im.width) { V.imageSmoothingEnabled = false; var bx = 640 - 48 * k + R((F.hash(Math.floor(t / 40), 5) - 0.5) * 6), by = 720 - 112 * k + 30; V.drawImage(im, 96 * (S.faceFr === undefined ? 1 : S.faceFr), 0, 96, 112, bx, by, 96 * k, 112 * k); }
    V.fillStyle = '#05040A'; V.fillRect(0, 0, 1280, 60); V.fillRect(0, 660, 1280, 60); }
  /* ------------------------------------------------ the frame */
  function world(S) { var g = WG, fl = S.flood, c = S.chest, i;
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (fl.wipe < 1) { backdrop(g, S, fl.prev, fl.prevLv); var rad = fl.wipe * 460, cx = c.x, cy = c.y - c.lift - 30; g.save(); g.beginPath(); var r2 = rad * rad; for (var y = Math.max(0, R(cy - rad)); y < Math.min(H, cy + rad); y++) { var w = Math.floor(Math.sqrt(Math.max(0, r2 - (y - cy) * (y - cy)))); g.rect(R(cx) - w, y, 2 * w + 1, 1); } g.clip(); backdrop(g, S, fl.r, fl.lv); g.restore();
      F.ring(g, cx, cy, rad, 3, M.RAR[fl.r].hi); F.ring(g, cx, cy, rad - 3, 2, M.RAR[fl.r].f[3]); }
    else backdrop(g, S, fl.r, fl.lv);
    if (S.boss.puff > 0) { var b = S.boss, u = b.puff, pr = 18 + 30 * F.eo(u); g.globalAlpha = clamp(1.4 - u * 1.4, 0, 1); [[0, 0, 1], [-18, 6, 0.7], [16, 8, 0.75], [-6, -14, 0.6], [10, -10, 0.55]].forEach(function (q, k) { F.disc(g, b.x + q[0] * (1 + u), GY - 26 + q[1] * (1 + u) - u * 10, pr * q[2], k % 2 ? '#857A92' : '#5A5068'); }); g.globalAlpha = 1; }
    if (S.sun > 0) sunburst(g, S); if (S.bsun > 0) blackSun(g, S);
    if (S.boss.vis) warden(g, S);
    S.parts.draw(g, -1);
    giftArm(g, S, false);
    if (fl.r === 6 && fl.wipe >= 1 && S.thr > 0) throneSeat(g, S);
    chestBack(g, S); orbs(g, S, false);
    /* round 266b: the MYTHICAL omen: a black sun starts to rise behind the chest (it sinks again if the roll is lost) */
    if (S.omenSun > 0) { var os = S.omenSun, ocx = S.chest.x, orr = 44, ocy = S.chest.y - S.chest.lift - 22 + 50 * (1 - os) - 58 * os, oq; g.save(); g.beginPath(); g.rect(0, 0, W, S.chest.y - 2); g.clip(); for (oq = 0; oq < 16; oq++) { var oa2 = S.amb / 3000 + oq * 0.3927, or2 = orr + (oq % 2 ? 16 : 30); F.poly(g, [[ocx + Math.cos(oa2 - 0.06) * (orr + 3), ocy + Math.sin(oa2 - 0.06) * (orr + 3)], [ocx + Math.cos(oa2) * or2, ocy + Math.sin(oa2) * or2], [ocx + Math.cos(oa2 + 0.06) * (orr + 3), ocy + Math.sin(oa2 + 0.06) * (orr + 3)]], oq % 2 ? '#FF8AA8' : '#FFD0DC'); } F.ring(g, ocx, ocy, orr + 3, 4, '#FF2E63'); F.ring(g, ocx, ocy, orr, 2, '#FFD0DC'); F.disc(g, ocx, ocy, orr - 1, '#0A0206'); g.restore(); }
    if (S.toss && S.toss.on) { var ts = S.toss; if (ts.clipY) { g.save(); g.beginPath(); g.rect(0, 0, W, ts.clipY); g.clip(); } if (ts.id && wdef(ts.id)) { g.save(); g.translate(R(ts.x), R(ts.y)); g.scale(2, 2); weaponAt(g, ts.id, 0, 0, 0, ts.ang); g.restore(); if (ts.clipY) g.restore(); } else { g.save(); g.translate(R(ts.x), R(ts.y)); g.rotate(q64(ts.ang) * Math.PI / 180); g.scale(2, 2); g.fillStyle = '#141A28'; g.fillRect(-11, -3, 23, 6); g.fillStyle = '#DCE4F0'; g.fillRect(-3, -1, 13, 2); g.fillStyle = '#8A96AC'; g.fillRect(-3, 1, 12, 1); g.fillStyle = '#E09A10'; g.fillRect(-5, -3, 2, 6); g.fillStyle = '#6A4020'; g.fillRect(-10, -1, 5, 2); g.restore(); if (ts.clipY) g.restore(); } }
    var hidePeople = S.sun > 0.5 || S.bsun > 0; if (!hidePeople) { drawCrew(g, S); if (!S.cap.front) drawCap(g, S); }
    chestDraw(g, S); orbs(g, S, true);
    giftArm(g, S, true);
    if (S.wave.u >= 0 && S.wave.u <= 1) deepWave(g, S);
    var wp = S.weapon; if (wp.on && wp.id) { if (wp.sil > 0) { var wd = wdef(wp.id), wq = q64(wp.ang), wa = wq * Math.PI / 180, ws = wr(wd, wq, '#FFFFFF'), wgx = R(wp.x - 0.5 * wd.L * Math.sin(wa)), wgy = R(wp.y + 0.5 * wd.L * Math.cos(wa)); [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (v) { g.drawImage(ws.c, wgx - ws.ox + v[0], wgy - ws.oy + v[1]); }); }
      wp.tp = wp.temper >= 0 ? { u: wp.temper, col: wp.temperCol || '#FFE08A', col2: wp.temperCol2, heat: wp.heat } : null; weaponAt(g, wp.id, wp.len, wp.x, wp.y, wp.ang, wp.aura ? (wp.auraCols || [M.RAR[S.chest.rar].f[2], M.RAR[S.chest.rar].f[3], '#FFFFFF']).slice(3 - Math.min(3, wp.aura)) : null, wp.alpha, wp.sx, wp.tp); }
    if (S.cap.front && !hidePeople) drawCap(g, S);
    S.parts.draw(g, 0);
    var rf, ru, rr; for (i = 0; i < S.ringFx.length; i++) { rf = S.ringFx[i]; ru = rf.age / rf.life; if (rf.top || ru >= 1 || ru < 0) continue; rr = lerp(rf.r0, rf.r1, F.eo(ru)); var th = Math.max(1, R(rf.w * (1 - ru))); if (rf.flat) F.ellRing(g, rf.x, rf.y, rr, rr * 0.28, th, rf.col); else F.ring(g, rf.x, rf.y, rr, th, rf.col); }
    for (i = 0; i < S.bolts.length; i++) { var bo = S.bolts[i], bu = bo.age / bo.life; if (bu >= 1) continue; if (bu < 0.3 || (Math.floor(bo.age / 34) % 2 === 0)) { F.bolt(g, bo.pts, bo.w + 2, bo.col || '#5CA8FF', null); F.bolt(g, bo.pts, bo.w, '#FFFFFF', null); (bo.forks || []).forEach(function (fp) { F.bolt(g, fp, 1, '#BFE0FF', null); }); } }
    S.parts.draw(g, 1);
    if (S.lines > 0) F.tinted(g, LINES, S.linesCol, (Math.floor(S.amb / 50) % 2) ? 0 : -3, (Math.floor(S.amb / 50) % 2) ? 0 : 2, S.lines);
    if (S.tint.a > 0) { g.globalAlpha = S.tint.a; g.fillStyle = S.tint.c; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    /* the impact frame: the whole picture in two tones of one colour for a few frames (never white) */
    if (S.mono.a > 0) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = S.mono.c; g.fillRect(0, 0, W, H); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; chestWhite(g, S); }
    /* the black screen: only the heart of the chest is left, then the cracks, then the black breaks like glass */
    if (S.vortex > 0) vortex(g, S);
    if (S.mono2 > 0) { g.fillStyle = S.mono2 > 1 ? '#04060F' : '#0B1026'; g.fillRect(0, 0, W, H); var c2 = S.chest, p2 = chestXY(S); C4.draw(g, c2.type, p2[0], p2[1], { sil: S.mono2 > 1 ? '#E8FFF9' : '#19D3C5' }); }
    if (S.black > 0) { g.globalAlpha = S.black; g.fillStyle = '#020308'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; heartOnly(g, S); }
    if (S.shatter >= 0 && S.shatter < 1) shards(g, S);
    if (S.black > 0 && S.crack > 0) cracks(g, S);
    S.parts.draw(g, 2);
    for (i = 0; i < S.ringFx.length; i++) { rf = S.ringFx[i]; if (!rf.top) continue; ru = rf.age / rf.life; if (ru >= 1 || ru < 0) continue; rr = lerp(rf.r0, rf.r1, F.eo(ru)); F.ring(g, rf.x, rf.y, rr, Math.max(1, R(rf.w * (1 - ru))), rf.col); }
  }
  /* the deep-sea wave that washes over the chest: a curling breaker in four flat tones with a foam lip, spray and streaks (hard pixels) */
  function deepWave(g, S) { var u = S.wave.u, wx = lerp(720, -260, u), base = GY + 8, hgt = 112 + Math.sin(u * Math.PI) * 18, t = S.amb, i, pts = [[wx + 330, base]], crest = [];
    for (i = 0; i <= 30; i++) { var s = i / 30, x = wx + 330 - s * 330, rise = Math.pow(Math.sin(Math.min(1, s * 1.18) * Math.PI * 0.5), 0.75), curl = s > 0.72 ? Math.pow((s - 0.72) / 0.28, 1.6) : 0, y = base - hgt * rise + curl * 46 - Math.sin(s * 11 + t / 80) * 2.5; x -= curl * 26; pts.push([x, y]); crest.push([x, y, s]); }
    pts.push([wx - 40, base]); F.poly(g, pts, '#06303E');
    [['#0A4A5E', 9, 10], ['#0E7C88', 22, 24], ['#14A8A0', 40, 44], ['#19D3C5', 64, 70]].forEach(function (q) { F.poly(g, pts.map(function (p, k) { return k === 0 || k === pts.length - 1 ? p : [p[0] + q[1], Math.min(base, p[1] + q[2])]; }), q[0]); });
    g.fillStyle = '#0A4A5E'; for (i = 0; i < 22; i++) { var sx = wx + 40 + F.hash(i, 71) * 280, sy = base - 8 - F.hash(i, 73) * (hgt - 30), sw = 8 + F.hash(i, 79) * 22; if (sy > base - hgt * Math.pow(Math.sin(Math.min(1, (wx + 330 - sx) / 330 * 1.18) * Math.PI * 0.5), 0.75) + 22) g.fillRect(R(sx - (t / 14) % 30), R(sy), R(sw), 1); }
    for (i = 0; i < crest.length; i++) { var c = crest[i], on = F.hash(i, Math.floor(t / 60)) < 0.85; g.fillStyle = '#E8FFF9'; if (on) g.fillRect(R(c[0]) - 2, R(c[1]) - 3, 12, 4); g.fillStyle = '#7CF0E0'; g.fillRect(R(c[0]) + 4, R(c[1]) + 1, 9, 2); if (c[2] > 0.7 && F.hash(i + 9, Math.floor(t / 50)) < 0.7) { g.fillStyle = '#E8FFF9'; g.fillRect(R(c[0]) - 6 - R(F.hash(i, 83) * 14), R(c[1]) + 4 + R(F.hash(i, 89) * 22), 3, 3); g.fillRect(R(c[0]) - 14 - R(F.hash(i, 97) * 18), R(c[1]) - 6 + R(F.hash(i, 101) * 30), 2, 2); } } }
  function chestWhite(g, S) { var c = S.chest; if (!c.on) return; var p = chestXY(S), ws = { open: c.open >= 1 ? 1 : 0, gap: c.gap, sx: c.sx, sy: c.sy, sil: '#FFFFFF' }; [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(function (q) { C4.draw(g, c.type, p[0] + q[0], p[1] + q[1], ws); }); C4.draw(g, c.type, p[0], p[1], { open: ws.open, gap: c.gap, sx: c.sx, sy: c.sy, sil: '#12020A' }); var hy = p[1] - C4.heartY; F.disc(g, p[0], hy, 5, '#FFFFFF'); }
  function heartOnly(g, S) { var c = S.chest, x = c.x, y = c.y - R(c.lift) - C4.heartY, rc = M.RAR[c.rar], b = S.beat || 0, r = 5 + R(b * 3);
    g.globalAlpha = 0.10 + 0.14 * b; F.disc(g, x, y, 30 + b * 16, rc.f[2]); g.globalAlpha = 0.2 + 0.2 * b; F.disc(g, x, y, 17 + b * 8, rc.f[2]); g.globalAlpha = 0.5 + 0.3 * b; F.disc(g, x, y, 10 + b * 4, rc.c); g.globalAlpha = 1;
    F.poly(g, [[x, y - r - 3], [x + r + 2, y - 1], [x, y + r + 4], [x - r - 2, y - 1]], '#020308'); F.poly(g, [[x, y - r - 1], [x + r, y - 1], [x, y + r + 2], [x - r, y - 1]], rc.f[2]); F.poly(g, [[x, y - r - 1], [x + r, y - 1], [x, y], [x - r, y - 1]], rc.c); F.poly(g, [[x - 1, y - r + 1], [x + 1, y - r + 2], [x - 1, y - 2], [x - r + 2, y - 2]], rc.hi); }
  /* the glass of the black screen: sectors around the heart; the cracks are the edges the shards will break along */
  var SH = null;
  function shardSet() { if (SH) return SH; var n = 14, A = [], R1 = [], i; for (i = 0; i < n; i++) { A.push((i + 0.15 + 0.7 * F.hash(i, 41)) * Math.PI * 2 / n); R1.push(46 + F.hash(i, 43) * 80); } SH = { n: n, A: A, R1: R1 }; return SH; }
  function shView(S) { var r = ST.camRect(S), k = 2 / r.z; return function (p) { return [r.x + p[0] * k, r.y + p[1] * k]; }; }
  function cracks(g, S) { var sh = shardSet(), C = S.shC, u = S.crack, v = shView(S), far = 460, i;
    for (i = 0; i < sh.n; i++) { var a = sh.A[i], len = Math.min(far, u * far * (0.6 + 0.8 * F.hash(i, 47))), r1 = sh.R1[i], kx = Math.cos(a), ky = Math.sin(a), p0 = v(C), p1 = v([C[0] + kx * Math.min(len, r1), C[1] + ky * Math.min(len, r1)]);
      F.line(g, p0[0], p0[1], p1[0], p1[1], 2, '#19D3C5'); F.line(g, p0[0], p0[1], p1[0], p1[1], 1, '#E8FFF9');
      if (len > r1) { var p2 = v([C[0] + kx * len, C[1] + ky * len]); F.line(g, p1[0], p1[1], p2[0], p2[1], 1, '#19D3C5'); var j = (i + 1) % sh.n, q = v([C[0] + Math.cos(sh.A[j]) * sh.R1[j], C[1] + Math.sin(sh.A[j]) * sh.R1[j]]), w = clamp((len - r1) / 60, 0, 1); F.line(g, p1[0], p1[1], lerp(p1[0], q[0], w), lerp(p1[1], q[1], w), 1, '#0E7C88'); } } }
  function shards(g, S) { var sh = shardSet(), C = S.shC, u = S.shatter, v = shView(S), far = 520, i, k;
    for (i = 0; i < sh.n; i++) { var j = (i + 1) % sh.n, a0 = sh.A[i], a1 = sh.A[j] + (j === 0 ? Math.PI * 2 : 0), pa = [C[0] + Math.cos(a0) * sh.R1[i], C[1] + Math.sin(a0) * sh.R1[i]], pb = [C[0] + Math.cos(a1) * sh.R1[j], C[1] + Math.sin(a1) * sh.R1[j]], am = (a0 + a1) / 2;
      var polys = [[C, pa, pb], [pa, [C[0] + Math.cos(a0) * far, C[1] + Math.sin(a0) * far], [C[0] + Math.cos(am) * far * 1.1, C[1] + Math.sin(am) * far * 1.1], [C[0] + Math.cos(a1) * far, C[1] + Math.sin(a1) * far], pb]];
      for (k = 0; k < 2; k++) { var P = polys[k], cx = 0, cy = 0; P.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= P.length; cy /= P.length; if (k === 1) { cx = C[0] + Math.cos(am) * 190; cy = C[1] + Math.sin(am) * 190; }
        var uu = clamp((u - (k === 0 ? 0 : 0.1 + 0.1 * F.hash(i, 53))) / (k === 0 ? 0.6 : 0.9), 0, 1); if (uu >= 1) continue; var e = uu * uu, dx = Math.cos(am) * e * (k === 0 ? 150 : 330), dy = Math.sin(am) * e * (k === 0 ? 150 : 330) + e * 60, rot = e * (F.hash(i, 59 + k) - 0.5) * 1.6, sc = 1 - e * (k === 0 ? 0.75 : 0.35), cs = Math.cos(rot) * sc, sn = Math.sin(rot) * sc;
        var out = P.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return v([cx + dx + x * cs - y * sn, cy + dy + x * sn + y * cs]); });
        if (uu > 0) { var rim = P.map(function (p) { var x = (p[0] - cx) * 1.04, y = (p[1] - cy) * 1.04; return v([cx + dx + x * cs - y * sn - 1, cy + dy + x * sn + y * cs - 1]); }); F.poly(g, rim, (i + k) % 2 ? '#19D3C5' : '#0E7C88'); }
        F.poly(g, out, '#020308'); } } }
  ST.camRect = function (S) { var z = S.cam.z, vw = 1280 / z, vh = 720 / z, sx = S.cam.x - vw / 2, sy = S.cam.y - vh / 2; if (S.shake > 0) { sx += R((F.hash(Math.floor(S.t / 34), 21) - 0.5) * 2 * S.shake); sy += R((F.hash(Math.floor(S.t / 34), 22) - 0.5) * 2 * S.shake); } sx = clamp(sx, 0, W - vw); sy = clamp(sy, 0, H - vh); if (Math.abs(z - R(z)) < 0.001) { sx = R(sx); sy = R(sy); } return { x: sx, y: sy, w: vw, h: vh, z: z }; };
  /* world -> screen */
  ST.toScreen = function (S, wx, wy) { var r = ST.camRect(S); return [(wx - r.x) * r.z, (wy - r.y) * r.z]; };
  /* round 266b: the OMEN of the next tier, drawn ABOVE the bars and inside the picture: a tint over the whole frame, its colour flooding in from the edges in hard steps, tongues of it, and rays of it out of the chest's seams */
  function omenDraw(V, S) { var om = S.omen; if (!om || !(om.a > 0)) return; var k = om.k || 1, a = Math.min(1, om.a), tk = Math.floor(S.amb / 70), pl = om.pulse ? Math.max(0, 1 - (S.t - om.pulse) / 260) : 0, i, s, col = om.c;
    V.globalAlpha = (0.10 * a + 0.16 * pl) * k; V.fillStyle = col; V.fillRect(0, 0, 1280, 720);
    for (i = 0; i < 4; i++) { var d = (4 - i) / 4, w = R(260 * a * k * d / 8) * 8 + (pl > 0 ? 16 : 0), h = R(150 * a * k * d / 8) * 8; V.globalAlpha = 0.13 + 0.07 * i * a; V.fillRect(0, 0, w, 720); V.fillRect(1280 - w, 0, w, 720); V.fillRect(w, 0, 1280 - 2 * w, h); V.fillRect(w, 720 - h, 1280 - 2 * w, h); }
    V.globalAlpha = 0.35 + 0.45 * a; for (i = 0; i < 40; i++) { var l = R((20 + F.hash(i, tk) * 260 * a * a * k) / 8) * 8, wd = F.hash(i, 7) < 0.5 ? 12 : 6; V.fillStyle = F.hash(i, tk + 9) < 0.3 ? om.hi : col; V.fillRect(i * 32 + 6, 0, wd, R(l * 0.6)); V.fillRect(i * 32 + 14, 720 - R(l * 0.6), wd, R(l * 0.6)); if (i < 23) { V.fillRect(0, i * 32 + 4, l, wd); V.fillRect(1280 - l, i * 32 + 16, l, wd); } }
    if (om.hx !== undefined) { V.globalAlpha = Math.min(1, 0.8 * a * k + 0.2 * pl); for (i = 0; i < 10; i++) { var an = i * 0.628 + 0.2 + Math.sin(S.amb / 400 + i) * 0.06, len = 70 + (F.hash(i, tk) * 0.5 + 0.5) * 300 * a * k; V.fillStyle = i % 3 ? col : om.hi; for (s = 40; s < len; s += 12) { var ww = Math.max(4, R(22 * (1 - s / len) / 4) * 4); V.fillRect(R((om.hx + Math.cos(an) * s) / 4) * 4, R((om.hy + Math.sin(an) * s * 0.8) / 4) * 4, ww, ww); } } }
    V.globalAlpha = 1; }
  ST.draw = function (S, V) { if (!READY) return; LIVE = ST.live(); world(S); var r = ST.camRect(S); V.imageSmoothingEnabled = false; V.drawImage(WC, r.x, r.y, r.w, r.h, 0, 0, 1280, 720);
    /* the stepped vignette of a charge: the frame closes in on the chest (hard bands, no gradient) */
    if (S.vig > 0) { var vb = R(44 * Math.min(1, S.vig)), k; V.fillStyle = '#05040A'; for (k = 0; k < 3; k++) { V.globalAlpha = 0.2; var th = vb * (3 - k); V.fillRect(0, 0, 1280, th); V.fillRect(0, 720 - th, 1280, th); V.fillRect(0, th, R(th * 1.5), 720 - 2 * th); V.fillRect(1280 - R(th * 1.5), th, R(th * 1.5), 720 - 2 * th); } V.globalAlpha = 1; }
    /* round 266: the OMEN of the next tier (its colour leaks in from the edges in hard steps, tongues of it reach for the chest; when the roll is lost it greys and drops) */
    if (false && S.omen && S.omen.a > 0) { var om = S.omen, oa = Math.min(1, om.a), ot = Math.floor(S.amb / 70), ob = R(40 + 64 * oa), oi; V.fillStyle = om.dead ? '#3A3448' : om.c; for (oi = 0; oi < 3; oi++) { V.globalAlpha = (0.1 + 0.16 * oa) * (om.dead ? 0.7 : 1) * (0.8 + 0.2 * (ot % 2)); var oh = R(ob * (3 - oi) / 3 / 4) * 4; V.fillRect(0, 0, 1280, oh); V.fillRect(0, 720 - oh, 1280, oh); V.fillRect(0, oh, R(oh * 1.5), 720 - 2 * oh); V.fillRect(1280 - R(oh * 1.5), oh, R(oh * 1.5), 720 - 2 * oh); }
      V.globalAlpha = om.dead ? 0.35 : 0.3 + 0.5 * oa; for (oi = 0; oi < 40; oi++) { var ox = oi * 32, ol = R((8 + F.hash(oi, ot) * 90 * oa * oa) / 4) * 4, ow = F.hash(oi, 7) < 0.5 ? 8 : 4, oo = R(F.hash(oi, 3) * 24 / 4) * 4; V.fillStyle = F.hash(oi, ot + 9) < 0.25 && !om.dead ? om.hi : (om.dead ? '#3A3448' : om.c); V.fillRect(ox + oo, 0, ow, ol); V.fillRect(ox + 28 - oo, 720 - ol, ow, ol); if (oi < 22) { V.fillRect(0, oi * 32 + oo, R(ol * 1.3), ow); V.fillRect(1280 - R(ol * 1.3), oi * 32 + 28 - oo, R(ol * 1.3), ow); } } V.globalAlpha = 1; }
    if (S.face > 0) faceZoom(V, S);
    if (S.letter > 0) { var lb = R(86 * S.letter / 2) * 2; V.fillStyle = '#05040A'; V.fillRect(0, 0, 1280, lb); V.fillRect(0, 720 - lb, 1280, lb); } omenDraw(V, S); };
  ST.worldCanvas = function () { return WC; }; ST.wr = wr; ST.q64 = q64; ST.ready = function () { return READY; };
})();
