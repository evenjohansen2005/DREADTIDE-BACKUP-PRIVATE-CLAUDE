/* P5 FINISHERS (parts swarm, brief 063): the kit. Built ON the dojo engine and the swarm skill lanes (loaded, never edited).
   A finisher item is THREE clips played in a row by the engine:
     'p5/<id>_in'   the lead-in: the enemy walks in, the captain's basic hits take its HP down (numbers), the enemy winds up and hits back
                    (red number, flinch), its HP crosses 25 % -> the FINISH MARK, then the TRIGGER (card pops, streak to the target, ...)
     <src>          the swarm skill clip itself (judged TOP/KEEP), unchanged except its foe no longer slides in (it is already standing there)
     'p5/<id>_out'  the payout: what the finisher pays flies to where it is kept (counter, card, HP bar, bag)
   Over all three a HUD is painted on the engine's 'hud' layer (1280 x 720): the enemy's bar over its head (ghost trail), the captain's bar
   over his head AND by the cards, four cards, the wave plate, the coin counter, the mark, the trigger and the payout.
   P5K.item(meta) registers one item; meta.mark / meta.trig / meta.pay name painters in MARK / TRIG / PAY (one idea each).
   Custom items (multi-finish, boss segments) give meta.build = function () { return { in: Clip, kill: Clip, out: Clip } }. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, K = E.K, GY = E.GY, HX = E.HX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, eo = E.eo, ei = E.ei, lerp = E.lerp, clamp = E.clamp, R = E.R, rng = E.rng, B = window.BEATS;
  var FONT = "'Jersey 25', monospace";
  /* ---------------------------------------------------------------- the numbers (brainstorm 31; knobs, not truth) */
  var TIER = { fodder: { hp: 60, atk: 8, wind: 400 }, regular: { hp: 220, atk: 25, wind: 600 }, elite: { hp: 900, guard: 200, atk: 60, wind: 800 }, boss: { hp: 6000, seg: 4, atk: 250, wind: 1500 } };
  var HERO_MAX = 1000, FIN_AT = 0.25, COIN0 = 12480;
  var RAR = { common: '#8E9CBC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63' };
  var INK = COL.ink, GOLD = COL.gold;

  /* ---------------------------------------------------------------- hi-res drawing helpers (display canvas, whole pixels) */
  function rect(D, x, y, w, h, col) { D.fillStyle = col; D.fillRect(R(x), R(y), R(w), R(h)); }
  function txt(D, s, x, y, size, col, al, sh) { D.save(); D.font = R(size) + 'px ' + FONT; D.textAlign = al || 'center'; D.textBaseline = 'middle'; var o = Math.max(3, R(size / 14));
    D.fillStyle = INK; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o], [o + 2, o + 2]].forEach(function (d) { D.fillText(s, R(x) + d[0], R(y) + d[1]); });
    if (sh) { D.fillStyle = sh; D.fillText(s, R(x) + 2, R(y) + 3); } D.fillStyle = col || '#FFF4D8'; D.fillText(s, R(x), R(y)); D.restore(); }
  function txtW(D, s, size) { D.save(); D.font = R(size) + 'px ' + FONT; var w = D.measureText(s).width; D.restore(); return w; }
  function bar(D, x, y, w, h, frac, ghost, col, colD, back) {   // a pixel bar: ink frame, dark back, ghost (pale) trail, fill with a light top row
    x = R(x); y = R(y); w = R(w); h = R(h); frac = clamp(frac, 0, 1); ghost = clamp(Math.max(ghost || 0, frac), 0, 1);
    rect(D, x - 4, y - 4, w + 8, h + 8, INK); rect(D, x, y, w, h, back || '#2A1420');
    if (ghost > frac) rect(D, x + w * frac, y, w * (ghost - frac), h, '#FFE9B0');
    rect(D, x, y, w * frac, h, col); rect(D, x, y, w * frac, Math.max(2, R(h / 4)), 'rgba(255,255,255,0.35)'); rect(D, x, y + h - Math.max(2, R(h / 5)), w * frac, Math.max(2, R(h / 5)), colD || 'rgba(0,0,0,0.3)'); }
  function coin(D, x, y, s, col) { s = s || 5; x = R(x); y = R(y); rect(D, x - 2 * s, y - s, 4 * s, 2 * s, INK); rect(D, x - s, y - 2 * s, 2 * s, 4 * s, INK); rect(D, x - 1.5 * s, y - 1.5 * s, 3 * s, 3 * s, INK);
    rect(D, x - 1.5 * s + 1, y - s, 3 * s - 2, 2 * s, col || GOLD); rect(D, x - s, y - 1.5 * s + 1, 2 * s, 3 * s - 2, col || GOLD); rect(D, x - s, y - s, s, s, '#FFF4D8'); rect(D, x, y + 0.2 * s, s, s * 0.8, COL.goldD); }
  function gem(D, x, y, s, col) { x = R(x); y = R(y); for (var i = -3; i <= 3; i++) { var w2 = (3 - Math.abs(i)) * s + s; rect(D, x - w2 - 3, y + i * s - 3, 2 * w2 + 6, s + 6, INK); } for (var j = -3; j <= 3; j++) { var w3 = (3 - Math.abs(j)) * s + s; rect(D, x - w3, y + j * s, 2 * w3, s, col); } rect(D, x - s, y - 2 * s, s, s * 2, '#FFFFFF'); }
  function heart(D, x, y, s, col) { var M = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']; M.forEach(function (row, r) { for (var q = 0; q < 7; q++) if (row[q] === '1') { rect(D, x + q * s - 2, y + r * s - 2, s + 4, s + 4, INK); } }); M.forEach(function (row, r) { for (var q = 0; q < 7; q++) if (row[q] === '1') rect(D, x + q * s, y + r * s, s, s, r < 2 && q > 0 && q < 3 ? '#FFB0A0' : col); }); }
  function bmp(D, rows, x, y, s, cols) { rows.forEach(function (row, r) { for (var q = 0; q < row.length; q++) { var ch = row[q]; if (ch !== '.' && cols[ch]) rect(D, x + q * s, y + r * s, s, s, cols[ch]); } }); }
  function digitsD(D, str, x, y, s, col, shade) { E.digits(D, str, x, y, s, col, shade, true); }
  function fmt(n) { n = Math.round(n); return n >= 1000 ? Math.floor(n / 1000) + ',' + ('00' + (n % 1000)).slice(-3) : String(n); }
  function flyPath(x0, y0, x1, y1, u, up) { u = clamp(u, 0, 1); var e = ei(u); return { x: lerp(x0, x1, e), y: lerp(y0, y1, e) - Math.sin(Math.PI * u) * (up || 120) }; }

  /* ---------------------------------------------------------------- world -> screen (follows the clip's camera zoom) */
  function toScr(c, g, t, x, y) { var cam = c.cam ? c.cam(g, t) : null;
    if (cam && cam.z > 1) { var z = cam.z, sw = W / z, sh = H / z, sx0 = R(clamp(cam.x - sw / 2, 0, W - sw)), sy0 = R(clamp(cam.y - sh / 2, 0, H - sh)); return { x: (x - sx0) * z * K, y: (y - sy0) * z * K, z: z }; }
    return { x: x * K, y: y * K, z: 1 }; }

  /* ---------------------------------------------------------------- the static HUD: plate, coins, cards, the captain's big bar */
  var ICON = {
    sword: ['......11', '.....121', '....121.', '1..121..', '.1121...', '..11....', '.1.1....', '1.......'],
    fist: ['.1111...', '122221..', '1222221.', '1222221.', '1222221.', '.12221..', '..1221..', '..1111..'],
    flame: ['...1....', '..121...', '..1221..', '.12321..', '.123321.', '1233321.', '1233321.', '.11111..'],
    star: ['...1....', '...1....', '..121...', '1112111.', '.12321..', '..121...', '.1...1..', '1.....1.'],
    wave: ['........', '...111..', '..12221.', '.12...1.', '12..1...', '1.1221..', '.1222221', '..11111.'],
    moon: ['..1111..', '.1221...', '1221....', '122.....', '122.....', '1221....', '.12211..', '..1111..'],
    bolt: ['....111.', '...121..', '..121...', '.12111..', '.11121..', '...121..', '..121...', '..11....'],
    claw: ['1...1...', '12..12..', '.12..12.', '..12..12', '...1...1', '1.......', '12......', '.1......']
  };
  function cardRect(i) { return { x: 470 + i * 84, y: 646, w: 68, h: 68 }; }
  function drawCard(D, i, ic, rar, fill, st) {   // st: { pop (0..1 rise), glow, tap, flash }
    st = st || {}; var r = cardRect(i), y = r.y - R(28 * eo(st.pop || 0));
    rect(D, r.x - 4, y - 4, r.w + 8, r.h + 8, INK); rect(D, r.x, y, r.w, r.h, rar || '#3A4660'); rect(D, r.x + 6, y + 6, r.w - 12, r.h - 12, '#141C40');
    var fh = R((r.h - 12) * clamp(fill, 0, 1)); rect(D, r.x + 6, y + r.h - 6 - fh, r.w - 12, fh, fill >= 1 ? '#3A4E9A' : '#24306A');
    bmp(D, ICON[ic] || ICON.sword, r.x + 10, y + 8, 6, { '1': INK, '2': fill >= 1 ? '#FFF4D8' : '#AEB8D8', '3': GOLD });
    if (fill >= 1 || st.glow) { var a = st.glow ? 1 : 0.6; if (Math.floor(st.t / 120) & 1 || st.glow) { D.globalAlpha = a; rect(D, r.x - 8, y - 8, r.w + 16, 4, GOLD); rect(D, r.x - 8, y + r.h + 4, r.w + 16, 4, GOLD); rect(D, r.x - 8, y - 8, 4, r.h + 16, GOLD); rect(D, r.x + r.w + 4, y - 8, 4, r.h + 16, GOLD); D.globalAlpha = 1; } }
    if (st.flash) { D.globalAlpha = clamp(st.flash, 0, 1); rect(D, r.x, y, r.w, r.h, '#FFF4D8'); D.globalAlpha = 1; }
    return { x: r.x + r.w / 2, y: y + r.h / 2 }; }
  function captainPlate(D, hp, ghost, flash) {   // the captain's big bar, left of the cards
    var x = 80, y = 660, w = 330, h = 26; heart(D, 24, y - 6, 6, flash ? '#FFFFFF' : COL.red);
    bar(D, x, y, w, h, hp / HERO_MAX, ghost / HERO_MAX, hp / HERO_MAX < 0.3 ? '#E8402C' : '#4ED46A', '#2A8A3A', '#1A2A1A');
    txt(D, fmt(hp), x + w - 8, y - 22, 34, '#FFF4D8', 'right'); }
  function plate(D, label) { var w = 250; rect(D, 640 - w / 2 - 4, 4, w + 8, 60, INK); rect(D, 640 - w / 2, 8, w, 52, '#1A2450'); rect(D, 640 - w / 2, 8, w, 3, GOLD); rect(D, 640 - w / 2, 57, w, 3, GOLD); txt(D, label, 640, 32, 40, '#FFF4D8'); }
  function counter(D, n, bump) { var s = bump ? 44 : 38, str = fmt(n); coin(D, 1236, 36, bump ? 7 : 6); txt(D, str, 1208, 34, s, GOLD, 'right'); }

  /* ---------------------------------------------------------------- MARKS: how a low enemy says FINISH (each one idea). s = { x, y (screen, top of head), w (bar width), u (0..1 HP), t (ms since marked), D } */
  function finishWord(D, x, y, t, col, size) { if (t < 0) return; var sc = t < 90 ? 1.5 - 0.5 * eo(t / 90) : 1 + (Math.floor(t / 300) & 1 ? 0.04 : 0); txt(D, 'FINISH', x, y, (size || 44) * sc, col || GOLD, 'center', COL.redD); }
  var MARK = {};
  MARK.gold = function (D, s) {   // the bar turns gold and cracks; the word FINISH over it
    var x = s.x - s.w / 2, y = s.y; if (Math.floor(s.t / 160) & 1) rect(D, x - 8, y - 8, s.w + 16, 30, GOLD);
    bar(D, x, y, s.w, 14, s.u, 0, GOLD, COL.goldD); rect(D, x + s.w * 0.35, y - 4, 4, 22, INK); rect(D, x + s.w * 0.38, y + 2, 10, 4, INK);
    finishWord(D, s.x, y - 34, s.t); };
  MARK.line = function (D, s) {   // the execution line: a notch at 25 %; when the HP passes it the notch SNAPS (two halves fly) and a blade icon hangs over him
    var x = s.x - s.w / 2, y = s.y, k = clamp(s.t / 240, 0, 1);
    rect(D, x + s.w * FIN_AT - 2 - k * 30, y - 10 - k * 40 + k * k * 50, 6, 10, '#FF4040'); rect(D, x + s.w * FIN_AT - 2 + k * 30, y + 14 + k * k * 50, 6, 10, '#FF4040');
    if (s.t > 80) { var bob = R(Math.sin(s.t / 120) * 4); bmp(D, ICON.sword, s.x - 24, y - 70 + bob, 6, { '1': INK, '2': '#FF5A4A', '3': GOLD }); } };
  MARK.spot = function (D, s) {   // the world dims except a pool of light on the low enemy (the scene points at him)
    var a = clamp(s.t / 200, 0, 0.55); D.save(); D.fillStyle = 'rgba(6,4,16,' + a.toFixed(2) + ')'; D.beginPath(); D.rect(0, 0, 1280, 720); var r = 150;
    for (var i = 0; i < 24; i++) { var an = i / 24 * Math.PI * 2, px = R(s.x + Math.cos(an) * r), py = R(s.fy - 70 + Math.sin(an) * r * 1.2); if (i === 0) D.moveTo(px, py); else D.lineTo(px, py); }
    D.closePath(); D.fill('evenodd'); D.restore(); finishWord(D, s.x, s.y - 34, s.t - 120, '#FFB0C0'); };
  MARK.skull = function (D, s) {   // a skull stamp swings over his head like a hanging sign
    var sw = Math.sin(s.t / 160) * 0.25, sc = s.t < 100 ? 1.6 - 0.6 * eo(s.t / 100) : 1; D.save(); D.translate(R(s.x), R(s.y - 50)); D.rotate(sw); D.scale(sc, sc);
    bmp(D, ['..11111..', '.1222221.', '122222221', '123222321', '122222221', '.1221221.', '..12121..', '..11111..'], -27, -24, 6, { '1': INK, '2': '#F0E6D0', '3': INK }); D.restore(); };
  MARK.bounty = function (D, s) {   // a WANTED poster with the exact pay floats over him (the payout is promised before the kill)
    var y = s.y - 110 + R(Math.sin(s.t / 200) * 4), u = eo(clamp(s.t / 160, 0, 1)), w = 150 * u, h = 96 * u; if (u < 0.05) return;
    rect(D, s.x - w / 2 - 4, y - 4, w + 8, h + 8, INK); rect(D, s.x - w / 2, y, w, h, '#E8D2A0'); rect(D, s.x - w / 2, y + h - 6, w, 6, '#C0A070');
    if (u > 0.95) { txt(D, 'WANTED', s.x, y + 22, 30, '#7A1622'); coin(D, s.x - 40, y + 64, 5); txt(D, '+' + s.it.bounty, s.x + 12, y + 62, 38, GOLD); } };
  MARK.kneel = function (D, s) {   // no word: the BODY says it (he drops to a stagger, dizzy stars) and the bar blinks
    if (Math.floor(s.t / 200) & 1) return; var x = s.x - s.w / 2; rect(D, x - 8, s.y - 8, s.w + 16, 30, '#FFF4D8'); bar(D, x, s.y, s.w, 14, s.u, 0, COL.red); };
  MARK.ring = function (D, s) {   // a 2 s window: a ring of 12 pips around him empties; FINISH inside it
    var left = clamp(1 - s.t / (s.it.window || 2000), 0, 1), n = 12, cx = s.x, cy = s.fy - 150, r = 130;
    for (var i = 0; i < n; i++) { var an = -Math.PI / 2 + i / n * Math.PI * 2, on = i / n < left; rect(D, cx + Math.cos(an) * r - 13, cy + Math.sin(an) * r * 0.9 - 13, 26, 26, INK); rect(D, cx + Math.cos(an) * r - 9, cy + Math.sin(an) * r * 0.9 - 9, 18, 18, on ? (left < 0.3 ? COL.red : GOLD) : '#6A6080'); }
    finishWord(D, s.x, s.y - 34, s.t); };
  MARK.reticle = function (D, s) {   // a gold lock-on: four corners close in on him, then LOCK
    var k = eo(clamp(s.t / 500, 0, 1)), r = lerp(160, 70, k), cx = s.x, cy = s.fy - 70, L = 30, c = k >= 1 && (Math.floor(s.t / 90) & 1) ? '#FFFFFF' : GOLD;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var x = cx + d[0] * r, y = cy + d[1] * r; rect(D, x - (d[0] > 0 ? L : 0) - 3, y - 3, L + 6, 12, INK); rect(D, x - 3 - (d[0] > 0 ? 6 : 0), y - (d[1] > 0 ? L : 0) - 3, 12, L + 6, INK); rect(D, x - (d[0] > 0 ? L : 0), y, L, 6, c); rect(D, x - (d[0] > 0 ? 6 : 0) + 0, y - (d[1] > 0 ? L : 0), 6, L, c); });
    rect(D, cx - 3, cy - 14, 6, 28, c); rect(D, cx - 14, cy - 3, 28, 6, c); if (k >= 1) txt(D, 'LOCK', cx, cy - r - 30, 38, GOLD); };
  MARK.crack = function (D, s) {   // the deck under his feet cracks and glows: the place he will fall is marked, not his head
    var k = clamp(s.t / 300, 0, 1), y = s.fy + 6; [[-1, -0.2], [1, -0.1], [-0.6, 0.4], [0.7, 0.5], [0.1, 0.6]].forEach(function (d, i) { var len = 90 * k * (0.6 + (i % 3) * 0.2); for (var q = 0; q < len; q += 6) { var xx = s.x + d[0] * q, yy = y + d[1] * q * 0.4 + ((q / 6) & 1 ? 3 : -3); rect(D, xx - 4, yy - 4, 9, 8, INK); rect(D, xx - 2, yy - 2, 5, 4, Math.floor(s.t / 100) & 1 ? COL.fire : GOLD); } });
    finishWord(D, s.x, s.y - 34, s.t - 100); };
  MARK.soul = function (D, s) {   // his soul half out of his body: a pale copy of him lifted above, flickering (drawn on the world layer by the clip: see soulPose)
    finishWord(D, s.x, s.y - 60, s.t - 150, '#C8F4FF'); };
  MARK.meter = function (D, s) { finishWord(D, s.x, s.y - 34, s.t); };   // the finisher meter by the captain's bar does the talking (see TRIG.meter)
  MARK.chains = function (D, s) {   // chains wrap his bar: locked, he cannot get away
    var x = s.x - s.w / 2, y = s.y; bar(D, x, y, s.w, 14, s.u, 0, COL.red); var k = clamp(s.t / 260, 0, 1);
    for (var i = 0; i < 9; i++) { var xx = x - 12 + i * (s.w + 24) / 8, yy = y + 7 + Math.sin(i * 1.4) * 10, sh = (1 - k) * (i & 1 ? -60 : 60); rect(D, xx - 7, yy - 7 + sh, 14, 14, INK); rect(D, xx - 4, yy - 4 + sh, 8, 8, i & 1 ? '#9AA6B8' : '#D8E0EA'); }
    if (k >= 1) { rect(D, s.x - 12, y - 18, 24, 22, INK); rect(D, s.x - 8, y - 12, 16, 14, GOLD); rect(D, s.x - 6, y - 26, 12, 4, INK); rect(D, s.x - 10, y - 24, 4, 12, INK); rect(D, s.x + 6, y - 24, 4, 12, INK); }
    finishWord(D, s.x, y - 50, s.t - 200); };
  MARK.flee = function (D, s) {   // he is getting away with your coins: a sack on his back, sweat, a dotted trail to the rail
    var k = Math.floor(s.t / 120); for (var i = 0; i < 6; i++) { var xx = s.x + 40 + i * 30; if (xx > 1270) break; rect(D, xx - 4, s.fy - 6, 8, 8, INK); rect(D, xx - 2, s.fy - 4, 4, 4, (i + k) % 3 ? '#FFB0A0' : COL.red); }
    coin(D, s.x + 30, s.y + 30 + R(Math.sin(s.t / 90) * 3), 5); rect(D, s.x - 44, s.y + 6 + (k % 2) * 6, 6, 10, '#9FE8FF'); txt(D, 'RUNNING!', s.x, s.y - 34, 38, '#FFB0A0'); };
  MARK.glass = function (D, s) {   // the HUD itself cracks: the enemy bar turns to glass with fracture lines across the screen layer
    var x = s.x - s.w / 2, y = s.y; bar(D, x, y, s.w, 14, s.u, 0, '#C8F4FF', '#5FD4FF', '#203050'); var k = clamp(s.t / 200, 0, 1);
    [[0, 0, -40, -30], [0, 0, 50, -24], [0, 0, 30, 34], [0, 0, -50, 26], [-40, -30, -70, -60]].forEach(function (L) { var x0 = s.x + L[0], y0 = y + 7 + L[1], x1 = s.x + lerp(L[0], L[2], k), y1 = y + 7 + lerp(L[1], L[3], k); D.fillStyle = '#FFFFFF'; var n = Math.max(1, Math.hypot(x1 - x0, y1 - y0) / 3); for (var q = 0; q <= n; q++) D.fillRect(R(lerp(x0, x1, q / n)) - 1, R(lerp(y0, y1, q / n)) - 1, 3, 3); });
    finishWord(D, s.x, y - 40, s.t - 60, '#C8F4FF'); };
  MARK.overkill = function (D, s) { var x = s.x - s.w / 2; bar(D, x, s.y, s.w, 14, s.u, 0, COL.red); txt(D, 'LOW', s.x, s.y - 30, 34, '#FFB0A0'); };
  MARK.elite = function (D, s) {   // an elite's FINISH: the guard is gone (grey dashes where it was), the name plate turns gold
    finishWord(D, s.x, s.y - 66, s.t); };
  MARK.multi = function (D, s) { finishWord(D, s.x, s.y - 30, s.t, GOLD, 34); };
  MARK.none = function () {};

  /* ---------------------------------------------------------------- the per-item model: phases, HP over time */
  var ITEMS = [], BY = {};
  function heroHpAt(it, ph, g) {   // the captain's HP: start, minus every enemy hit, plus heals
    var hp = it.hero0; it.heroEv.forEach(function (e) { if (e.ph < ph || (e.ph === ph && e.g <= g)) hp += e.d; }); return clamp(hp, 0, HERO_MAX); }
  function foeHpAt(it, ph, g, fi) { fi = fi || 0; var F = it.foesM[fi]; if (!F) return 0; var hp = F.hp0; F.ev.forEach(function (e) { if (e.ph < ph || (e.ph === ph && e.g <= g)) hp = e.set !== undefined ? e.set : hp + e.d; }); return clamp(hp, 0, F.max); }
  function guardAt(it, ph, g, fi) { var F = it.foesM[fi || 0]; if (!F || !F.guard) return 0; var gd = F.guard0; F.gev.forEach(function (e) { if (e.ph < ph || (e.ph === ph && e.g <= g)) gd = Math.max(0, gd + e.d); }); return gd; }

  /* lead-in for a single enemy against a swarm clip's foe (same body, same place) */
  function leadIn(it, src) {
    var sf = src.foes[0], L = it.lead || {}, fx = L.fx || sf.x, h = sf.h, tier = TIER[it.tier || 'regular'];
    var c = new Clip('p5in', it.name), f = new Foe(h, fx, 0, 220); c.foes.push(f);
    var hits = L.hits || [52, 46, 58, 44], P = L.period || 300, T0 = 380, stand = fx - 46, pos = [], kbs = [3, -2, 3, -4, 2, -2];
    var F = { max: L.max || tier.hp, hp0: L.hp0 || tier.hp, ev: [], gev: [], guard: tier.guard || 0, guard0: L.guard0 === undefined ? (tier.guard || 0) : L.guard0, h: h, x: fx };
    it.foesM = [F]; it.heroEv = []; it.srcX = sf.x; it.hero0 = L.hero0 || 820;
    var g = T0, gotHit = false, hp = F.hp0, gd = F.guard0, markG = null, sumKb = 0, atkAt = L.atkAt === undefined ? 2 : L.atkAt, segs = [];
    function enemyAttack(g0) { var wind = tier.wind, A = g0 + wind, back = c;
      segs.push({ g0: g0, A: A });
      c.fx.push({ type: 'glint', g0: g0 + 60, x: fx - 6, y: GY - 58, s: 7, life: wind - 60, col: COL.red });
      c.hit({ posAt: function () { return { x: HX + 8, y: GY }; }, hits: [], half: false }, A, { star: 8, col: COL.red, sparks: 5, sparkCols: [COL.red, COL.redD, COL.pale], kb: 0, stop: 60, shake: 3 });
      c.nums.push({ g0: A, x: HX - 10, y: GY - 70, v: String(tier.atk), s: 3, col: '#FF6A5A', shade: COL.redD, life: 700 });
      it.heroEv.push({ ph: 0, g: A, d: -tier.atk });
      return A + 260; }
    for (var i = 0; i < hits.length; i++) {
      if (i === atkAt && L.foeAtk !== false) g = enemyAttack(g);
      var d = hits[i], crit = L.crit === i, ct = g + 70 + 30, kb = i === hits.length - 1 ? -sumKb : kbs[i % kbs.length]; sumKb += kb;
      pos.push({ b: g, k: ['a', 'b', 'c'][i % 3], ct: ct });
      var dmgG = d; if (gd > 0) { var take = Math.min(gd, d); gd -= take; F.gev.push({ ph: 0, g: ct, d: -take }); dmgG = d - take; if (gd === 0) c.word(ct + 20, 'GUARD BREAK', { x: fx - 4, y: 36, col: '#9FE8FF', sh: '#1E4E8A', size: 44, dur: 700 }); }
      hp = Math.max(1, hp - dmgG); F.ev.push({ ph: 0, g: ct, set: hp });
      c.hit(f, ct, { dmg: d, size: crit ? 3 : 2, ncol: crit ? '#FFF4D8' : COL.pale, nshade: crit ? COL.red : '#9AA6B8', plate: crit ? 'burst' : undefined, kb: kb, stop: crit ? 90 : 45, shake: crit ? 3 : 1, star: crit ? 12 : 7, sparks: crit ? 10 : 5, num: [i % 2 ? 6 : -6, 0] });
      E.arcFx(c, ct - 22, stand + 8, GY, crit, false, i % 3 === 1);
      if (markG === null && hp <= F.max * FIN_AT) markG = ct;
      g += P + (crit ? 60 : 0);
    }
    var hopB = g + 60, HOP = 220, TRIG = it.trigLen === undefined ? 620 : it.trigLen, end = hopB + HOP + TRIG;
    it.markG = markG === null ? hopB : markG; it.trigG = hopB + HOP; it.inEnd = end; F.hpEnd = hp;
    c.dur = end; c.best = it.markG + 160;
    c.keys = [120, T0 + 100, it.markG - 20, it.markG + 140, it.trigG + 100, end - 40];
    var inS = T0 - 140;
    c.hero = function (g2) {
      if (g2 < inS) return E.idle(g2);
      if (g2 < T0) { var u = (g2 - inS) / 140; return { anim: 'dash', tick: 0, x: lerp(HX, stand, eo(u)), sx: 1.3, sy: 0.88, smear: 1, ghosts: 1, trail: E.TRAIL }; }
      for (var q = segs.length - 1; q >= 0; q--) { var sg = segs[q]; if (g2 >= sg.g0 && g2 < sg.A + 260) { if (g2 < sg.A) return { anim: 'block', tick: Math.min(3, Math.floor((g2 - sg.g0) / 120)), x: stand, trail: E.TRAIL }; var a = g2 - sg.A; return { anim: 'hurt', tick: Math.min(7, Math.floor(a / 40)), x: stand - 6 * (1 - a / 260), trail: E.TRAIL, mode: a < 50 ? 'tint:#FF4030:0.5' : '' }; } }
      if (g2 < hopB) { var cur = pos[0]; pos.forEach(function (p) { if (g2 >= p.b) cur = p; }); return E.swing2(g2, cur.b, { kind: cur.k, ant: 50, str: 30, lunge: 8, x: stand }); }
      if (g2 < hopB + HOP) return B.hop(g2, hopB, HOP, stand, HX, 16);
      if (it.heroTrig) return it.heroTrig(g2 - it.trigG);
      return { anim: 'crouch', tick: 0, x: HX, sx: 1.04, sy: 0.96, trail: E.TRAIL };
    };
    f.pose = function (g2) { for (var q = 0; q < segs.length; q++) { var sg = segs[q]; if (g2 >= sg.g0 && g2 < sg.A) return { anim: 'windup', tick: Math.min(3, Math.floor((g2 - sg.g0) / (tier.wind / 4))), dx: 3 }; if (g2 >= sg.A && g2 < sg.A + 260) { var a = g2 - sg.A; return { anim: 'attack', tick: Math.min(8, 3 + Math.floor(a / 40)), dx: -R(26 * (a < 80 ? eo(a / 80) : 1 - (a - 80) / 180)), keep: 1 }; } }
      if (it.foeLow && markG !== null && g2 >= markG + 200) return it.foeLow(g2 - markG);
      return null; };
    if (it.leadExtra) it.leadExtra(c, f, it);
    return c;
  }
  /* the source clip, adjusted: its foe is already standing there (no slide-in), and it is not drawn ahead of time */
  function adoptSrc(it, src) {
    src.foes.forEach(function (f) { f.enter = -400; f.slide = 1; if (!f.p5vis) { f.p5vis = 1; var v = f.visible; f.visible = function (g) { return g >= 0 && v.call(this, g); }; } });
    var F = it.foesM[0], tf = src.foes[0], kg = src.kills[0] === undefined ? src.dur * 0.6 : src.kills[0], hp = F.hpEnd;
    var hs = tf.hits.map(function (x) { return x.g; }).filter(function (g) { return g < kg; }).sort(function (a, b) { return a - b; });
    hs.forEach(function (g) { hp = Math.max(1, Math.round(hp * 0.45)); F.ev.push({ ph: 1, g: g, set: hp }); });
    F.ev.push({ ph: 1, g: kg, set: 0 }); it.killG = kg; it.killT = src.realOf(kg); it.killLen = src.realDur();
    var p = tf.posAt(kg); it.deathW = { x: p.x, y: GY - 30 }; it.deathS = toScr(src, kg, it.killT, p.x - 4, GY - 34);
    var dmg = 0; src.nums.forEach(function (n) { dmg = Math.max(dmg, +(n.to || n.v) || 0); }); it.overkill = Math.max(0, dmg - F.hpEnd);
  }
  function outro(it, src) {
    var c = new Clip('p5out', it.name), endP = src.hero(src.dur) || E.idle(0), x0 = endP.x === undefined ? HX : endP.x, OUT = it.outLen || 1300;
    c.dur = OUT; c.keys = [60, 300, 600, 900, OUT - 60]; c.best = it.outBest || 520;
    c.hero = function (g) { if (Math.abs(x0 - HX) > 4 && g < 260) return B.hop(g, 0, 260, x0, HX, 14); var a = g - (Math.abs(x0 - HX) > 4 ? 260 : 0); return { anim: 'victory', tick: Math.min(10, Math.floor(a / 70)), x: HX, trail: E.TRAIL }; };
    c.bg = src.bg ? function () { return src.bg(src.dur, src.realDur()); } : null;
    if (src.paint) c.paint = function (X, g, t, layer, ox, oy) { if (layer !== 'hud' && layer !== 'top') src.paint(X, src.dur, src.realDur(), layer, ox, oy); };
    return c;
  }
  function dress(it, c, src, atEnd) {   // the lead-in wears the source clip's deck dress (its first frame)
    if (src.bg) c.bg = function () { return src.bg(0, 0); };
    if (src.paint) c.paint = function (X, g, t, layer, ox, oy) { if (layer !== 'hud' && layer !== 'top') src.paint(X, 0, 0, layer, ox, oy); };
  }

  /* ---------------------------------------------------------------- the HUD painter (one per phase clip) */
  function hook(it, c, ph) { var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer === 'hud') hud(it, c, ph, g, t, X); }; }
  function payT(it, ph, t) { return ph === 1 ? t - it.killT : ph === 2 ? (it.killLen - it.killT) + t : -1; }
  function hud(it, c, ph, g, t, D) {
    D.imageSmoothingEnabled = false;
    var cut = c.stopAt(t); cut = cut && cut.st.kind === 'cutin';
    var pt = payT(it, ph, t), paid = it.paid ? it.paid(pt) : 0;
    // world bars (hidden under a cut-in)
    if (!cut) {
      var hp0 = c.hero(g); if (hp0 && !hp0.hide && ph !== 1) { var hs = toScr(c, g, t, (hp0.x || HX) - 2, (hp0.y === undefined ? GY : hp0.y) - 60); var hv = heroHpAt(it, ph, g), hg = heroHpAt(it, ph, g - 260); bar(D, hs.x - 50, hs.y, 100, 10, hv / HERO_MAX, hg / HERO_MAX, '#4ED46A', '#2A8A3A', '#1A2A1A'); }
      (it.foesW || [0]).forEach(function (fi) { foeBar(it, c, ph, g, t, D, fi); });
    }
    if (it.bossBar) it.bossBar(D, it, ph, g, t);
    plate(D, it.plate || 'WAVE 4');
    var bump = it.payBump ? it.payBump(pt) : false; counter(D, COIN0 + paid, bump);
    var hv2 = heroHpAt(it, ph, g); captainPlate(D, hv2, heroHpAt(it, ph, g - 300), it.heroEv.some(function (e) { return e.ph === ph && g - e.g >= 0 && g - e.g < 90; }));
    // cards
    var cardSt = it.cardState ? it.cardState(ph, g, t) : stdCard(it, ph, g, t), cards = it.cards || [['sword', RAR.rare, 0.62], ['flame', RAR.epic, 0.35], ['wave', RAR.rare, 0.8], ['star', RAR.legendary, 0.2]];
    var cpos = cards.map(function (cd, i) { var st = i === (it.slot || 0) ? cardSt : { t: t }; var fill = i === (it.slot || 0) ? cardSt.fill : cd[2] + (ph * 0.03); return drawCard(D, i, i === (it.slot || 0) ? it.icon || cd[0] : cd[0], i === (it.slot || 0) ? RAR[it.rarity] || cd[1] : cd[1], fill, st); });
    it.cardPos = cpos[it.slot || 0];
    if (ph === 0 && g >= it.trigG && TRIG[it.trig]) TRIG[it.trig](D, it, c, g - it.trigG, g, t);
    if (TRIG[it.trig] && TRIG[it.trig].always) TRIG[it.trig].always(D, it, c, ph, g, t);
    if (pt >= 0 && PAY[it.pay]) PAY[it.pay](D, it, pt, ph, c, g, t);
    if (it.hudExtra) it.hudExtra(D, it, ph, g, t, c);
  }
  function stdCard(it, ph, g, t) {   // the finishing card: fills with every hit in the lead-in, pops at the trigger, empties when it fires
    var free = it.trig === 'basic' || it.trig === 'meter' || it.trig === 'combo';
    if (ph === 0 && free) return { t: t, fill: it.fill0 === undefined ? 0.6 : it.fill0 };
    if (ph >= 1 && free) return { t: t, fill: (it.fill0 === undefined ? 0.6 : it.fill0) + (it.pay === 'refund' && ph === 2 ? 0.1 : 0) };
    if (ph === 0) { var u = clamp(g / Math.max(1, it.trigG), 0, 1), fill = lerp(it.fill0 === undefined ? 0.6 : it.fill0, 1, eo(u)); var a = g - it.trigG; return { t: t, fill: fill, pop: a > 0 ? clamp(a / 120, 0, 1) : 0, glow: a > 0, flash: a > it.trigLen - 120 ? 1 - (a - (it.trigLen - 120)) / 120 : 0 }; }
    if (ph === 1) return { t: t, fill: 0, pop: t < 200 ? 1 - t / 200 : 0 };
    return { t: t, fill: 0.05 + 0.1 * (g / 1300) };
  }
  function foeBar(it, c, ph, g, t, D, fi) {
    var F = it.foesM[fi], f = ph === 0 ? (c.foes[fi]) : ph === 1 ? c.foes[fi] : null; if (!F || !f) return; if (!f.visible(g)) return;
    var hp = foeHpAt(it, ph, g, fi); if (hp <= 0 && !(ph === 1 && g < (F.killG || it.killG) + 1)) return;
    var p = f.posAt(g); if (f.pose) { var fp = f.pose(g); if (fp && fp.dx) p = { x: p.x + fp.dx, y: p.y }; }
    var top = f.half ? 104 : 58, s = toScr(c, g, t, p.x - 4, p.y - top), w = F.barW || (it.tier === 'elite' ? 170 : 130), u = hp / F.max, gh = foeHpAt(it, ph, g - 300, fi) / F.max;
    var low = u <= FIN_AT && hp > 0, mg = ph === 0 ? (F.markG !== undefined ? F.markG : it.markG) : -1, mt = ph === 0 ? g - mg : (ph === 1 ? (it.inEnd - it.markG) + t : 0);
    if (it.tier === 'elite' && !F.noBar) { txt(D, F.name || it.foeName || 'ELITE', s.x, s.y - 22, 30, '#E0C0FF', 'center'); }
    if (low && MARK[it.mark] && (it.mark === 'gold' || it.mark === 'chains' || it.mark === 'glass' || it.mark === 'kneel' || it.mark === 'overkill')) { MARK[it.mark](D, { x: s.x, y: s.y, fy: toScr(c, g, t, p.x, GY).y, w: w, u: u, t: mt, it: it, D: D }); return; }
    if (!F.noBar) bar(D, s.x - w / 2, s.y, w, 14, u, gh, COL.red, COL.redD);
    if (F.guard && !F.noBar) { var gd = guardAt(it, ph, g, fi), gu = gd / F.guard; if (gu > 0) { rect(D, s.x - w / 2, s.y - 12, w * gu, 8, '#9FE8FF'); rect(D, s.x - w / 2, s.y - 12, w * gu, 2, '#FFFFFF'); } }
    if (low && MARK[it.mark]) MARK[it.mark](D, { x: s.x, y: s.y, fy: toScr(c, g, t, p.x, GY).y, w: w, u: u, t: mt, it: it, D: D, fi: fi });
  }

  /* ---------------------------------------------------------------- TRIGGERS: what makes the finisher fire. (D, it, c, a = ms since trigger start, g, t) */
  function streak(D, x0, y0, x1, y1, u, col) { var n = 16; for (var i = 0; i < n; i++) { var q = u - i * 0.025; if (q < 0 || q > 1) continue; var x = lerp(x0, x1, eo(q)), y = lerp(y0, y1, eo(q)) - Math.sin(Math.PI * q) * 140, s = 36 - i * 2; rect(D, x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6, INK); rect(D, x - s / 2, y - s / 2, s, s, i < 3 ? '#FFFFFF' : col || GOLD); } }
  function tgt(it) { var s = it.targetS || { x: it.foesM[0].x * K - 20, y: (GY - 34) * K }; return s; }
  var TRIG = {};
  TRIG.auto = function (D, it, c, a) { var cp = it.cardPos, T = tgt(it); if (!cp) return; streak(D, cp.x, cp.y - 40, T.x, T.y, clamp((a - 120) / 380, 0, 1), RAR[it.rarity]); };
  TRIG.tap = function (D, it, c, a) { var cp = it.cardPos; if (!cp) return; var press = a > 360, hx = cp.x + 18, hy = cp.y + 8 + (press ? 10 : R(Math.sin(a / 60) * 6));
    bmp(D, ['..11....', '.1221...', '.1221...', '.122111.', '11222221', '12222221', '12222221', '.122221.', '..1111..'], hx, hy, 6, { '1': INK, '2': '#FFE0C0' }); if (!press) txt(D, 'TAP', cp.x, cp.y - 92, 44, GOLD);
    if (press) { var T = tgt(it); streak(D, cp.x, cp.y - 40, T.x, T.y, clamp((a - 360) / 260, 0, 1), RAR[it.rarity]); } };
  TRIG.basic = function () {};
  TRIG.combo = function (D, it, c, a, g) {};
  TRIG.combo.always = function (D, it, c, ph, g, t) {   // a combo counter by the captain: 1, 2, 3 ... the third basic IS the finisher
    if (ph !== 0) { if (ph === 1 && t < 600) txt(D, 'x' + (it.lead.hits.length + 1), 190, 560, 70, GOLD); return; } var n = 0; (it.lead.hits || []).forEach(function (_, i) { if (g >= (it.hitG || [])[i]) n = i + 1; }); if (n < 1) return; txt(D, n + ' HIT' + (n > 1 ? 'S' : ''), 190, 560, 52 + n * 4, n >= it.lead.hits.length ? GOLD : '#FFF4D8'); };
  TRIG.window = function (D, it, c, a) { TRIG.auto(D, it, c, a); txt(D, 'IN TIME', tgt(it).x, tgt(it).y - 210, 40, '#9FE8FF'); };
  TRIG.lock = function (D, it, c, a) { var T = tgt(it), cp = it.cardPos; if (cp) streak(D, cp.x, cp.y - 40, T.x, T.y, clamp((a - 100) / 300, 0, 1), '#FFF4D8'); };
  TRIG.meter = function (D, it, c, a) { TRIG.auto(D, it, c, a); };
  TRIG.meter.always = function (D, it, c, ph, g, t) {   // a FINISH meter under the captain's bar: every basic hit fills a pip; full = the finisher is free
    var n = 0, N = 5; if (ph === 0) (it.hitG || []).forEach(function (hg) { if (g >= hg) n++; }); if (ph === 0 && g >= it.trigG) n = N; if (ph >= 1) n = ph === 1 && t < 200 ? N : 0;
    var x0 = 80, y0 = 604; for (var i = 0; i < N; i++) { rect(D, x0 + i * 46 - 4, y0 - 4, 40, 22, INK); rect(D, x0 + i * 46, y0, 32, 14, i < n ? (n >= N && Math.floor(t / 90) & 1 ? '#FFFFFF' : GOLD) : '#2A2A44'); }
    if (n >= N && ph === 0) txt(D, 'FULL', x0 + N * 46 + 40, y0 + 6, 36, GOLD, 'left'); };
  TRIG.ult = function (D, it, c, a) { var cp = it.cardPos; if (!cp) return; var k = clamp(a / 300, 0, 1); D.globalAlpha = 0.5 * k; rect(D, 0, 0, 1280, 720, '#3A0A18'); D.globalAlpha = 1; TRIG.auto(D, it, c, a); };
  TRIG.lure = function (D, it, c, a) { TRIG.auto(D, it, c, a); };

  /* ---------------------------------------------------------------- PAYOUTS: what the finisher pays and where it flies. (D, it, pt = ms since the kill, ph, c, g, t) */
  var CNT = { x: 1236, y: 36 };
  function coinsFly(D, it, pt, n, o) {   // n coins burst from the body, arc and fly into the counter; returns how many arrived
    o = o || {}; var S0 = o.from || it.deathS, arrived = 0, rr = rng(o.seed || 7), gap = o.gap || 35, burst = o.burst || 260, fly = o.fly || 520;
    for (var i = 0; i < n; i++) { var a = pt - i * gap, an = -Math.PI / 2 + (rr() - 0.5) * 2.4, sp = 120 + rr() * 140; if (a < 0) continue;
      var bx = S0.x + Math.cos(an) * sp * 0.9, by = S0.y + Math.sin(an) * sp * 0.6;
      if (a < burst) { var u = eo(a / burst); coin(D, lerp(S0.x, bx, u), lerp(S0.y, by, u) - Math.sin(u * Math.PI) * 30, o.s || 5, o.col); }
      else if (a < burst + fly) { var p = flyPath(bx, by, o.to ? o.to.x : CNT.x, o.to ? o.to.y : CNT.y, (a - burst) / fly, 60); coin(D, p.x, p.y, o.s || 5, o.col); }
      else arrived++; }
    return arrived; }
  function popNum(D, x, y, str, a, col, size, life) { if (a < 0 || a > (life || 900)) return; var s = (size || 60) * (a < 80 ? 1.5 - 0.5 * eo(a / 80) : 1); if (a > (life || 900) - 150 && (Math.floor(a / 50) & 1)) return; txt(D, str, x, y - 30 * eo(a / 300), s, col || GOLD, 'center', COL.redD); }
  var PAY = {};
  PAY.coins = function (D, it, pt) { coinsFly(D, it, pt, 16, { seed: 3 }); popNum(D, it.deathS.x, it.deathS.y - 150, '+' + it.pay0 + '  x2', pt - 320, GOLD, 62, 1100); };
  PAY.refund = function (D, it, pt) {   // an orb leaves the body and refills the card that was spent (finish = the next card comes sooner)
    var cp = it.cardPos || { x: 500, y: 660 }; if (pt < 700) { var p = flyPath(it.deathS.x, it.deathS.y, cp.x, cp.y, pt / 700, 160); for (var i = 3; i >= 0; i--) { var q = flyPath(it.deathS.x, it.deathS.y, cp.x, cp.y, (pt - i * 40) / 700, 160); rect(D, q.x - 12 + i * 2, q.y - 12 + i * 2, 24 - i * 4, 24 - i * 4, i ? '#5FD4FF' : '#FFFFFF'); } }
    else popNum(D, cp.x, cp.y - 110, '+50%', pt - 700, '#9FE8FF', 52, 800); coinsFly(D, it, pt, 5, { seed: 9 }); };
  PAY.drop = function (D, it, pt) {   // the rarity colour first, then the thing: a gem in the card's rarity colour bounces out and flies to the bag
    var col = RAR[it.rarity] || RAR.epic, S0 = it.deathS, bag = { x: 1236, y: 110 };
    bmp(D, ['.1111.', '122221', '1.11.1', '122221', '122221', '.1111.'], 1210, 86, 9, { '1': INK, '2': '#8A5A34' });
    if (pt < 160) { D.globalAlpha = 0.5 * (1 - pt / 160); rect(D, 0, 0, 1280, 720, col); D.globalAlpha = 1; }
    if (pt < 520) { var u = pt / 520, y = S0.y - 160 * Math.sin(Math.PI * u * 0.9) ; for (var i = 0; i < 10; i++) { var an = i / 10 * Math.PI * 2 + pt / 200; rect(D, S0.x + Math.cos(an) * 60 - 4, y + Math.sin(an) * 60 - 4, 8, 8, col); } gem(D, S0.x, y, 7, col); }
    else if (pt < 1100) { var hold = pt < 760; var p = hold ? { x: S0.x, y: S0.y - 160 * Math.sin(Math.PI * 0.9) } : flyPath(S0.x, S0.y - 160 * Math.sin(Math.PI * 0.9), bag.x, bag.y, (pt - 760) / 340, 40); gem(D, p.x, p.y, hold ? 9 : 6, col); if (hold) txt(D, (it.rarity || 'epic').toUpperCase(), S0.x, p.y - 80, 52, col); }
    coinsFly(D, it, pt, 6, { seed: 4 }); };
  PAY.heal = function (D, it, pt) {   // green threads pull life out of him into the captain's bar
    var cpt = { x: 240, y: 672 }, hs = { x: HX * K, y: (GY - 40) * K };
    for (var k = 0; k < 5; k++) { var a = pt - k * 70; if (a < 0 || a > 700) continue; var p = flyPath(it.deathS.x, it.deathS.y, k < 3 ? hs.x : cpt.x, k < 3 ? hs.y : cpt.y, a / 700, 90 + k * 20); rect(D, p.x - 9, p.y - 9, 18, 18, INK); rect(D, p.x - 6, p.y - 6, 12, 12, '#6CF08A'); rect(D, p.x - 2, p.y - 6, 4, 12, '#FFFFFF'); rect(D, p.x - 6, p.y - 2, 12, 4, '#FFFFFF'); }
    popNum(D, hs.x, hs.y - 120, '+' + it.heal, pt - 650, '#6CF08A', 60, 900); coinsFly(D, it, pt, 6, { seed: 5 }); };
  PAY.bounty = function (D, it, pt) {   // the poster pays exactly what it promised: it flies to the counter and turns into coins there
    var S0 = { x: it.deathS.x, y: it.deathS.y - 140 }; if (pt < 500) { var p = flyPath(S0.x, S0.y, CNT.x - 60, CNT.y + 60, pt / 500, 40), w = lerp(150, 50, pt / 500); rect(D, p.x - w / 2 - 4, p.y - w * 0.32 - 4, w + 8, w * 0.64 + 8, INK); rect(D, p.x - w / 2, p.y - w * 0.32, w, w * 0.64, '#E8D2A0'); }
    else popNum(D, CNT.x - 110, CNT.y + 70, '+' + it.bounty, pt - 500, GOLD, 56, 900); };
  PAY.combo = function (D, it, pt) { coinsFly(D, it, pt, 12, { seed: 6 }); popNum(D, it.deathS.x, it.deathS.y - 130, 'COMBO x1.5', pt - 350, GOLD, 56, 1000); };
  PAY.time = function (D, it, pt) { coinsFly(D, it, pt, 10, { seed: 2 }); coinsFly(D, it, pt - 150, 10, { seed: 8, col: '#9FE8FF' }); popNum(D, it.deathS.x, it.deathS.y - 140, 'IN TIME x2', pt - 350, '#9FE8FF', 56, 1000); };
  PAY.xp = function (D, it, pt) {   // XP stars fly into a level bar under the plate; it fills and says LEVEL UP
    var L = { x: 540, y: 78, w: 200 }, n = 10, arrived = 0; for (var i = 0; i < n; i++) { var a = pt - i * 45; if (a < 0) continue; if (a < 600) { var p = flyPath(it.deathS.x, it.deathS.y - 40, L.x + L.w * (i / n), L.y, a / 600, 140); bmp(D, ICON.star, p.x - 24, p.y - 24, 6, { '1': INK, '2': '#9FE8FF', '3': '#FFFFFF' }); } else arrived++; }
    var u = 0.62 + 0.38 * arrived / n; bar(D, L.x, L.y, L.w, 12, u >= 1 ? 1 : u, 0, '#9FE8FF', '#3E8BFF'); if (arrived >= n) txt(D, 'LEVEL UP', 640, 124, 54, '#9FE8FF'); coinsFly(D, it, pt, 5, { seed: 1 }); };
  PAY.planks = function (D, it, pt) {   // the cracked deck spits coins: they bounce on the planks, then all get sucked to the counter at once
    var rr = rng(4), n = 14, fy = (GY + 4) * K; for (var i = 0; i < n; i++) { var x0 = it.deathS.x + (rr() - 0.5) * 380, vy = 300 + rr() * 300, a = (pt - i * 20) / 1000; if (a < 0) continue;
      if (pt < 800) { var y = fy - (vy * a - 900 * a * a); if (y > fy) { var a2 = a - 2 * vy / 900 / 1; y = fy - Math.max(0, (vy * 0.4 * (a - vy / 450) - 900 * Math.pow(a - vy / 450, 2))); } coin(D, x0, Math.min(fy, y), 5); }
      else { var u = (pt - 800 - i * 15) / 360; if (u < 1) { var p = flyPath(x0, fy, CNT.x, CNT.y, Math.max(0, u), 30); coin(D, p.x, p.y, 5); } } }
    popNum(D, it.deathS.x, it.deathS.y - 150, '+' + it.pay0, pt - 820, GOLD, 56, 700); };
  PAY.soul = function (D, it, pt) {   // the soul flies into the ULTIMATE card and fills it
    var cards = it.cards || [], cp = cardRect(3); cp = { x: cp.x + 42, y: cp.y + 20 }; if (pt < 650) { var p = flyPath(it.deathS.x, it.deathS.y - 60, cp.x, cp.y, pt / 650, 200); for (var i = 0; i < 4; i++) { var q = flyPath(it.deathS.x, it.deathS.y - 60, cp.x, cp.y, (pt - i * 50) / 650, 200); rect(D, q.x - 14 + i * 3, q.y - 14 + i * 3, 28 - 6 * i, 28 - 6 * i, i ? '#9FE8FF' : '#FFFFFF'); } }
    else popNum(D, cp.x, cp.y - 120, 'ULT +40%', pt - 650, '#E0C0FF', 50, 900); coinsFly(D, it, pt, 6, { seed: 11 }); };
  PAY.perfect = function (D, it, pt) { coinsFly(D, it, pt, 12, { seed: 12 }); popNum(D, 640, 250, 'PERFECT', pt - 30, GOLD, 90, 1000); };
  PAY.perhit = function (D, it, pt) { coinsFly(D, it, pt, 14, { seed: 13, gap: 22 }); popNum(D, it.deathS.x, it.deathS.y - 140, '+' + it.pay0, pt - 350, GOLD, 56, 1100); };
  PAY.chest = function (D, it, pt) {   // an elite drops a chest: it lands, bursts, coins and a gem fly out
    var S0 = { x: it.deathS.x, y: (GY - 4) * K }, drop = Math.min(1, pt / 300), y = lerp(S0.y - 260, S0.y - 40, ei(drop)), open = pt > 520;
    if (pt < 1300) { bmp(D, open ? ['1111111111', '1........1', '1111111111', '1222332221', '1222332221', '1111111111'] : ['..111111..', '.12222221.', '1111111111', '1222332221', '1222332221', '1111111111'], S0.x - 60, y - 36 + (open ? 0 : 0), 12, { '1': INK, '2': '#8A5A34', '3': GOLD }); }
    if (open) { coinsFly(D, it, pt - 520, 18, { seed: 14, from: { x: S0.x, y: y - 30 } }); popNum(D, S0.x, y - 160, 'ELITE DOWN', pt - 520, '#E0C0FF', 60, 1000); } };
  PAY.thief = function (D, it, pt) { coinsFly(D, it, pt, 18, { seed: 15, gap: 25 }); popNum(D, it.deathS.x, it.deathS.y - 140, 'STOLEN x2', pt - 350, GOLD, 56, 1000); };
  PAY.shards = function (D, it, pt) {   // the cracked HUD bar breaks into glass shards; each shard turns into a coin on its way up
    var S0 = it.foeBarS || { x: it.deathS.x, y: it.deathS.y - 130 }, rr = rng(16); for (var i = 0; i < 12; i++) { var a = pt - i * 25, an = rr() * Math.PI * 2, sp = 140 + rr() * 120; if (a < 0) continue;
      if (a < 260) { var u = eo(a / 260); var x = S0.x + Math.cos(an) * sp * u, y = S0.y + Math.sin(an) * sp * u * 0.6; rect(D, x - 7, y - 4, 14, 8, INK); rect(D, x - 5, y - 2, 10, 4, '#C8F4FF'); }
      else if (a < 760) { var p = flyPath(S0.x + Math.cos(an) * sp, S0.y + Math.sin(an) * sp * 0.6, CNT.x, CNT.y, (a - 260) / 500, 50); coin(D, p.x, p.y, 5); } }
    popNum(D, it.deathS.x, it.deathS.y - 170, '+' + it.pay0, pt - 300, GOLD, 56, 900); };
  PAY.overkill = function (D, it, pt) {   // the damage past zero is not wasted: OVERKILL counts up, then converts to coins
    var ok = it.overkill, u = clamp(pt / 600, 0, 1), v = Math.round(ok * eo(u)); if (pt < 1300) txt(D, 'OVERKILL ' + fmt(v), 640, 210, 64 + (u < 1 ? 0 : 8), '#FF8070', 'center', COL.redD);
    if (pt > 700) { coinsFly(D, it, pt - 700, 12, { seed: 17, from: { x: 640, y: 230 } }); popNum(D, 640, 290, '+' + Math.round(ok / 100), pt - 760, GOLD, 56, 900); } };
  PAY.triple = function (D, it, pt) { (it.deathsS || [it.deathS]).forEach(function (S0, i) { coinsFly(D, it, pt - i * 90, 8, { seed: 20 + i, from: S0 }); }); popNum(D, 640, 170, (it.multiWord || 'TRIPLE FINISH'), pt - 380, GOLD, 72, 1200); };
  PAY.segment = function (D, it, pt) { coinsFly(D, it, pt, 14, { seed: 30, from: it.deathS }); popNum(D, it.deathS.x - 160, it.deathS.y + 90, 'BREAK!', pt - 450, '#FFB03C', 66, 1000); };
  PAY.boss = function (D, it, pt) { coinsFly(D, it, pt, 30, { seed: 31, gap: 18, from: it.deathS, s: 6 }); coinsFly(D, it, pt - 300, 12, { seed: 32, gap: 40, from: it.deathS, col: RAR.legendary }); popNum(D, 640, 160, 'BOSS DOWN', pt - 450, GOLD, 90, 1400); };
  function payTotal(n) { return function (pt) { return Math.round(n * clamp((pt - 500) / 900, 0, 1)); }; }

  /* ---------------------------------------------------------------- registry */
  function item(meta) {
    ITEMS.push(meta); BY[meta.id] = meta; meta.pay0 = meta.pay0 || 120;
    if (!meta.paid) meta.paid = payTotal(meta.pay0);
    meta.payBump = function (pt) { return pt > 500 && pt < 1400 && (Math.floor(pt / 70) & 1); };
    if (meta.build) return;   // custom items register their own clips
    var sp = meta.src.split('/');
    E.def('p5', meta.id + '_in', function () { var src = E.get(sp[0], sp[1]); var c = leadIn(meta, src); dress(meta, c, src); hook(meta, c, 0); meta.hitG = c.foes[0].hits.map(function (h) { return h.g; }); meta.targetS = toScr(c, 0, 0, src.foes[0].x - 4, GY - 34); return c; });
    E.def('p5', meta.id + '_out', function () { var src = E.get(sp[0], sp[1]); return outro(meta, src); });
  }
  var inited = {};
  function init(id) {   // build the three clips once, in order, and hook the HUD onto each
    var it = BY[id]; if (inited[id]) return it; inited[id] = 1;
    if (it.build) { it.build(); it.keys = ['p5/' + id + '_in', 'p5/' + id + '_kill', 'p5/' + id + '_out']; var cs = it.keys.map(function (k) { var s = k.split('/'); return E.get(s[0], s[1]); }); cs.forEach(function (c, i) { hook(it, c, i); }); return it; }
    var sp = it.src.split('/'), src = E.get(sp[0], sp[1]); E.get('p5', id + '_in'); adoptSrc(it, src); hook(it, src, 1); var out = E.get('p5', id + '_out'); hook(it, out, 2);
    it.keys = ['p5/' + id + '_in', it.src, 'p5/' + id + '_out'];
    return it; }
  window.P5K = { TIER: TIER, HERO_MAX: HERO_MAX, FIN_AT: FIN_AT, RAR: RAR, ICON: ICON, items: ITEMS, byId: BY, item: item, init: init, MARK: MARK, TRIG: TRIG, PAY: PAY,
    txt: txt, bar: bar, rect: rect, coin: coin, gem: gem, bmp: bmp, toScr: toScr, coinsFly: coinsFly, popNum: popNum, flyPath: flyPath, finishWord: finishWord, fmt: fmt, hook: hook, heroHpAt: heroHpAt, foeHpAt: foeHpAt, streak: streak, cardRect: cardRect, outro: outro, plate: plate };
})();
