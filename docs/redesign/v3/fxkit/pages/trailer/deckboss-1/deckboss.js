/* DECK BOSSES on the REAL deck (brief 209 / owner 221, builder DB1, Opus 5.5, 2026-12-16). Invented content, not in the game.
   The deck is the fight page itself (world.png + rail.png, captured read-only from fight/lab/slice2 by capture.js); the captain, WREN and SORREL are drawn by
   the game's own figure maker (shared/people.js) at the game's scale (58 art px); the boss (bosses.js) is ~120-170 art px. The whole scene is drawn in ART px
   and scaled by a whole number (16:9: 2x = the fight page; 9:16: 3x, a whole-scene push), then the game's UI is drawn on top at screen resolution
   (Jersey 25 numbers in the fight page's colours, the boss bar, the crew bars, the CAPTAIN panel, the red stage band).
   Three clips per boss: enter (boarding + name card), attack (signature attack + damage numbers), stage (the stage change).
   Every frame is a pure function of t (ms): ?t= seeks frame-exact.
   window.DB = { setup({ canvas, vertical, boss, clip }) -> Promise, draw(t), LEN } */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u, k) { u = clamp(u, 0, 1); k = k || 1.7; return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hsh(i, j) { var x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function fmtN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  var MG = 120, CX = 0, RX = 26, V, K, U, AW, AH, SW, SH, cam0, BX, FEET = 250, BOSS, CLIP, P, crew, art, ag, scr, sg, EXT, RAIL, HUD = {}, TOP = 220, BOT = 240;
  var NCOL = { us: ['#FFF4D8', '#FFF4D8', '#FFE7A0', '#FFD23C'], them: ['#FF8070', '#FF6A5A', '#FF5A4A', '#FF3A2A'] };   // the fight page's number ladder (slice.js NCOL)
  var INK = '#0A1226', TXT_INK = '#140C1C';

  /* ============================================================ setup */
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function buildWorld(world) {   // the fight page's 640x360 deck, extended up (more dusk sky) and down (more planks) for the vertical frame
    EXT = mk(640, 360 + TOP + BOT); var g = EXT.getContext('2d'); g.drawImage(world, 0, TOP);
    var d = world.getContext ? null : null, tmp = mk(640, 360); tmp.getContext('2d').drawImage(world, 0, 0); var px = tmp.getContext('2d').getImageData(0, 0, 640, 2).data;
    g.fillStyle = 'rgb(' + px[0] + ',' + px[1] + ',' + px[2] + ')'; g.fillRect(0, 0, 640, TOP);
    // a darker band at the very top, then stars (single art px, like the page's own)
    g.fillStyle = 'rgba(10,8,30,0.35)'; g.fillRect(0, 0, 640, R(TOP * 0.45));
    for (var i = 0; i < 70; i++) { var x = R(hsh(i, 3) * 640), y = R(hsh(i, 7) * (TOP - 6)); g.fillStyle = hsh(i, 9) > 0.8 ? '#FFF4D8' : '#B8B4D8'; g.fillRect(x, y, 1, 1); }
    // planks: repeat the lowest 74 rows of the deck (one plank-pattern period) below
    for (var y2 = 360 + TOP; y2 < 360 + TOP + BOT; y2 += 74) g.drawImage(world, 0, 286, 640, 74, 0, y2, 640, 74);
    g.fillStyle = 'rgba(20,10,20,0.10)'; g.fillRect(0, 360 + TOP, 640, BOT);
  }
  function setup(o) {
    V = !!o.vertical; BOSS = window.BOSSES[o.boss] || window.BOSSES.king; CLIP = o.clip || 'enter';
    K = V ? 3 : 2; U = V ? 1.5 : 1; SW = V ? 1080 : 1280; SH = V ? 1920 : 720; AW = SW / K; AH = SH / K;
    BX = V ? 386 : 440; CX = V ? 14 : 0; RX = V ? 6 : 26; cam0 = V ? { x: 78, y: -110 } : { x: 0, y: 0 };   // 9:16: the crew stand 14 art px nearer (the NEAR gap) so crew and boss both fit the 360-px window
    scr = o.canvas; scr.width = SW; scr.height = SH; sg = scr.getContext('2d'); sg.imageSmoothingEnabled = false;
    art = mk(AW + 2 * MG, AH); ag = art.getContext('2d');   // a margin each side, so the cut-in panel can look past the frame edge
    var font = new FontFace('Jersey 25', 'url(../../shared/jersey25.woff2)');
    return Promise.all([load('world.png'), load('rail.png'), load('hud-tl.png').then(function (i) { HUD.tl = i; }), load('hud-tr.png').then(function (i) { HUD.tr = i; }), load('hud-cards.png').then(function (i) { HUD.cards = i; }), load('hud-mates.png').then(function (i) { HUD.mates = i; }), font.load().then(function (f) { document.fonts.add(f); }),
      new Promise(function (ok) { window.PEOPLE.ready(function (p) { P = p; ok(); }); })]).then(function (r) {
      buildWorld(r[0]); RAIL = r[1];
      crew = [{ id: 'sorrel', h: P.crewmate('sorrel'), x: 107.5 + CX, y: 247, max: 300, name: 'SORREL' }, { id: 'wren', h: P.crewmate('wren'), x: 150 + CX, y: 247, max: 300, name: 'WREN' }, { id: 'cap', h: P.avatar(), x: 200 + CX, y: 250, max: 1000, name: 'CAPTAIN' }];
      // warm the figure caches
      var w = mk(200, 200).getContext('2d'); crew.forEach(function (c) { ['idle', 'hit', 'hurt_air', 'getup', 'dash', 'flurry_c', 'jump', 'fall', 'land', 'crouch', 'walkin'].forEach(function (an) { for (var k = 0; k < 8; k++) P.draw(w, c.h, 100, 150, { anim: an, tick: k }); }); });
      DB.LEN = SCRIPT[BOSS.id][CLIP].len;
    });
  }

  /* ============================================================ the frame being built */
  var F;   // { cam, shake, boss pose, crew states, fx (art layer), glows, ui }
  function newFrame(t) { return { t: t, sh: [0, 0], tint: null, boss: null, crew: crew.map(function (c, i) { return { anim: 'idle', tick: Math.floor(t / 110 + i * 3) % 8, dx: 0, dy: 0, white: 0, hp: c.max }; }), fx: [], fxFront: [], glows: [], glowsBack: [], nums: [], bossUI: null, card: null, band: null, tag: null }; }
  function shake(t, t0, amp, ms) { var a = t - t0; if (a < 0 || a > ms) return; var k = amp * (1 - a / ms); F.sh[0] += R(Math.sin(a * 0.11 + 1) * k); F.sh[1] += R(Math.cos(a * 0.093) * k * 0.7); }
  function hitStop(t, holds) { var o = t; holds.forEach(function (h) { if (t > h[0]) o -= Math.min(t - h[0], h[1]); }); return o; }

  // a crew member is hit at t0: white flash 70 ms, knocked into the air, lands, gets up, walks back
  function crewHit(t, i, t0, kb, dmg, opt) {
    opt = opt || {}; var s = F.crew[i], a = t - t0, c = crew[i];
    if (a >= 0) s.hp = Math.max(0, s.hp - dmg);
    if (a < 0 || a > 1600) return;
    var air = opt.air == null ? 380 : opt.air;
    if (a < 70) { s.white = 1; s.anim = 'hit'; s.tick = 0; s.dx = 0; }
    else if (a < 70 + air) { var u = (a - 70) / air; s.anim = 'hurt_air'; s.tick = u < 0.35 ? 0 : 1; s.dx = -kb * eo(u); s.dy = -Math.sin(u * Math.PI) * (opt.lift || 10); }
    else if (a < 70 + air + 140) { s.anim = 'land'; s.tick = (a - 70 - air) < 70 ? 0 : 2; s.dx = -kb; }
    else if (a < 70 + air + 140 + 360) { s.anim = 'getup'; s.tick = Math.floor((a - 70 - air - 140) / 60); s.dx = -kb; }
    else { var u2 = clamp((a - 70 - air - 500) / 500, 0, 1); s.anim = u2 < 1 ? 'walkin' : 'idle'; s.tick = Math.floor(a / 70) % 8; s.dx = -kb * (1 - eio(u2)); }
    s.dx = R(s.dx); s.dy = R(s.dy);
  }
  function num(t, t0, x, y, v, o) {   // a damage number in the fight page's style: birth pop, rise, hold, fade. x,y in WORLD art px
    o = o || {}; var a = t - t0; if (a < 0) return; var life = o.life || 1100; if (a > life + 150) return;
    var from = o.from != null ? o.from : v, ru = o.rollT != null ? clamp((t - o.rollT) / 120, 0, 1) : 1, shown = R(from + (v - from) * eo(ru));
    F.nums.push({ a: a, x: x < 300 ? x + CX : x, y: y, s: (o.ours ? '-' : '') + fmtN(shown), step: o.step == null ? 3 : o.step, ours: !!o.ours, crit: !!o.crit, al: clamp((life + 150 - a) / 150, 0, 1), bump: o.bumpT != null ? t - o.bumpT : 9999, k: o.k || 1 });
  }

  /* ============================================================ effects (art px, solid pixels; drawn into the art canvas) */
  function circ(g, cx, cy, r, col) { g.fillStyle = col; for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) { var v = (y + 0.5 - cy) / r; if (Math.abs(v) > 1) continue; var hw = r * Math.sqrt(1 - v * v), xa = R(cx - hw), xb = R(cx + hw); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } }
  function polyF(g, pts, col) { g.fillStyle = col; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if (yc >= Math.min(a[1], b[1]) && yc < Math.max(a[1], b[1])) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) { var xa = R(xs[i]), xb = R(xs[i + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } }
  function star(g, cx, cy, r0, r1, n, rot, col) { var pts = []; for (var i = 0; i < n * 2; i++) { var a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } polyF(g, pts, col); }
  function puff(g, x, y, r, k) { if (r < 1) return; circ(g, x, y, r + 1, INK); circ(g, x, y, r, k > 0.5 ? '#7E7890' : '#5E5A72'); circ(g, x - r * 0.25, y - r * 0.3, r * 0.6, k > 0.5 ? '#B4AEC4' : '#8A84A0'); }
  function smoke(t, x, y, t0, n, spread, life, seed, rise) {   // a cluster of flat smoke puffs that grow, drift up and shrink away
    F.fx.push(function (g, ox, oy) { var a = t - t0; if (a < 0 || a > life) return; var u = a / life;
      for (var i = 0; i < n; i++) { var hx = hsh(seed, i) - 0.5, hy = hsh(seed + 1, i), d = eo(u) * spread, r = (4 + hsh(seed + 2, i) * 6) * (u < 0.2 ? eo(u / 0.2) : 1 - ei((u - 0.2) / 0.8) * 0.9);
        puff(g, x + hx * d * 2 - ox, y - hy * d * 0.6 - (rise || 10) * u - ox * 0 - oy, r, hsh(seed + 3, i)); } }); }
  function boom(t, x, y, t0, size, seed) {   // an explosion on the deck: a star flash (80 ms), a fireball (2 flat tones), smoke, flying splinters
    F.fx.push(function (g, ox, oy) { var a = t - t0; if (a < 0 || a > 900) return; x -= 0; var X = x - ox, Y = y - oy;
      if (a < 90) star(g, X, Y - 6, size * 0.45, size * 1.3, 7, a * 0.01 + seed, '#FFF6C0');
      if (a < 260) { var r = size * (0.5 + 0.7 * eo(a / 120)) * (a > 160 ? 1 - (a - 160) / 100 : 1); circ(g, X, Y - 6, r, '#FF7A2A'); circ(g, X - 1, Y - 8, r * 0.6, '#FFC24A'); if (a < 140) circ(g, X - 1, Y - 9, r * 0.3, '#FFF6C0'); }
      for (var i = 0; i < 7; i++) { var ang = -Math.PI * (0.1 + 0.8 * hsh(seed, i)), sp = 0.09 + 0.08 * hsh(seed + 1, i), px2 = X + Math.cos(ang) * sp * a, py2 = Y - 4 + Math.sin(ang) * sp * a + 0.00022 * a * a; if (a < 700) { g.fillStyle = i % 2 ? '#94603A' : '#6E4226'; g.fillRect(R(px2), R(py2), 3, 2); } } });
    smoke(t, x, y - 6, t0 + 120, 6, size * 0.9, 900, seed + 11, 14);
    F.glows.push(function (t2) { var a = t2 - t0; return a >= 0 && a < 300 ? [x, y - 8, size * 2.2 * (1 - a / 300), '255,150,60', 0.7] : null; });
  }
  function drops(t, x, y, t0, n, seed, col, spd) {   // water drops / sparks flying in arcs
    F.fx.push(function (g, ox, oy) { var a = t - t0; if (a < 0 || a > 900) return;
      for (var i = 0; i < n; i++) { var ang = -Math.PI * (0.08 + 0.84 * hsh(seed, i)), sp = (spd || 0.12) * (0.5 + hsh(seed + 1, i)), px2 = x + Math.cos(ang) * sp * a, py2 = y + Math.sin(ang) * sp * a + 0.0004 * a * a; if (py2 > FEET + 6) continue;
        g.fillStyle = hsh(seed + 2, i) > 0.6 ? col[1] : col[0]; g.fillRect(R(px2 - ox), R(py2 - oy), 2, 2); } }); }

  /* light: soft pools quantised to three flat rings (ART-DIRECTION R0), added on top */
  function drawGlow(g, x, y, r, rgb, a) { if (r < 2 || a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
    [[1, 0.16], [0.66, 0.22], [0.36, 0.32]].forEach(function (q) { var rr = r * q[0]; g.fillStyle = 'rgba(' + rgb + ',' + (a * q[1]).toFixed(3) + ')'; g.beginPath(); for (var yy = Math.floor(-rr); yy <= Math.ceil(rr); yy++) { var v = (yy + 0.5) / rr; if (Math.abs(v) > 1) continue; var hw = rr * Math.sqrt(1 - v * v); g.rect(R(x - hw), R(y + yy), R(hw * 2), 1); } g.fill(); });
    g.restore(); }

  /* ============================================================ THE SCRIPTS (ms). Each clip fills F; positions in WORLD art px (the fight page's 640x360) */
  var SCRIPT = { king: {}, duchess: {} };

  // ---------------- KING SALTMARROW: (a) the boarding: he rises out of the sea behind our rail with his lanterns lit, steps over it, plants the trident, name card
  SCRIPT.king.enter = { len: 3800, run: function (t) {
    var T = { rise: 950, step: 1000, top: 1250, land: 1480, plant: 1700, bar: 1760, card: 2150 };
    var g = hitStop(t, [[T.land, 70], [T.plant + 40, 60]]);
    var x, y, behind = false, lean = 0, lift = 0, tri = { hx: -30, hy: -58, a: 0 }, lampK = 1 + 0.5 * Math.max(0, 1 - Math.abs(g - 380) / 260);
    if (g < T.rise) { var u = eo(g / T.rise); x = BX + RX; y = lerp(298, 236, u); behind = true; tri = { hx: -26, hy: -74, a: -0.08 }; }
    else if (g < T.top) { var u2 = eio(seg(g, T.step, T.top)); x = BX + RX - 8 * u2; y = lerp(236, 204, u2); behind = true; lean = -0.2 * u2; tri = { hx: -26, hy: -74, a: -0.08 }; }
    else if (g < T.land) { var u3 = seg(g, T.top, T.land); x = lerp(BX + RX - 8, BX, u3); y = lerp(204, FEET, ei(u3)) - Math.sin(u3 * Math.PI) * 10; lean = 0.3; tri = { hx: -30, hy: -70, a: -0.1 }; }
    else { x = BX; y = FEET; var sq = seg(g, T.land, T.land + 160); lean = 0.3 * (1 - sq); var up = seg(g, T.land + 60, T.plant), dn = seg(g, T.plant, T.plant + 70);
      tri = { hx: -30, hy: lerp(lerp(-58, -76, eo(up)), -58, dn), a: 0 }; if (g >= T.plant) lampK = 1 + 0.9 * Math.max(0, 1 - (g - T.plant) / 420); }
    F.boss = { x: x, y: y, behind: behind, pose: { t: g, stage: 0, act: { lean: lean, tri: tri, lampK: lampK, cape: g < T.top ? 6 : 0 } } };
    // the sea boils behind the rail; water pours off him as he rises
    if (g < T.top + 100) F.fx.push(function (gg, ox, oy) { for (var i = 0; i < 16; i++) { var bx2 = BX + RX - 40 + hsh(i, 1) * 80, ph = (g / 260 + hsh(i, 2)) % 1, by2 = 205 - ph * 10; gg.fillStyle = ph < 0.5 ? '#BFF4F0' : '#3AA0B0'; gg.fillRect(R(bx2 - ox), R(by2 - oy), 2, 2); }
      if (g < T.rise + 200) for (var j = 0; j < 6; j++) { var sx2 = BX + RX - 22 + j * 9, len = 10 + hsh(j, 4) * 14, yy = y - 70 + ((g / 6 + j * 17) % 50); gg.fillStyle = '#3AA0B0'; gg.fillRect(R(sx2 - ox), R(yy - oy), 1, R(len * 0.4)); gg.fillStyle = '#BFF4F0'; gg.fillRect(R(sx2 - ox), R(yy - oy), 1, 2); } });
    F.rail = behind;
    if (g < 700) F.fx.push(function (gg, ox, oy) { var a = g + 120; for (var i = 0; i < 26; i++) { var ang = -Math.PI * (0.3 + 0.4 * hsh(i, 61)), sp = 0.12 + 0.12 * hsh(i, 62), px2 = BX + RX - 20 + hsh(i, 63) * 40 + Math.cos(ang) * sp * a, py2 = 206 + Math.sin(ang) * sp * a + 0.0004 * a * a; if (py2 > 210) continue; gg.fillStyle = hsh(i, 64) > 0.5 ? '#E8FFF9' : '#3AA0B0'; gg.fillRect(R(px2 - ox), R(py2 - oy), 2 + (i % 2), 2 + (i % 2)); } });
    F.cut = { a: t + 110, life: 1600, fx: x - 8, fy: y - 112 };
    // the landing: shake, a ring of water on the planks, drops, the crew flinch
    shake(t, T.land, 5, 380); shake(t, T.plant, 3, 240);
    if (g >= T.land) { drops(g, BX - 4, FEET - 2, T.land, 22, 31, ['#3AA0B0', '#BFF4F0'], 0.13);
      F.fx.push(function (gg, ox, oy) { var a = g - T.land; if (a > 700) return; var r = 8 + 60 * eo(a / 600), w = Math.max(1, 3 * (1 - a / 700)); gg.fillStyle = '#3AA0B0'; for (var k = -1; k <= 1; k += 2) gg.fillRect(R(BX + k * r - ox - (k < 0 ? w * 3 : 0)), R(FEET + 2 - oy), R(w * 3), R(w)); gg.fillStyle = '#BFF4F0'; gg.fillRect(R(BX - r - ox), R(FEET + 1 - oy), 3, 1); gg.fillRect(R(BX + r - ox), R(FEET + 1 - oy), 3, 1); }); }
    if (g >= T.plant) drops(g, BX - 30, FEET, T.plant, 10, 57, ['#E0AC48', '#FFE08A'], 0.1);
    crew.forEach(function (c, i) { var a = g - T.land - i * 30; if (a > 0 && a < 260) { F.crew[i].anim = 'crouch'; F.crew[i].tick = a < 130 ? 0 : 2; } });
    if (g >= T.bar) F.bossUI = { in: seg(g, T.bar, T.bar + 220), stage: 0, hp: 1, segs: [1, 1, 1] };
    if (t >= T.card) F.card = { a: t - T.card };
  } };

  // ---------------- KING: (b) THE KING'S TIDE: the trident goes white (the tell), slams the deck, a wave rolls over all three of us
  SCRIPT.king.attack = { len: 2800, run: function (t) {
    var T = { up: 120, tell: 240, slam: 640, hit: 700, wave: 700 }, g = hitStop(t, [[T.hit, 90]]);
    var hx, hy, a, lean;
    if (g < T.slam) { var u = eio(seg(g, T.up, T.slam - 60)); hx = lerp(-30, -6, u); hy = lerp(-58, -124, u); a = lerp(0, -0.55, u); lean = -0.4 * u; }
    else if (g < T.hit) { var u2 = ei(seg(g, T.slam, T.hit)); hx = lerp(-6, -44, u2); hy = lerp(-124, -52, u2); a = lerp(-0.55, -1.95, u2); lean = lerp(-0.4, 1, u2); }
    else { var u3 = eio(seg(g, 1700, 2400)); hx = lerp(-44, -30, u3); hy = lerp(-52, -58, u3); a = lerp(-1.95, 0, u3); lean = lerp(1, 0, u3); }
    var tell = g >= T.tell && g < T.slam + 30 ? 1 : 0;
    F.boss = { x: BX, y: FEET, pose: { t: g, stage: 0, tell: tell, act: { lean: lean, tri: { hx: hx, hy: hy, a: a }, lampK: 1 + (g > T.tell && g < T.hit + 300 ? 0.7 : 0) } } };
    F.tag = { a: t - 120, txt: "THE KING'S TIDE", life: 1300 };
    F.cut = { a: t - 120, life: 900, fx: BX - 20, fy: FEET - 140 };
    shake(t, T.hit, 6, 420);
    // THE WAVE: rises at the trident's tines and rolls left over the deck
    var x0 = BX - 70, front = function (gg) { return x0 - 440 * eio(seg(gg, T.wave, T.wave + 650)); };
    if (g >= T.wave) {
      F.fxFront.push(function (gg, ox, oy) { var a2 = g - T.wave; if (a2 > 1500) return; var fx = front(g), H = 40 * eo(a2 / 160) * (a2 > 650 ? 1 - eio((a2 - 650) / 500) : 1), tail = Math.min(x0 + 10, fx + 150 + a2 * 0.1);
        if (H < 1) return; var yb = FEET + 6;
        var top = function (x) { var d = (x - fx) / Math.max(1, tail - fx); return yb - H * (d < 0.12 ? eo(d / 0.12) : 1 - 0.55 * ei((d - 0.12) / 0.88)) - Math.sin(x * 0.2 + g / 60) * 1.5; };
        var pts = [], pts2 = [], x;
        for (x = fx; x <= tail; x += 3) pts.push([x - ox, top(x) - oy]); pts.push([tail - ox, yb - oy]); pts.push([fx - ox, yb - oy]);
        polyF(gg, pts, '#1E6A80');
        for (x = fx; x <= tail; x += 3) pts2.push([x - ox, top(x) + H * 0.35 - oy]); pts2.push([tail - ox, yb - oy]); pts2.push([fx - ox, yb - oy]); polyF(gg, pts2, '#0E3A50');
        // the curling crest and foam
        var cx = fx + 6, cy = top(fx + 10); polyF(gg, [[fx - 8 - ox, cy + 6 - oy], [fx + 2 - ox, cy - 6 - oy], [fx + 18 - ox, cy - 2 - oy], [fx + 10 - ox, cy + 8 - oy]], '#3AA0B0');
        gg.fillStyle = '#BFF4F0'; for (x = fx - 6; x < tail; x += 4) { var yy = top(x); gg.fillRect(R(x - ox), R(yy - oy) - 1, 3, 2); if (hsh(R(x), 3) > 0.7) gg.fillRect(R(x - ox), R(yy - oy) - 4 - R(hsh(R(x), 5) * 4), 2, 2); }
        gg.fillStyle = '#3AA0B0'; for (x = fx; x < tail; x += 7) gg.fillRect(R(x - ox), R(top(x) + 6 - oy), 5, 1);
        gg.fillStyle = '#E8FFF9'; gg.fillRect(R(fx - 9 - ox), R(cy - 7 - oy), 4, 2); gg.fillRect(R(fx - 4 - ox), R(cy - 10 - oy), 3, 2); });
      // the spray at the impact, the puddle that drains
      drops(g, x0, FEET - 2, T.wave, 26, 71, ['#3AA0B0', '#BFF4F0'], 0.16);
      F.fx.push(function (gg, ox, oy) { var a2 = g - T.wave - 500; if (a2 < 0 || a2 > 1500) return; var k = 1 - eio(a2 / 1500); gg.fillStyle = 'rgba(58,160,176,' + (0.6 * k).toFixed(2) + ')'; for (var i = 0; i < 6; i++) { var px2 = 90 + i * 55 + hsh(i, 2) * 20, w = (20 + hsh(i, 3) * 30) * k; gg.fillRect(R(px2 - ox), R(FEET - 1 + (i % 2) * 3 - oy), R(w), 2); } });
      F.glows.push(function () { return [x0, FEET - 20, 46 * (1 - seg(g, T.hit, T.hit + 400)), '120,240,230', 0.5]; });
    }
    // the crew are swept off their feet as the wave passes each of them
    var hitAt = function (cx) { var lo = T.wave, hi = T.wave + 650; for (var k = 0; k <= 60; k++) { var tt = lo + (hi - lo) * k / 60; if (front(tt) <= cx + 12) return tt; } return hi; };
    var tc = hitAt(200 + CX), tw = hitAt(150 + CX), ts = hitAt(107 + CX);
    crewHit(g, 2, tc, 16, 644, { lift: 14 }); crewHit(g, 1, tw, 14, 286); crewHit(g, 0, ts, 12, 301);
    num(g, tc + 10, 214, 190, 644, { ours: true, step: 3, k: 1.25 }); num(g, tw + 10, 150, 150, 286, { ours: true, step: 1 }); num(g, ts + 10, 104, 178, 301, { ours: true, step: 1 });
    F.bossUI = { in: 1, stage: 0, hp: 0.86, segs: [0.58, 1, 1] };
  } };

  // ---------------- KING: (c) the stage change: the captain lands a CRIT, the first bar breaks, his robe tears into the sea and he rises on it, the lanterns turn drowned-green
  SCRIPT.king.stage = { len: 2300, run: function (t) {
    var T = { dash: 0, slash: 230, back: 420, home: 700, brk: 470, morph: 640, morphEnd: 1150, band: 980 }, g = hitStop(t, [[T.slash, 110], [T.morph + 200, 90]]);
    captainStrike(g, T, BX);
    var st = eio(seg(g, T.morph, T.morphEnd));
    var stag = seg(g, T.slash, T.slash + 200) * (1 - seg(g, T.brk + 100, T.morph + 100));
    F.boss = { x: BX + R(4 * stag), y: FEET, pose: { t: g, stage: st, white: g >= T.slash && g < T.slash + 70 ? 1 : 0, act: { lean: -0.5 * stag + (g > T.morph && g < T.morphEnd ? -0.3 : 0), tri: { hx: -30, hy: lerp(-58, -70, st), a: lerp(0, -0.12, st) }, lampK: 1 + 1.4 * Math.max(0, 1 - Math.abs(g - (T.morph + 300)) / 400), cape: 10 * st } } };
    num(g, T.slash, BX - 84, FEET - 104, 2480, { step: 3, crit: true, k: 1.3, life: 1300 });
    shake(t, T.slash, 4, 200); shake(t, T.morph + 200, 7, 500);
    // the robe tears: shreds of drowned velvet fly off as the water takes his legs
    if (g > T.morph) F.fxFront.push(function (gg, ox, oy) { var a = g - T.morph; if (a > 1400) return;
      for (var i = 0; i < 10; i++) { var ang = -Math.PI * (0.15 + 0.7 * hsh(i, 41)), sp = 0.06 + 0.07 * hsh(i, 42), px2 = BX - 24 + hsh(i, 43) * 50 + Math.cos(ang) * sp * a, py2 = FEET - 20 + hsh(i, 44) * 14 + Math.sin(ang) * sp * a + 0.00018 * a * a, s2 = 3 + R(hsh(i, 45) * 4);
        polyF(gg, [[px2 - ox, py2 - oy], [px2 + s2 - ox, py2 - 1 - oy], [px2 + s2 - 1 - ox, py2 + s2 - oy], [px2 - 1 - ox, py2 + s2 - 2 - oy]], i % 3 ? '#22495C' : '#B07A26'); } });
    if (g > T.morph + 150) drops(g, BX, FEET - 10, T.morph + 150, 30, 91, ['#3AA0B0', '#E8FFF9'], 0.17);
    if (g > T.morph + 150 && g < T.morph + 420) F.tint = { col: '25,211,197', a: 0.22 * (1 - seg(g, T.morph + 150, T.morph + 420)) };
    var b = seg(g, T.brk, T.brk + 250);
    F.bossUI = { in: 1, stage: g >= T.brk + 120 ? 1 : 0, hp: g < T.slash ? 0.71 : g < T.brk ? 0.67 : 1, segs: [g < T.slash ? 0.08 : 0, 1, 1], brk: g >= T.brk ? { a: g - T.brk, i: 0 } : null };
    if (t >= T.band) F.band = { a: t - T.band, txt: 'KING SALTMARROW: ANGRY' };
    F.cut = { a: t - 560, life: 1640, fx: BX - 8, fy: FEET - 118 - 10 * st };
  } };

  // the captain dashes in, cuts (a big crit), hops back home: shared by both stage clips
  function captainStrike(g, T, bx) {
    var s = F.crew[2], c = crew[2], target = bx - 62 - c.x;
    if (g < T.dash + 90) { s.anim = 'crouch'; s.tick = g < T.dash + 45 ? 0 : 2; }
    else if (g < T.slash) { var u = eio(seg(g, T.dash + 90, T.slash)); s.anim = 'dash'; s.tick = 0; s.dx = R(target * u); }
    else if (g < T.back) { var a = g - T.slash; s.anim = 'flurry_c'; s.tick = Math.min(2, Math.floor(a / 45)); s.dx = target + R(4 * eo(a / 90)); }
    else if (g < T.home) { var u2 = seg(g, T.back, T.home); s.anim = u2 < 0.5 ? 'jump' : 'fall'; s.tick = 0; s.dx = R(target * (1 - eio(u2))); s.dy = -R(Math.sin(u2 * Math.PI) * 18); }
    else if (g < T.home + 140) { s.anim = 'land'; s.tick = g - T.home < 70 ? 0 : 2; }
    // the cut itself: a gold crescent
    if (g >= T.slash && g < T.slash + 160) F.fxFront.push(function (gg, ox, oy) { var a = g - T.slash, x = c.x + target + 30, y = FEET - 44, k = a < 60 ? eo(a / 60) : 1 - (a - 60) / 100, pts = [], i;
      for (i = 0; i <= 12; i++) { var an = -1.3 + 2.4 * i / 12; pts.push([x + Math.cos(an) * 30 - ox, y + Math.sin(an) * 36 - oy]); } for (i = 12; i >= 0; i--) { var an2 = -1.3 + 2.4 * i / 12; pts.push([x - 9 * k + Math.cos(an2) * 24 - ox, y + Math.sin(an2) * 30 - oy]); }
      polyF(gg, pts, a < 70 ? '#FFF6C0' : '#FFD23C'); if (a < 50) star(gg, x + 24 - ox, y - oy, 5, 18, 4, 0.4, '#FFF6C0'); });
  }

  // ---------------- LADY CORDITE: (a) the boarding: her ship fires three shots onto our deck; in the smoke a tall wig and a slow match light up; the smoke clears; her gun ports open
  SCRIPT.duchess.enter = { len: 3800, run: function (t) {
    var T = { f1: -330, f2: -180, f3: -30, i1: 0, i2: 150, i3: 300, sil: 420, ember: 800, clear: 1100, clearEnd: 1800, p0: 1850, fan: 2270, bar: 2150, card: 2400 }, g = hitStop(t, [[T.i3, 60]]);
    // the enemy ship's guns (its hull ports in the backdrop) flash, three balls arc onto our deck
    [[T.f1, T.i1, 548, 190, BX - 24], [T.f2, T.i2, 590, 194, BX + 14], [T.f3, T.i3, 634, 190, BX + 36]].forEach(function (s, i) {
      var a = g - s[0]; if (a >= 0 && a < 160) F.fx.push(function (gg, ox, oy) { star(gg, s[2] - ox, s[3] - oy, 6, 22 * (1 - a / 200), 6, 0.3 + i, '#FFC24A'); circ(gg, s[2] - ox, s[3] - oy, 6 * (1 - a / 160) + 2, '#FFF6C0'); });
      smoke(g, s[2] - 4, s[3], s[0] + 40, 4, 14, 900, 60 + i * 7, 8);
      if (g >= s[0] && g < s[1]) { var u = (g - s[0]) / (s[1] - s[0]), bx = lerp(s[2] - 8, s[4], u), by = lerp(s[3], FEET - 2, u) - Math.sin(u * Math.PI) * 40;
        F.fx.push(function (gg, ox, oy) { circ(gg, bx - ox, by - oy, 5, INK); circ(gg, bx - ox, by - oy, 4, '#3A4050'); gg.fillStyle = '#6A7080'; gg.fillRect(R(bx - 2 - ox), R(by - 2 - oy), 2, 2); }); }
      boom(g, s[4], FEET, s[1], i === 0 ? 24 : 18, 100 + i * 13); shake(t, s[1], i === 0 ? 7 : 5, 320);
    });
    // the smoke bank she stands in (thick until T.clear, then it rolls away to both sides)
    var cl = eio(seg(g, T.clear, T.clearEnd));
    if (g > T.i1 && g < T.clearEnd + 400) F.fxFront.push(function (gg, ox, oy) { var k = seg(g, T.i1, T.i3 + 200);
      // the smoke hugs the deck and her skirts: the tower wig and its little ship rise OUT of it (weakest-second fix)
      for (var i = 0; i < 20; i++) { var hx = hsh(i, 201) - 0.5, side = hx < 0 ? -1 : 1, x = BX + hx * 110 + side * cl * 120 + Math.sin(g / 500 + i) * 3, y = FEET - 6 - hsh(i, 202) * (Math.abs(hx) > 0.25 ? 90 : 54) - cl * 16, r = (9 + hsh(i, 203) * 11) * k * (1 - cl * 0.8);
        puff(gg, x - ox, y - oy, r, hsh(i, 204)); } });
    // a warm backlight from the burning powder behind her, so the silhouette reads
    F.glowsBack.push(function () { var a = g - T.i1; return a > 0 && g < T.clearEnd ? [BX + 4, FEET - 70, 80 * (1 - 0.4 * seg(g, T.clear, T.clearEnd)), '255,130,60', 0.55 * (1 - seg(g, T.clear, T.clearEnd))] : null; });
    if (g >= T.ember && g < T.ember + 220) F.fxFront.push(function (gg, ox, oy) { var a = g - T.ember, an0 = BOSSES.duchess.draw(mk(1, 1).getContext('2d'), BX, FEET, { t: g, act: { holder: 0.6 } }); star(gg, an0.tip[0] - ox, an0.tip[1] - oy, 3, 16 * (1 - a / 220), 6, a / 50, '#FFC24A'); gg.fillStyle = '#FFF6C0'; gg.fillRect(R(an0.tip[0] - ox) - 1, R(an0.tip[1] - oy) - 1, 3, 3); });
    var vis = g >= T.sil, dark = 1 - eio(seg(g, T.clear, T.clearEnd));
    var ports = [0, 1, 2, 3].map(function (i) { return eo(seg(g, T.p0 + i * 100, T.p0 + i * 100 + 90)); });
    var hold = g < T.ember ? 0.6 : 0.6 - 0.6 * eo(seg(g, T.ember + 200, T.ember + 600));
    if (vis) F.boss = { x: BX, y: FEET, dark: dark * 0.88, pose: { t: g, stage: 0, act: { ports: ports, holder: hold, fan: g < T.fan ? 0 : eo(seg(g, T.fan, T.fan + 80)), lampK: g < T.ember ? 0 : 1 + 1.6 * Math.max(0, 1 - (g - T.ember) / 400) } } };
    if (vis) F.emberOnly = g < T.ember ? 0 : 1;
    F.cut = { a: t - 700, life: 1450, fx: BX - 14, fy: FEET - 110 };
    if (g >= T.ember) drops(g, BX - 26, FEET - 106, T.ember, 14, 303, ['#FF7A2A', '#FFF6C0'], 0.08);
    [0, 1, 2, 3].forEach(function (i) { var a = g - (T.p0 + i * 100 + 80); if (a >= 0 && a < 120) shake(t, T.p0 + i * 100 + 80, 2, 120); });
    if (g >= T.bar) F.bossUI = { in: seg(g, T.bar, T.bar + 220), stage: 0, hp: 1, segs: [1, 1, 1] };
    if (t >= T.card) F.card = { a: t - T.card };
  } };

  // ---------------- LADY CORDITE: (b) BROADSIDE GOWN: the muzzles go white (the tell), the match runs along the gold rail, four ports fire in a ripple
  SCRIPT.duchess.attack = { len: 2800, run: function (t) {
    var T = { open: 60, tell: 260, match: 420, f: [700, 800, 900, 1000], fly: 260 }, g = hitStop(t, [[T.f[0] + T.fly, 60], [T.f[3] + T.fly, 80]]);
    var ports = [0, 1, 2, 3].map(function (i) { return g < 2300 ? eo(seg(g, T.open + i * 40, T.open + i * 40 + 120)) : 1 - eo(seg(g, 2300 + i * 60, 2420 + i * 60)); });
    var rec = 0; T.f.forEach(function (f) { var a = g - f; if (a >= 0) rec += a < 60 ? 2 * eo(a / 60) : 2 * (1 - eo(clamp((a - 60) / 400, 0, 1))); });
    var hold = g < T.tell ? 0 : g < T.f[0] ? eo(seg(g, T.tell, T.match)) : 1 - eio(seg(g, 1300, 1800));
    var tell = g >= T.tell && g < T.f[0] ? 1 : 0;
    F.boss = { x: BX, y: FEET, pose: { t: g, stage: 0, tell: tell, act: { ports: ports, recoil: rec, aim: 0.05, holder: hold, fan: 1, lampK: 1 + (g > T.match && g < T.f[3] ? 0.8 : 0) } } };
    F.tag = { a: t - 120, txt: 'BROADSIDE GOWN', life: 1300 };
    F.cut = { a: t - 160, life: 640, fx: BX - 8, fy: FEET - 52 };
    var an = BOSSES.duchess.draw(mk(1, 1).getContext('2d'), BX, FEET, F.boss.pose);   // where the muzzles are this frame
    // the match runs along the gold rail: a spark from the front to the back
    if (g >= T.match && g < T.f[0] + 40) F.fx.push(function (gg, ox, oy) { var u = seg(g, T.match, T.f[0]), x = lerp(BX - 44, BX + 40, u), y = FEET - 21; star(gg, x - ox, y - oy, 2, 6, 4, g / 40, '#FFC24A'); gg.fillStyle = '#FFF6C0'; gg.fillRect(R(x - ox), R(y - oy), 2, 2); });
    var targets = [[200 + CX, 2], [150 + CX, 1], [107 + CX, 0], [200 + CX, 2]], dmg = [318, 240, 226, 337];
    T.f.forEach(function (f, i) { var m = an.ports[i], tg = targets[i], hitT = f + T.fly, X0 = m[0], Y0 = m[1], X1 = tg[0] + (i === 3 ? 6 : 0), Y1 = FEET - 26;
      var a = g - f; if (a >= 0 && a < 110) F.fxFront.push(function (gg, ox, oy) { star(gg, X0 - 4 - ox, Y0 - oy, 4, 16 * (1 - a / 140), 5, 1 + i, '#FFC24A'); circ(gg, X0 - 3 - ox, Y0 - oy, 5 * (1 - a / 110) + 1, '#FFF6C0'); });
      smoke(g, X0 - 6, Y0, f + 20, 4, 12, 1100, 400 + i * 9, 10);
      if (g >= f && g < hitT) { var u = (g - f) / T.fly, bx = lerp(X0 - 4, X1, u), by = lerp(Y0, Y1, u) - Math.sin(u * Math.PI) * 26;
        F.fxFront.push(function (gg, ox, oy) { gg.fillStyle = '#B4AEC4'; for (var k = 1; k < 5; k++) { var uu = Math.max(0, u - k * 0.06), tx = lerp(X0 - 4, X1, uu), ty = lerp(Y0, Y1, uu) - Math.sin(uu * Math.PI) * 26; gg.fillRect(R(tx - ox) - 1, R(ty - oy) - 1, 3 - (k > 2 ? 1 : 0), 3 - (k > 2 ? 1 : 0)); }
          circ(gg, bx - ox, by - oy, 5, INK); circ(gg, bx - ox, by - oy, 4, '#3A4050'); gg.fillStyle = '#6A7080'; gg.fillRect(R(bx - 2 - ox), R(by - 2 - oy), 2, 2); }); }
      boom(g, X1, Y1 + 10, hitT, 14, 500 + i * 17); shake(t, hitT, 4, 260);
      F.glows.push(function () { var a2 = g - f; return a2 >= 0 && a2 < 200 ? [X0 - 4, Y0, 30 * (1 - a2 / 200), '255,160,60', 0.8] : null; });
    });
    var h0 = T.f[0] + T.fly, h3 = T.f[3] + T.fly;
    crewHit(g, 2, h0, 10, 318, { air: 300 }); if (g >= h3) { F.crew[2].hp -= 337; } crewHit(g, 1, T.f[1] + T.fly, 13, 240); crewHit(g, 0, T.f[2] + T.fly, 12, 226);
    if (g >= h3 && g < h3 + 70) F.crew[2].white = 1;
    // the captain's number: one slot that counts up when the second ball lands (the fight page's number ladder)
    num(g, h0 + 10, 214, 190, g >= h3 ? 655 : 318, { ours: true, step: g >= h3 ? 3 : 2, k: g >= h3 ? 1.25 : 1, from: 318, rollT: h3, bumpT: h3, life: 1500 });
    num(g, T.f[1] + T.fly + 10, 150, 150, 240, { ours: true, step: 1 }); num(g, T.f[2] + T.fly + 10, 104, 178, 226, { ours: true, step: 1 });
    F.bossUI = { in: 1, stage: 0, hp: 0.82, segs: [0.55, 1, 1] };
  } };

  // ---------------- LADY CORDITE: (c) the stage change: the captain's CRIT breaks the first bar; the porcelain face cracks, a shard falls; the lower hull bursts open: a second gun deck
  SCRIPT.duchess.stage = { len: 2300, run: function (t) {
    var T = { dash: 0, slash: 230, back: 420, home: 700, brk: 470, crack: 640, burst: 900, band: 1000 }, g = hitStop(t, [[T.slash, 110], [T.burst, 100]]);
    captainStrike(g, T, BX);
    var stag = seg(g, T.slash, T.slash + 200) * (1 - seg(g, T.brk + 100, T.crack + 100));
    var crack = g < T.crack ? 0 : g < T.crack + 160 ? 0.4 : 1, st = g >= T.burst ? 1 : 0;
    F.boss = { x: BX + R(4 * stag), y: FEET, pose: { t: g, stage: st, white: g >= T.slash && g < T.slash + 70 ? 1 : 0, act: { ports: [1, 1, 1, 1], holder: g > T.burst ? 0.4 + 0.3 * Math.sin(g / 120) * 0 : 0, fan: g < T.crack ? 1 : 1 - eo(seg(g, T.crack, T.crack + 90)), crack: crack, recoil: -R(3 * stag), lampK: 1 + 1.2 * Math.max(0, 1 - Math.abs(g - T.burst) / 400) } } };
    num(g, T.slash, BX - 84, FEET - 104, 1980, { step: 3, crit: true, k: 1.3, life: 1300 });
    shake(t, T.slash, 4, 200); shake(t, T.burst, 8, 520);
    // the shard of porcelain falls from her face, spinning
    if (g > T.crack + 160) F.fxFront.push(function (gg, ox, oy) { var a = g - T.crack - 160; if (a > 900) return; var x = BX - 14 - a * 0.02, y = FEET - 104 + 0.00016 * a * a; if (y > FEET + 2) y = FEET + 2; var r = a / 90;
      polyF(gg, [[x + Math.cos(r) * 3 - ox, y + Math.sin(r) * 3 - oy], [x + Math.cos(r + 2.2) * 3 - ox, y + Math.sin(r + 2.2) * 3 - oy], [x + Math.cos(r + 4) * 2 - ox, y + Math.sin(r + 4) * 2 - oy]], '#F4ECEE'); });
    // the lower hull bursts: planks fly outward, embers
    if (g >= T.burst) F.fxFront.push(function (gg, ox, oy) { var a = g - T.burst; if (a > 1300) return;
      for (var i = 0; i < 14; i++) { var ang = -Math.PI * (0.05 + 0.9 * hsh(i, 71)), sp = 0.08 + 0.1 * hsh(i, 72), x = BX - 40 + hsh(i, 73) * 80 + Math.cos(ang) * sp * a, y = FEET - 14 + Math.sin(ang) * sp * a + 0.0003 * a * a; if (y > FEET + 4) y = FEET + 4; var r = a / 80 * (hsh(i, 74) - 0.5);
        var pts = [[-5, -1.5], [5, -1.5], [5, 1.5], [-5, 1.5]].map(function (p) { return [x + p[0] * Math.cos(r) - p[1] * Math.sin(r) - ox, y + p[0] * Math.sin(r) + p[1] * Math.cos(r) - oy]; }); polyF(gg, pts, i % 2 ? '#94603A' : '#6E4226'); } });
    if (g >= T.burst) { drops(g, BX, FEET - 16, T.burst, 26, 333, ['#FF7A2A', '#FFF6C0'], 0.15); smoke(g, BX, FEET - 8, T.burst + 40, 8, 40, 1200, 444, 18); }
    if (g >= T.burst + 200) { var shp = [BX + 14, FEET - 152]; F.fxFront.push(function (gg, ox, oy) { var a = g - T.burst - 200; if (a < 120) star(gg, shp[0] + 4 - ox, shp[1] - oy, 2, 9, 5, 0.5, '#FFC24A'); }); smoke(g, shp[0] + 6, shp[1], T.burst + 220, 3, 8, 800, 555, 6); drops(g, BX - 8, FEET - 106, T.crack + 160, 12, 666, ['#FF7A2A', '#FFC24A'], 0.06); }
    if (g >= T.burst && g < T.burst + 240) F.tint = { col: '255,120,40', a: 0.22 * (1 - seg(g, T.burst, T.burst + 240)) };
    F.bossUI = { in: 1, stage: g >= T.brk + 120 ? 1 : 0, hp: g < T.slash ? 0.71 : g < T.brk ? 0.67 : 1, segs: [g < T.slash ? 0.08 : 0, 1, 1], brk: g >= T.brk ? { a: g - T.brk, i: 0 } : null };
    if (t >= T.band) F.band = { a: t - T.band, txt: 'LADY CORDITE: ANGRY' };
    F.cut = { a: t - 560, life: 1640, fx: BX - 6, fy: FEET - 100 };
  } };

  /* ============================================================ drawing */
  var BT = null, BTG = null;
  function drawScene(t) {
    var cam = { x: cam0.x, y: cam0.y };
    var ox0 = cam.x - F.sh[0], oy = cam.y - F.sh[1], ox = ox0 - MG;   // shake moves the camera by whole art px; ox = the art canvas's left edge (window - margin)
    ag.setTransform(1, 0, 0, 1, 0, 0); ag.globalAlpha = 1; ag.globalCompositeOperation = 'source-over'; ag.fillStyle = '#2A1E44'; ag.fillRect(0, 0, AW + 2 * MG, AH);
    var sx0 = Math.max(0, R(ox)), dx0 = sx0 - R(ox); ag.drawImage(EXT, sx0, R(oy + TOP), Math.min(640 - sx0, AW + 2 * MG - dx0), AH, dx0, 0, Math.min(640 - sx0, AW + 2 * MG - dx0), AH);
    F.glowsBack.forEach(function (fn) { var gl = fn(F.t); if (gl) drawGlow(ag, gl[0] - ox, gl[1] - oy, gl[2], gl[3], gl[4]); });   // light behind the people (a backlight)
    // the boss's shadow on the planks
    var B = F.boss;
    if (B && !B.behind) { ag.fillStyle = 'rgba(30,14,30,0.35)'; var sw = BOSS.id === 'duchess' ? 52 : 40; ag.beginPath(); for (var yy = -2; yy <= 2; yy++) { var hw = sw * Math.sqrt(1 - (yy / 3) * (yy / 3)); ag.rect(R(B.x - 4 - hw - ox), R(FEET + yy - oy), R(hw * 2), 1); } ag.fill(); }
    F.fx.forEach(function (f) { if (B && B.behind) f(ag, ox, oy); });
    // the crew's shadows (the fight page's shadow(): two flat dark bars) and the crew (the game's own figures, faces right)
    crew.forEach(function (c, i) { var s = F.crew[i], x = R(c.x + s.dx - ox), y = R(c.y - oy), w = c.id === 'cap' ? 9 : 8; ag.fillStyle = 'rgba(10,6,14,0.42)'; ag.fillRect(x - w, y + 1, 2 * w, 2); ag.fillRect(x - w + 3, y + 3, 2 * w - 6, 1); });
    crew.forEach(function (c, i) { var s = F.crew[i]; P.draw(ag, c.h, R(c.x + s.dx - ox), R(c.y + s.dy - oy), { anim: s.anim, tick: s.tick, white: s.white }); });
    // the boss
    var an = null;
    if (B) {
      if (!BT) { BT = mk(AW + 2 * MG + 400, AH + 400); BTG = BT.getContext('2d'); }
      BTG.clearRect(0, 0, BT.width, BT.height);
      an = BOSS.draw(BTG, R(B.x - ox) + 200, R(B.y - oy) + 200, B.pose);
      if (B.dark) { BTG.globalCompositeOperation = 'source-atop'; BTG.fillStyle = 'rgba(26,14,34,' + B.dark.toFixed(2) + ')'; BTG.fillRect(0, 0, BT.width, BT.height); BTG.globalCompositeOperation = 'source-over';
        if (F.emberOnly) { var tp = an.tip; BTG.fillStyle = '#FF7A2A'; BTG.fillRect(tp[0] - 1, tp[1] - 1, 3, 3); BTG.fillStyle = '#FFF6C0'; BTG.fillRect(tp[0], tp[1], 1, 1); } }
      if (B.behind) { ag.save(); ag.beginPath(); ag.rect(0, 0, AW + 2 * MG, R(212 - oy)); ag.clip(); ag.drawImage(BT, -200, -200); ag.restore(); }
      else ag.drawImage(BT, -200, -200);
      if (B.behind) { var rx0 = R(B.x - 80), rw = 180; ag.drawImage(RAIL, rx0, 0, rw, RAIL.height, R(rx0 - ox), R(196 - oy), rw, RAIL.height); }
    }
    F.fx.forEach(function (f) { if (!(B && B.behind)) f(ag, ox, oy); });
    F.fxFront.forEach(function (f) { f(ag, ox, oy); });
    // light: the boss's story light and focal glow, then the effects' lights
    if (an && !(B.dark > 0.5 && !F.emberOnly)) an.glows.forEach(function (gl) { drawGlow(ag, gl[0] - 200, gl[1] - 200, gl[2], gl[3], gl[4] * (B.dark ? 1 - B.dark * 0.5 : 1)); });
    else if (an && F.emberOnly) { var gl0 = an.glows[0]; drawGlow(ag, gl0[0] - 200, gl0[1] - 200, gl0[2], gl0[3], gl0[4]); }
    F.glows.forEach(function (fn) { var gl = fn(F.t); if (gl) drawGlow(ag, gl[0] - ox, gl[1] - oy, gl[2], gl[3], gl[4]); });
    if (F.tint) { ag.fillStyle = 'rgba(' + F.tint.col + ',' + F.tint.a.toFixed(3) + ')'; ag.fillRect(0, 0, AW + 2 * MG, AH); }
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.imageSmoothingEnabled = false; sg.drawImage(art, MG, 0, AW, AH, 0, 0, AW * K, AH * K);
    return { ox: ox0, oy: oy, an: an, aox: ox };
  }
  function sx(wx, o) { return (wx - o.ox) * K; } function sy(wy, o) { return (wy - o.oy) * K; }

  // ---- the game's UI, at screen resolution
  function txt(s, x, y, size, col, align, stroke) { sg.font = R(size) + "px 'Jersey 25', monospace"; sg.textAlign = align || 'center'; sg.textBaseline = 'middle'; sg.lineJoin = 'round'; sg.lineWidth = stroke || Math.max(5, size / 6); sg.strokeStyle = TXT_INK; sg.strokeText(s, x, y); sg.fillStyle = col; sg.fillText(s, x, y); }
  function hpBar(x, y, w, h, u, col) { sg.fillStyle = TXT_INK; sg.fillRect(R(x - 3 * U), R(y - 3 * U), R(w + 6 * U), R(h + 6 * U)); sg.fillStyle = '#05070F'; sg.fillRect(R(x), R(y), R(w), R(h)); sg.fillStyle = col; sg.fillRect(R(x), R(y), R(w * clamp(u, 0, 1)), R(h)); sg.fillStyle = 'rgba(255,255,255,0.35)'; sg.fillRect(R(x), R(y), R(w * clamp(u, 0, 1)), R(Math.max(2, h * 0.25))); }
  function skull(x, y, s, col) { var p = function (a, b, w, h, c) { sg.fillStyle = c; sg.fillRect(R(x + a * s), R(y + b * s), R(w * s), R(h * s)); }; p(0, 0, 10, 8, TXT_INK); p(1, 1, 8, 6, col); p(2, 3, 2, 2, TXT_INK); p(6, 3, 2, 2, TXT_INK); p(2, 7, 6, 3, TXT_INK); p(3, 7, 1, 2, col); p(5, 7, 1, 2, col); p(7, 7, 1, 2, col); }
  function drawCut(o) {   // 9:16 only: a manga cut-in panel in the top third, a 5x push on the boss (the same art pixels, bigger)
    var C = F.cut; if (!C || !V) return; var a = C.a; if (a < 0 || a > C.life) return;
    var z = 5, pw = 1000, ph = 300, x0 = 40, y0 = 300, sl = a < 110 ? (1 - eo(a / 110)) * SW : a > C.life - 110 ? -ei((a - C.life + 110) / 110) * SW : 0;
    var cw = pw / z, chh = ph / z, cx = clamp(C.fx - o.aox - cw / 2, 0, AW + 2 * MG - cw), cy = clamp(C.fy - o.oy - chh / 2, 0, AH - chh);
    var poly = [[x0 + 30 + sl, y0], [x0 + pw + sl, y0], [x0 + pw - 30 + sl, y0 + ph], [x0 + sl, y0 + ph]];
    sg.save(); sg.beginPath(); poly.forEach(function (q, i) { if (i) sg.lineTo(q[0], q[1]); else sg.moveTo(q[0], q[1]); }); sg.closePath();
    sg.lineJoin = 'miter'; sg.lineWidth = 18; sg.strokeStyle = TXT_INK; sg.stroke(); sg.lineWidth = 8; sg.strokeStyle = '#FFD23C'; sg.stroke(); sg.clip();
    sg.imageSmoothingEnabled = false; sg.drawImage(art, R(cx), R(cy), R(cw), R(chh), R(x0 + sl), y0, R(cw) * z, R(chh) * z);
    sg.restore(); sg.save(); sg.beginPath(); poly.forEach(function (q, i) { if (i) sg.lineTo(q[0], q[1]); else sg.moveTo(q[0], q[1]); }); sg.closePath(); sg.lineWidth = 3; sg.strokeStyle = '#8A5A1C'; sg.stroke(); sg.restore();
  }
  function drawUI(o) {
    sg.setTransform(1, 0, 0, 1, 0, 0);
    // the fight page's own HUD (cut from the live page: the level and buttons, coins, the four skill cards, the two mates)
    if (!V) { sg.drawImage(HUD.tl, 0, 0); sg.drawImage(HUD.tr, 828, 0); sg.drawImage(HUD.cards, 300, 515); sg.drawImage(HUD.mates, 0, 540); }
    else { sg.drawImage(HUD.cards, 56, 1600); sg.drawImage(HUD.mates, 40, 1430); }
    drawCut(o);
    // crew bars over their heads (green, the fight page's)
    crew.forEach(function (c, i) { var s = F.crew[i], cap = c.id === 'cap', w = (cap ? 64 : 52) * U, x = sx(c.x + s.dx, o) - w / 2, y = sy(c.y + s.dy - (cap ? 71 : 74), o); hpBar(x, y, w, (cap ? 9 : 8) * U, s.hp / c.max, s.hp / c.max < 0.4 ? '#FF6A5A' : '#4ADE6A'); });
    // the boss: three stage segments over his head + the top bar
    var BU = F.bossUI;
    if (BU && F.boss && o.an) { var a = BU.in, top = o.an.top, bw = 30 * U, gap = 4 * U, X = sx(F.boss.x, o) - (bw * 3 + gap * 2) / 2 - 4 * U, Y = sy(F.boss.y + (BOSS.id === 'king' ? -152 : -160), o);
      sg.globalAlpha = a; for (var k = 0; k < 3; k++) { var u = BU.segs[k], bx = X + k * (bw + gap); if (BU.brk && BU.brk.i === k && BU.brk.a < 400) { var q = BU.brk.a / 400; sg.fillStyle = '#FF3A2A'; for (var j = 0; j < 4; j++) sg.fillRect(R(bx + j * bw / 4 + (j - 1.5) * 30 * U * q), R(Y + 60 * U * q * q - 20 * U * q * (j % 2)), R(bw / 4 - 2), R(8 * U * (1 - q))); continue; } if (BU.brk && BU.brk.i === k) continue; hpBar(bx, Y, bw, 8 * U, u, '#E0403A'); }
      sg.globalAlpha = 1;
      // the top bar: STAGE tag, the name, the bar, three skulls (the fight page's boss frame)
      var W2 = 380 * U, H2 = 66 * U, cx = SW / 2, y0 = V ? 160 - (1 - eo(a)) * 120 : 6 + (1 - eo(a)) * -80;
      sg.globalAlpha = eo(a);
      sg.fillStyle = '#16040A'; sg.fillRect(R(cx - W2 / 2 - 3 * U), R(y0 - 3 * U), R(W2 + 6 * U), R(H2 + 6 * U)); sg.fillStyle = '#FF3C6E'; sg.fillRect(R(cx - W2 / 2), R(y0), R(W2), R(H2)); sg.fillStyle = '#2A0A16'; sg.fillRect(R(cx - W2 / 2 + 3 * U), R(y0 + 3 * U), R(W2 - 6 * U), R(H2 - 6 * U));
      var stg = ['STAGE I', 'STAGE II', 'STAGE III'][BU.stage]; sg.fillStyle = '#C8204A'; sg.fillRect(R(cx - W2 / 2 + 10 * U), R(y0 + 8 * U), R(86 * U), R(22 * U)); sg.strokeStyle = '#FF9AB4'; sg.lineWidth = U; sg.strokeRect(R(cx - W2 / 2 + 10 * U) + 0.5, R(y0 + 8 * U) + 0.5, R(86 * U), R(22 * U));
      txt(stg, cx - W2 / 2 + 53 * U, y0 + 20 * U, 20 * U, '#FFF4F8', 'center', 4 * U);
      txt(BOSS.name, cx + 50 * U, y0 + 20 * U, 22 * U, '#FFE6EE', 'center', 4 * U);
      var bx0 = cx - W2 / 2 + 10 * U, bw0 = 248 * U; sg.fillStyle = '#5A1428'; sg.fillRect(R(bx0), R(y0 + 36 * U), R(bw0), R(20 * U)); sg.fillStyle = '#FF3C6E'; sg.fillRect(R(bx0), R(y0 + 36 * U), R(bw0 * BU.hp), R(20 * U)); sg.fillStyle = '#FF9AB4'; sg.fillRect(R(bx0), R(y0 + 36 * U), R(bw0 * BU.hp), R(5 * U));
      for (var s2 = 0; s2 < 3; s2++) skull(cx + W2 / 2 - (104 - s2 * 33) * U, y0 + 35 * U, 2.4 * U, s2 < BU.stage ? '#5A4A5A' : '#F4F8FF');
      sg.globalAlpha = 1; }
    // the attack's name (the fight page's NEXT intent, as a red tag over the boss)
    if (F.tag && F.tag.a >= 0 && F.tag.a < F.tag.life && o.an) { var ta = F.tag.a, k2 = ta < 100 ? eo(ta / 100) : ta > F.tag.life - 150 ? 1 - (ta - F.tag.life + 150) / 150 : 1, ty = sy(F.boss.y - (BOSS.id === 'king' ? 172 : 180), o);
      sg.globalAlpha = k2; sg.font = R(26 * U) + "px 'Jersey 25', monospace"; var tw = sg.measureText(F.tag.txt).width + 24 * U, tx = clamp(sx(F.boss.x, o), tw / 2 + 10, SW - tw / 2 - 10);
      sg.fillStyle = TXT_INK; sg.fillRect(R(tx - tw / 2 - 3 * U), R(ty - 17 * U), R(tw + 6 * U), R(34 * U)); sg.fillStyle = '#7A1622'; sg.fillRect(R(tx - tw / 2), R(ty - 14 * U), R(tw), R(28 * U)); sg.fillStyle = '#FF3A2A'; sg.fillRect(R(tx - tw / 2), R(ty - 14 * U), R(tw), R(3 * U));
      txt(F.tag.txt, tx, ty + 1 * U, 26 * U, '#FFE0C0', 'center', 4 * U); sg.globalAlpha = 1; }
    // the CAPTAIN panel (bottom left, the fight page's)
    var cs = F.crew[2], px = V ? 40 : 10, py = V ? 1530 : 606, pw = V ? 600 : 276;
    txt('♥', px + 14 * U, py - 22 * U, 26 * U, '#FF3C5A', 'center', 4 * U); txt('CAPTAIN', px + 36 * U, py - 20 * U, 26 * U, '#D8E2F8', 'left', 4 * U);
    sg.fillStyle = '#353A47'; sg.fillRect(R(px), R(py), R(pw), R(34 * U)); sg.fillStyle = '#05070F'; sg.fillRect(R(px + 4 * U), R(py + 4 * U), R(pw - 8 * U), R(26 * U));
    var hu = cs.hp / crew[2].max; sg.fillStyle = hu < 0.4 ? '#E0403A' : '#3FD66E'; sg.fillRect(R(px + 4 * U), R(py + 4 * U), R((pw - 8 * U) * hu), R(26 * U)); sg.fillStyle = hu < 0.4 ? '#A01E1E' : '#17964A'; sg.fillRect(R(px + 4 * U), R(py + 20 * U), R((pw - 8 * U) * hu), R(10 * U));
    txt(fmtN(cs.hp) + ' / ' + fmtN(crew[2].max), px + pw / 2, py + 17 * U, 28 * U, '#FFFFFF', 'center', 5 * U);
    // damage numbers (the fight page's pop and rise; a bit bigger, for a phone)
    F.nums.forEach(function (n) { var a = n.a, PX = n.ours ? [22, 30, 40, 52] : [26, 34, 42, 52], sc = a < 60 ? 0.6 + 0.7 * eo(a / 60) : a < 160 ? 1.3 - 0.3 * eo((a - 60) / 100) : 1; if (n.bump < 140) sc *= 1 + 0.22 * (1 - n.bump / 140);
      var size = PX[n.step] * 1.35 * n.k * sc * U, x = clamp(sx(n.x, o), size * 1.6, SW - size * 1.6), y = sy(n.y, o) - 28 * U * eo(Math.min(a, 500) / 500), col = n.ours ? NCOL.them[n.step] : NCOL.us[n.step];
      sg.globalAlpha = n.al;
      if (n.step === 3 && a < 110) { sg.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - a / 110)).toFixed(2) + ')'; sg.beginPath(); sg.ellipse(x, y, size * 0.3 * n.s.length + 14, size * 0.5, 0, 0, Math.PI * 2); sg.fill(); }
      if (n.step >= 2) { sg.font = R(size) + "px 'Jersey 25', monospace"; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.lineJoin = 'round'; sg.lineWidth = Math.max(5, size / 6) + 4 * U; sg.strokeStyle = n.ours ? '#FFB0A0' : '#C8962C'; sg.strokeText(n.s, x, y); }
      txt(n.s, x, y, size, col); if (n.crit) txt('CRIT', x, y - size * 0.72, 24 * U, '#FFE27A'); sg.globalAlpha = 1; });
    // the red stage band (the fight page's "THE WARDEN: ANGRY")
    if (F.band) { var ba = F.band.a, xo = ba < 120 ? -SW * (1 - eo(ba / 120)) : 0, by = V ? 166 : 96, bh = 64 * U;
      sg.fillStyle = 'rgba(60,6,14,0.93)'; sg.fillRect(R(xo), R(by), SW, R(bh)); sg.fillStyle = '#FF3A2A'; sg.fillRect(R(xo), R(by), SW, R(3 * U)); sg.fillRect(R(xo), R(by + bh - 3 * U), SW, R(3 * U)); txt(F.band.txt, xo + SW / 2, by + bh / 2 + 2 * U, (V ? 44 : 50) * U, '#FFE0C0'); }
    // the name card: BOSS / NAME / hook (a skill-band style card: dark band, gold edges, a red BOSS tag)
    if (F.card) { var ca = F.card.a, xo2 = ca < 140 ? -SW * (1 - eo(ca / 140)) : 0, cx0 = V ? 0 : 24, cw0 = V ? SW : 600, cy = V ? 330 : 104, ch = V ? 260 : 196, mid = xo2 + cx0 + cw0 / 2;
      sg.fillStyle = 'rgba(14,10,24,0.92)'; sg.fillRect(R(xo2 + cx0), R(cy), R(cw0), R(ch)); sg.fillStyle = '#FFD23C'; sg.fillRect(R(xo2 + cx0), R(cy), R(cw0), R(4 * U)); sg.fillRect(R(xo2 + cx0), R(cy + ch - 4 * U), R(cw0), R(4 * U)); sg.fillStyle = '#8A5A1C'; sg.fillRect(R(xo2 + cx0), R(cy + 4 * U), R(cw0), R(U)); sg.fillRect(R(xo2 + cx0), R(cy + ch - 5 * U), R(cw0), R(U));
      if (!V) { sg.fillStyle = '#FFD23C'; sg.fillRect(R(xo2 + cx0), R(cy), R(4), R(ch)); sg.fillRect(R(xo2 + cx0 + cw0 - 4), R(cy), 4, R(ch)); }
      sg.save(); sg.beginPath(); sg.rect(xo2 + cx0, cy, cw0, ch); sg.clip();
      var sweep = clamp((ca - 140) / 1200, 0, 1); sg.globalAlpha = 0.35; sg.fillStyle = BOSS.id === 'king' ? '#19D3C5' : '#FF7A2A'; for (var q = 0; q < 3; q++) { var s0 = xo2 + cx0 + 40 + sweep * (cw0 - 200) + q * 46 * U - 200; sg.beginPath(); sg.moveTo(s0, cy + ch); sg.lineTo(s0 + (26 - q * 6) * U, cy + ch); sg.lineTo(s0 + (26 - q * 6) * U + ch * 0.8, cy); sg.lineTo(s0 + ch * 0.8, cy); sg.fill(); } sg.globalAlpha = 1; sg.restore();
      var tagW = 110 * U, tagY = cy + (V ? 46 : 34); sg.fillStyle = TXT_INK; sg.fillRect(R(mid - tagW / 2 - 3 * U), R(tagY - 18 * U), R(tagW + 6 * U), R(36 * U)); sg.fillStyle = '#C8204A'; sg.fillRect(R(mid - tagW / 2), R(tagY - 15 * U), R(tagW), R(30 * U)); txt('BOSS', mid, tagY + U, 30 * U, '#FFF4F8', 'center', 4 * U);
      var nk = ca < 140 ? 1 : ca < 240 ? 1 + 0.12 * Math.sin((ca - 140) / 100 * Math.PI) : 1;
      txt(BOSS.name, mid, cy + ch * (V ? 0.47 : 0.48), (V ? 60 : 62) * U * nk, '#FFF4D8', 'center', 6 * U);
      var hk = clamp((ca - 260) / 160, 0, 1); sg.globalAlpha = hk; txt(BOSS.hook, mid, cy + ch * (V ? 0.78 : 0.78), (V ? 25 : 25) * U, BOSS.id === 'king' ? '#AFFFF0' : '#FFC24A', 'center', 4 * U); sg.globalAlpha = 1; }
  }

  function draw(t) { F = newFrame(t); SCRIPT[BOSS.id][CLIP].run(t); var o = drawScene(t); drawUI(o); }
  window.DB = { setup: setup, draw: draw, LEN: 0, SCRIPT: SCRIPT };
})();
