/* BUTTON LAB, ROUND 2 (brief 010 + the gate's round-2 note, seat toy-maker, 2026-12-14). ONE offer ("AUTO: the game plays itself", placeholder R$ 149)
   staged EIGHT ways, each BIG (about 300 x 380 on the 1280 x 720 stage) and its own world, over the fishing world as a pop-up. The thing sold is alive inside:
   a little hero fishing by himself, coins flying into the price. The press and the 2 s ceremony are the peak (hit-stop, shake, rings, stars, bursts, big numbers).
   View SMALL: the same eight as the small button in the Auto slot of the real fishing screen (crops of backdrop-fishing.png).
   CALM / LOUD (top right) scales all motion: speeds, wiggles, particle counts, shakes.
   Every frame is a pure function of (global time t, each item's mode and ms since that mode began): strips/strip.js seeks exact moments.
   window.BL = { start(canvas, img), freeze(t|null), set(id, mode, ms, extra), reset(), view(v, take), loud(b), draw(), rect(id) }
   ids: c0..c7 (big takes), s0..s7 (small). modes: idle, hover, press, cer (2 s purchase ceremony), trial (take 5: the lever's free try).
   Art is drawn in whole 4 px blocks (P); text in Jersey 25 on top. Knobs: K. */
(function () {
  'use strict';
  var K = { price: 149, trial: 5, cerMs: 2000, trialMs: 2000, players: 12, name: 'APPLEPICKER', loop: 2400, calm: 0.4 };
  var W = 1280, H = 720, P = 4, g = null, cv = null, bimg = null, frozen = null, S = {}, VIEW = 'big', TAKE = 0, LOUD = true, hoverId = null, downId = null;
  var INK = '#0A1024', OUT = '#140C1C';
  var GREEN = ['#06381A', '#D8FFE2', '#2FCB66', '#148A40', '#52E084'], PLATE = ['#05070F', '#2B3A6B', '#18224A', '#0F1735', '#1F2C5C'];
  var RB = ['#FF4A4A', '#FF9A2A', '#FFE14A', '#5BE36A', '#3AC8FF', '#5A6BFF', '#C25AFF'];
  var FOIL = ['#4A2A04', '#8A560C', '#C08414', '#E8B02A', '#FFD85A', '#FFF2B0'];
  var PRISM_D = ['#3A1E4A', '#4A2440', '#4A3A24', '#24443A', '#1E3A4A', '#22285A', '#34205A'], PRISM_L = ['#F0A8C8', '#F8C8A0', '#F0E8A8', '#B0F0C8', '#A8E0F8', '#B8C0F8', '#D8B0F8'];
  var MYTH = '#FF3A5A', MYTH_L = '#FFD0D8';
  var NAMES = ['PLAIN', 'GOLD FOIL', 'PRISM', 'DIORAMA', 'TRY LEVER', 'WAKE', 'GIFT', 'MYTHICAL'];
  var CARD = { x: 490, y: 150, w: 300, h: 380 }, CX = 640;
  var TILE = [], SBTN = [], TABS = [], SW = { x: 1060, y: 6, w: 212, h: 38 }, SMALLTAB = { x: 942, y: 6, w: 108, h: 38 };
  for (var i = 0; i < 8; i++) { TILE.push({ x: (i % 4) * 322, y: 58 + Math.floor(i / 4) * 332, w: 312, h: 326 }); SBTN.push({ x: TILE[i].x + 172, y: TILE[i].y + 174, w: 136, h: 68 }); TABS.push({ x: 6 + i * 116, y: 6, w: 110, h: 38 }); }
  var CROP = { x: 950, y: 394 };      // tiles are 1:1 crops of backdrop-fishing.png; its Auto slot (1128,578) lands at tile (178,184)

  // ---------- drawing kit (whole pixels; art in P blocks)
  function MO() { return LOUD ? 1 : K.calm; }
  function hash(n) { var s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
  function sn(v) { return Math.round(v / P) * P; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u); }
  function rect(x, y, w, h, c) { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function box(x, y, w, h, p, sunk, face, o) { o = o || P; var lo = sunk ? o : 2 * o; rect(x + o, y, w - 2 * o, h, p[0]); rect(x, y + o, w, h - 2 * o, p[0]); rect(x + o, y + o, w - 2 * o, h - 2 * o, face || p[2]); rect(x + o, y + o, w - 2 * o, o, p[1]); rect(x + o, y + h - o - lo, w - 2 * o, lo, p[3]); }
  function fnt(sz) { return sz + 'px "Jersey 25", monospace'; }
  function tw(s, sz) { g.font = fnt(sz); return g.measureText(s).width; }
  function fitSz(s, sz, maxW) { while (sz > 22 && tw(s, sz) > maxW) sz -= 2; return sz; }
  function txt(s, x, y, sz, col, ol, align) {
    g.font = fnt(sz); g.textAlign = align || 'center'; g.textBaseline = 'middle'; x = Math.round(x); y = Math.round(y);
    if (ol) { var d = sz >= 40 ? 4 : sz >= 30 ? 3 : 2; g.fillStyle = ol; [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, -d], [-d, d], [d, d], [0, 2 * d], [-d, 2 * d], [d, 2 * d]].forEach(function (o) { g.fillText(s, x + o[0], y + o[1]); }); }
    g.fillStyle = col; g.fillText(s, x, y);
  }
  function spr(rows, map, x, y, s, ol) {
    x = Math.round(x); y = Math.round(y); var j, i, ch;
    if (ol) for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) { ch = rows[j][i]; if (ch === '.' || !map[ch]) continue; g.fillStyle = ol; g.fillRect(x + i * s - s, y + j * s, s * 3, s); g.fillRect(x + i * s, y + j * s - s, s, s * 3); }
    for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) { ch = rows[j][i]; if (ch === '.' || !map[ch]) continue; g.fillStyle = map[ch]; g.fillRect(x + i * s, y + j * s, s, s); }
  }
  function clip(x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); }
  function disc(cx, cy, r, c) { for (var dy = -r; dy < r; dy += P) { var yy = dy + P / 2, hw = sn(Math.sqrt(Math.max(0, r * r - yy * yy))); rect(cx - hw, cy + dy, 2 * hw, P, c); } }
  function ringPx(cx, cy, r, c, th, sq) { th = th || P; var n = Math.max(16, Math.ceil(r * 0.9)); for (var k = 0; k < n; k++) { var a = k / n * 6.2832; rect(sn(cx + Math.cos(a) * r), sn(cy + Math.sin(a) * r * (sq || 1)), th, th, c); } }
  function bands(x, y, w, h, pal) { for (var k = 0; k < pal.length; k++) { var y0 = y + sn(h * k / pal.length), y1 = y + sn(h * (k + 1) / pal.length); rect(x, y0, w, y1 - y0, pal[k]); } }

  // ---------- effects (pure functions of ms), borrowed from the fight animlab: parts with streaks, impact star, rings, rays, pixel digits
  function parts(x, y, ms, o) {
    if (ms < 0 || ms > o.life) return; var s = ms / 1000, n = Math.max(3, Math.round(o.n * (LOUD ? 1 : 0.5)));
    for (var k = 0; k < n; k++) {
      var an = lerp(o.ang[0], o.ang[1], hash(o.seed + k * 3.1)), sp = lerp(o.spd[0], o.spd[1], hash(o.seed + k * 7.7)), col = o.cols[k % o.cols.length];
      var sz = (o.size || P) * (hash(k + o.seed * 2) < 0.3 ? 2 : 1); if (ms > o.life * 0.7) sz = Math.max(P, sz - P);
      var vx = Math.cos(an) * sp, vy = Math.sin(an) * sp, px = x + vx * s, py = y + vy * s + 0.5 * (o.grav || 0) * s * s;
      if (o.coin) { spr(COIN, COINC, sn(px), sn(py), P, OUT); continue; }
      if (o.streak && ms < 160) { var vy2 = vy + (o.grav || 0) * s; for (var q = 1; q <= 3; q++) rect(sn(px - vx * 0.012 * q), sn(py - vy2 * 0.012 * q), sz, sz, col); }
      rect(sn(px), sn(py), sz, sz, col);
    }
  }
  function star(x, y, ms, L, col, life) {
    if (ms < 0 || ms > life) return; var sc = ms < 33 ? 1.25 : ms < 70 ? 1 : 1 - (ms - 70) / (life - 70), l = L * sc, w = Math.max(P, sn(L / 4 * sc));
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { for (var i = 0; i < l; i += P) { var ww = Math.max(P, sn(w * (1 - i / l))); rect(sn(x + d[0] * i) - (d[1] ? ww / 2 : 0), sn(y + d[1] * i) - (d[0] ? ww / 2 : 0), d[0] ? P : ww, d[1] ? P : ww, col); } });
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (d) { for (var i = 0; i < l * 0.45; i += P) rect(sn(x + d[0] * i), sn(y + d[1] * i), P, P, col); });
    disc(sn(x), sn(y), Math.max(P, w), ms < 33 ? '#FFFFFF' : col);
  }
  function ring(x, y, ms, r0, r1, life, col, col2, sq) { if (ms < 0 || ms > life) return; var u = ms / life, r = lerp(r0, r1, eo(u)), th = Math.max(P, sn(3 * P * (1 - u))); ringPx(x, y, r, col, th, sq); if (col2 && r > 12) ringPx(x, y, r - th, col2, P, sq); }
  function rays(cx, cy, n, len, rot, cols, w0) {
    for (var k = 0; k < n; k++) { var a = rot + k / n * 6.2832, c = cols[k % cols.length]; for (var d = 30; d < len; d += P * 2) { var ww = sn(w0 * (0.4 + d / len)); rect(sn(cx + Math.cos(a) * d) - ww / 2, sn(cy + Math.sin(a) * d) - ww / 2, ww, ww, c); } }
  }
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', 'x': '000101010101000' };
  function digits(str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2); x = Math.round(x); y = Math.round(y);
    for (var pass = 0; pass < 2; pass++) for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
      var X0 = x + i * 4 * s + q * s, Y0 = y + r * s; if (pass === 0) { var ow = Math.max(2, s >> 1); rect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow, OUT); } else rect(X0, Y0, s, s, r >= 3 && shade ? shade : col); } }
  }
  function popSize(ms, big) { return ms < 50 ? big * 1.6 : ms < 100 ? big * 1.25 : big; }     // a number lands big for two frames, then settles
  function shakeOf(ms, at, amp, dur) { var a = ms - at; if (a < 0 || a >= dur) return [0, 0]; var f = (1 - a / dur) * amp * MO(), i2 = Math.floor(a / 33); return [sn(f * (i2 & 1 ? -1 : 1)), sn(f * 0.6 * ((i2 >> 1) & 1 ? 1 : -1))]; }
  function stopT(ms, at, len) { return ms < at ? ms : ms < at + len ? at : ms - len; }     // hit-stop: time freezes for len ms at "at"

  // ---------- sprites
  var MAN = ['..hhhhhh..', '.hhhhhhhh.', '.hffffffh.', '.fEfffEff.', '.ffffffff.', '..ffmmff..', '.rrrrrrrr.', 'rrrrrrrrrf', '.rrrrrrrr.', '.pppppppp.', '.pp....pp.', '.kk....kk.'];
  var MANC = { h: '#F26B1D', f: '#FFC9A0', E: INK, m: '#B3402A', r: '#D9433A', p: '#2B3A6B', k: '#2A1A0C' };
  var MANZ = { h: '#F26B1D', f: '#FFC9A0', E: '#A86A4A', m: '#C98A70', r: '#D9433A', p: '#2B3A6B', k: '#2A1A0C' };
  var MINI = ['.hhhhh.', 'hhhhhhh', 'hfffffh', 'fEfffEf', '.fmmmf.', 'arrrrra', 'arrrrra', '.ppppp.', '.p...p.', '.k...k.'];
  var MINI2 = ['.hhhhh.', 'hhhhhhh', 'hfffffh', 'fEfffEf', '.fmmmf.', 'arrrrra', 'arrrrra', '.ppppp.', '..p.p..', '..k.k..'];
  var HEAD = ['.hhhhh.', 'hhhhhhh', 'hfffffh', 'fEfffEf', 'fffffff', '.fmmmf.', '..fff..'];
  var HAIRS = ['#F26B1D', '#2A1A0C', '#FFE14A', '#7A4A2A', '#C25AFF', '#3AC8FF', '#E8E8F0', '#D9433A', '#5BE36A', '#141414', '#FF9A2A', '#8A5A2E'];
  var FISH = ['..bbbb..t.', '.bbbbbb.tt', 'bEbbbbbbtt', '.bbbbbb.tt', '..bbbb..t.'], FISHC = { b: '#FFC440', E: INK, t: '#E0861A' };
  var COIN = ['.ccc.', 'cyyyc', 'cyCyc', 'cyyyc', '.ccc.'], COINC = { c: '#E0861A', y: '#FFC440', C: '#FFF6C8' };
  var GEAR = ['..g.g..', '.ggggg.', 'ggg.ggg', 'gg...gg', 'ggg.ggg', '.ggggg.', '..g.g..'];
  var CROWN = ['y.y.y', 'yyyyy', 'yRyBy', 'yyyyy'], CROWNC = { y: '#FFD24A', R: '#FF3A5A', B: '#3AC8FF' };
  var BOW = ['rr...rr', 'rrr.rrr', '.rrrrr.', '..rRr..', '.rr.rr.', 'rr...rr'], BOWC = { r: '#D9233A', R: '#FF8A9A' };
  var ZED = ['zzz', '..z', '.z.', 'zzz'], LAMP = ['.gg.', 'gGgg', 'gggg', '.gg.'], MEGA = ['....w', '..www', 'wwwww', 'wwwww', '..www', '....w'];
  var SKULL = ['..www..', '.wwwww.', 'wwwwwww', 'wEwwwEw', 'wEwwwEw', 'wwwnwww', '.wwwww.', '.w.w.w.'];
  var SKY = { night: ['#141A3A', '#1A2148', '#212A58', '#2A3468'], dawn: ['#3A2E6A', '#7A3E78', '#C85A6A', '#F29A5A'], day: ['#5AB8F0', '#78C8F4', '#98D8F8', '#C0E8FA'] };
  var SEA = { night: ['#0E2A4A', '#0B2340', '#081B33'], dawn: ['#1E6A9A', '#185A86', '#124A72'], day: ['#2AA8D8', '#1E90C4', '#1678AA'] };

  // ---------- the hero fishing by himself: cast, wait, bite, the fish leaps to him, coins fly to "to" (the price). Returns { bump }: a coin just arrived.
  function fisher(fx, fy, t, mode, wl, bxT, to, sp) {
    var s = P, awake = mode !== 'sleep' && mode !== 'stiff', ph = mode === 'still' ? 1900 : ((t * (sp || 1)) % K.loop + K.loop) % K.loop, k, res = { bump: false };
    spr(MAN, awake ? MANC : MANZ, fx, fy, s, OUT);
    var hx = fx + 10 * s, hy = fy + 7 * s, tip = [hx, hy], bx = bxT, by = wl;
    for (k = 1; k <= 11; k++) { var rx = hx + k * s, ry = awake ? hy - k * s : hy - Math.floor(k / 2.5) * s; rect(rx, ry, s, s, k > 8 ? '#B07A44' : '#8A5A2E'); tip = [rx, ry]; }
    if (mode === 'stiff') return res;
    var bob = 0, line = true, fishAt = null, splash = -1;
    if (awake) {
      if (ph < 300) { var f = ph / 300; bx = tip[0] + (bxT - tip[0]) * f; by = tip[1] + (wl - tip[1]) * f - Math.sin(f * 3.14) * 10 * s; }
      else if (ph < 1400) bob = Math.floor(ph / 400) % 2 ? s : 0;
      else if (ph < 1700) { bob = 2 * s; splash = ph - 1400; }
      else { var q = (ph - 1700) / 600; line = q < 0.2; if (q < 1) fishAt = [bxT + (fx + 2 * s - bxT) * q, wl - Math.sin(q * 3.14) * 18 * s - q * 6 * s]; }
    } else bob = Math.floor(t / 900) % 2 ? s : 0;
    bx = sn(bx); by = sn(by);
    if (line) { var dx = bx - tip[0], dy = by + bob - tip[1], st = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / s); for (k = 0; k <= st; k += 1) rect(tip[0] + sn(dx * k / st) + 1, tip[1] + sn(dy * k / st) + 1, 2, 2, '#E8E8F0'); rect(bx - s, by + bob - s, 2 * s, s, '#E8E8F0'); rect(bx - s, by + bob, 2 * s, s, '#D9433A'); }
    if (splash >= 0) for (k = 0; k < 5; k++) { var a2 = splash / 300; rect(sn(bx + (k - 2) * 2 * s * (1 + a2)), sn(wl - (k % 2 ? 2 : 4) * s * Math.sin(a2 * 3.14)), s, s, '#FFFFFF'); }
    if (fishAt) spr(FISH, FISHC, sn(fishAt[0]), sn(fishAt[1]), s, OUT);
    if (!awake) for (k = 0; k < 2; k++) { var zp = ((t / 1400 + k * 0.5) % 1); spr(ZED, { z: '#C8D4FF' }, fx + 8 * s + sn(zp * 16), fy - sn(zp * 32) - 2 * s, s); }
    if (awake && to) for (k = 0; k < 3; k++) { var a = ph - 1950 - k * 90, fl = 520; if (a >= 0 && a < fl) { var u = a / fl, e = eo(u), cxp = lerp(fx + 4 * s, to[0], e), cyp = lerp(fy - 2 * s, to[1], e) - Math.sin(u * 3.14) * 70; spr(COIN, COINC, sn(cxp) - 2 * s, sn(cyp) - 2 * s, s, OUT); } if (a >= fl && a < fl + 120) res.bump = true; }
    return res;
  }
  // a little world: sky, sun or moon, sea, pier, the hero. o = { sky, hero, sp, to, pier (fraction), noPier }
  function scene(x, y, w, h, t, o) {
    clip(x, y, w, h); var wl = y + sn(h * (o.wl || 0.62)), k, sky = SKY[o.sky || 'night'], sea = SEA[o.sky || 'night'], res = { bump: false };
    bands(x, y, w, wl - y, sky);
    if (o.sky === 'night') { for (k = 0; k < Math.round(w * h / 1200); k++) { var tx = x + sn(hash(k * 3 + 1) * w), ty = y + sn(hash(k * 5 + 2) * (wl - y) * 0.8); if (Math.floor(t / 500 + hash(k) * 7) % 7) rect(tx, ty, P, P, '#C8D4FF'); } disc(x + sn(w * 0.78), y + sn((wl - y) * 0.3), 16, '#E8ECFF'); rect(x + sn(w * 0.78) - 4, y + sn((wl - y) * 0.3) - 4, P, P, '#C0C8E8'); }
    else { var sx = x + sn(w * 0.72), sy = wl - 20; disc(sx, sy, 32, o.sky === 'day' ? '#FFF6C8' : '#FFC07A'); disc(sx, sy, 22, '#FFF8D8'); }
    bands(x, wl, w, y + h - wl, sea);
    for (k = 0; k < Math.round(w / 24); k++) { var gx = x + sn(((hash(k + 40) * w + t * 0.02 * MO() * (k % 2 ? 1 : -1)) % w + w) % w), gy = wl + 2 * P + sn(hash(k + 60) * (y + h - wl - 4 * P)); rect(gx, gy, 3 * P, P, o.sky === 'night' ? '#3A5A8A' : '#9AE0FF'); }
    if (!o.noPier) {
      var pt = wl - 2 * P, pw = sn(w * (o.pier || 0.42));
      rect(x, pt, pw, 2 * P, '#8A5A2E'); rect(x, pt, pw, P, '#B07A44'); rect(x + 2 * P, pt + 2 * P, 2 * P, y + h - pt, '#5E3A1A'); rect(x + pw - 4 * P, pt + 2 * P, 2 * P, y + h - pt, '#5E3A1A');
      res = fisher(x + 2 * P, pt - 12 * P, t, o.hero || 'auto', wl, x + sn(w * 0.76), o.to, o.sp);
    }
    g.restore(); return res;
  }

  // ---------- the stage behind every take: the fishing world (asleep and dimmed; take 6 wakes it)
  var STAGE_WL = 400, HERO = { x: 120, y: 424 };
  function stage(t, awake, cer) {
    var sk = awake ? (cer ? 'day' : 'dawn') : 'night', wl = STAGE_WL, k, res;
    bands(0, 48, W, wl - 48, SKY[sk]);
    if (!awake) { for (k = 0; k < 90; k++) { var tx = sn(hash(k * 3 + 1) * W), ty = 48 + sn(hash(k * 5 + 2) * 300); if (Math.floor(t / 500 + hash(k) * 7) % 7) rect(tx, ty, P, P, '#C8D4FF'); } var mx = TAKE === 5 ? 640 : 1060; disc(mx, 236, 40, '#E8ECFF'); disc(mx + 12, 228, 8, '#C8D0F0'); disc(mx - 12, 248, 6, '#C8D0F0'); }
    else { disc(640, wl - 36, 72, cer ? '#FFF6C8' : '#FFC07A'); disc(640, wl - 36, 52, '#FFE9A0'); disc(640, wl - 36, 36, '#FFF8D8'); }
    // island and clouds
    var isl = awake ? '#4A2E5A' : '#10142E'; for (k = 0; k < 10; k++) rect(900 + k * 8, wl - 12 - k * 6, 280 - k * 20, 12 + k * 6 - (k ? (k - 1) * 6 : 0), isl);
    for (k = 0; k < 4; k++) { var cx = sn(((hash(k + 9) * W + t * 0.012 * MO() * (k + 1)) % (W + 200)) - 100), cy = 90 + k * 46; rect(cx, cy, 120, 12, awake ? '#FFD0A8' : '#262E5E'); rect(cx + 16, cy - 8, 64, 8, awake ? '#FFE0C0' : '#2E3670'); }
    bands(0, wl, W, H - wl, SEA[sk]);
    for (k = 0; k < 40; k++) { var gx = sn(((hash(k + 40) * W + t * 0.02 * MO() * (k % 2 ? 1 : -1)) % W + W) % W), gy = wl + 8 + sn(hash(k + 60) * 300); rect(gx, gy, 12, P, awake ? '#9AE0FF' : '#3A5A8A'); }
    for (k = 0; k < 6; k++) { var fxp = sn(((hash(k + 70) * W + t * 0.03 * MO() * (k % 2 ? 1 : -1)) % (W + 80) + W + 80) % (W + 80) - 40), fyp = 470 + sn(hash(k + 80) * 200); spr(FISH, { b: awake ? '#1A5A80' : '#06142A', E: awake ? '#1A5A80' : '#06142A', t: awake ? '#1A5A80' : '#06142A' }, fxp, fyp, P * 2); }
    rect(0, wl + 64, 340, 2 * P, '#8A5A2E'); rect(0, wl + 64, 340, P, '#B07A44'); for (k = 0; k < 3; k++) rect(20 + k * 120, wl + 72, 3 * P, H - wl, '#5E3A1A');
    res = fisher(HERO.x, wl + 64 - 12 * P, t, awake ? 'auto' : 'sleep', wl, 380, awake ? [CX, CARD.y + CARD.h - 50] : null, cer ? 2 : 1);
    if (awake) for (k = 0; k < 4; k++) { var q = ((t * MO() / 1700 + k * 0.27) % 1); if (q < 0.6) { var u = q / 0.6, jx = sn(820 + k * 110 + u * 60), jy = sn(wl + 10 - Math.sin(u * 3.14) * (90 + k * 20)); spr(FISH, FISHC, jx, jy, P, OUT); } }
    if (!awake) rect(0, 48, W, H - 48, 'rgba(4,6,16,.62)');
    return res;
  }

  // ---------- shared button bits
  function stOf(id, t) { var s = S[id]; return { m: s.mode, ms: t - s.t0, s: s }; }
  function bstate(m) { return m === 'hover' ? 'hover' : m === 'press' ? 'press' : 'idle'; }
  function pbtn(b, pal, bs, draw, o) { var dy = bs === 'hover' ? -P : bs === 'press' ? P : 0, hh = bs === 'press' ? b.h - P : b.h; box(b.x, b.y + dy, b.w, hh, pal, bs === 'press', bs === 'hover' ? pal[4] : pal[2], o); draw(b.x + b.w / 2, b.y + dy + (hh - (bs === 'press' ? P : 2 * P)) / 2 + 1); }
  function onBtn(b, t, label) { box(b.x, b.y, b.w, b.h, GREEN, false); var bl = Math.floor(t / 300) % 2; spr(LAMP, { g: bl ? '#D8FFE2' : '#7CF29A', G: '#FFFFFF' }, b.x + 16, b.y + b.h / 2 - 10, P); txt(label || 'AUTO ON', b.x + b.w / 2 + 12, b.y + (b.h - 8) / 2 + 1, fitSz(label || 'AUTO ON', 36, b.w - 50), '#FFFFFF', '#06381A'); }
  function thanks(cx, y, ms, col) { if (ms < 60) return; txt('THANK YOU!', cx, y, Math.round(popSize(ms - 60, 44)), col || '#FFE14A', OUT); }
  var LINE = ['TURNED ON AUTO', 'TURNED ON AUTO: GOLDEN!', 'TURNED ON AUTO IN RAINBOW', 'TURNED ON AUTO: THE SEA WORKS FOR THEM', 'IS TRYING AUTO: 5 FREE CASTS', 'WOKE THE SEA: AUTO IS ON', 'GAVE AUTO TO ALL ' + K.players + ' PLAYERS ON THE SERVER!', 'OPENED A MYTHICAL: AUTO!'];

  // ================= THE EIGHT TAKES =================
  var TK = [];
  // 1 PLAIN (control): a calm card, a static picture, a green button. Nothing moves until touched; the ceremony is small.
  TK[0] = function (t, st) {
    var r = CARD, cer = st.m === 'cer', b = { x: r.x + 24, y: r.y + r.h - 88, w: r.w - 48, h: 68 }, ms = st.ms;
    box(r.x, r.y, r.w, r.h, PLATE, false, '#18224A'); rect(r.x + 16, r.y + 16, r.w - 32, 172, OUT);
    scene(r.x + 20, r.y + 20, r.w - 40, 164, t, { sky: cer ? 'dawn' : 'night', hero: cer ? 'auto' : 'still' });
    txt('AUTO', CX, r.y + 222, 52, '#FFFFFF', OUT); txt('PLAYS ITSELF', CX, r.y + 258, 30, '#FFE9B8', OUT);
    if (cer) { onBtn(b, t); ring(CX, b.y + 30, ms, 40, 120, 300, '#FFFFFF'); parts(CX, b.y + 20, ms, { n: 14, seed: 3, spd: [150, 300], ang: [-3, -0.1], grav: 600, life: 600, cols: ['#FFFFFF', '#7CF29A'] }); thanks(CX, r.y + 44, ms, '#FFFFFF'); }
    else { pbtn(b, GREEN, bstate(st.m), function (cx, cy) { txt('R$ ' + K.price, cx, cy, 40, '#FFFFFF', '#06381A'); }); if (st.m === 'press') parts(CX, b.y + 30, ms, { n: 8, seed: 5, spd: [120, 220], ang: [-3.1, 0], grav: 400, life: 260, cols: ['#FFFFFF'] }); }
  };

  // 2 GOLD FOIL treasure card: embossed lattice, filigree corners, a round porthole where the hero fishes, a red ribbon price the coins fly into,
  //   a slow light sweep. Ceremony: white hit-stop, the card FLIPS to its golden seal, lands with a shake and a coin fountain.
  function foilFace(x, y, w, h, t, sweepPer, hot) {
    rect(x, y, w, h, OUT); rect(x + P, y + P, w - 2 * P, h - 2 * P, FOIL[3]);
    for (var j = 2; j < h / P - 2; j++) for (var i = 2; i < w / P - 2; i++) { if ((i + j) % 10 === 0) rect(x + i * P, y + j * P, P, P, FOIL[4]); else if ((i - j + 600) % 10 === 0) rect(x + i * P, y + j * P, P, P, FOIL[2]); }
    rect(x + P, y + P, w - 2 * P, P, FOIL[5]); rect(x + P, y + P, P, h - 2 * P, FOIL[5]); rect(x + P, y + h - 2 * P, w - 2 * P, P, FOIL[1]); rect(x + w - 2 * P, y + P, P, h - 2 * P, FOIL[1]);
    rect(x + 3 * P, y + 3 * P, w - 6 * P, P, FOIL[1]); rect(x + 3 * P, y + h - 4 * P, w - 6 * P, P, FOIL[1]); rect(x + 3 * P, y + 3 * P, P, h - 6 * P, FOIL[1]); rect(x + w - 4 * P, y + 3 * P, P, h - 6 * P, FOIL[1]);
    var FIL = ['ddd.', 'd.dd', 'dd..', '.d..'];
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (c) { var fx = c[0] ? x + w - 9 * P : x + 5 * P, fy = c[1] ? y + h - 9 * P : y + 5 * P; spr(c[0] ? FIL.map(function (rw) { return rw.split('').reverse().join(''); }) : FIL, { d: FOIL[0] }, fx, fy, P); });
    // the light sweep: three hard bands crossing the card on a diagonal
    var ph = (t % sweepPer) / 900; if (ph <= 1) { var pos = -120 + (w + 240) * ph; clip(x + P, y + P, w - 2 * P, h - 2 * P); for (var r = 0; r < h; r += P) { var o = sn(pos + (h - r) * 0.45); rect(x + o - 12, y + r, P, P, FOIL[4]); rect(x + o - 8, y + r, 12, P, FOIL[5]); rect(x + o + 4, y + r, 4, P, '#FFFFFF'); rect(x + o + 8, y + r, P, P, FOIL[4]); } g.restore(); }
    if (hot) for (var k = 0; k < 6; k++) { var q = ((t / 700 + k / 6) % 1), sx = x + sn(hash(k + Math.floor(t / 700 + k / 6) * 9) * w), sy = y + sn(hash(k * 3 + Math.floor(t / 700 + k / 6)) * h); if (q < 0.5) star(sx, sy, q * 400, 12, '#FFFFFF', 200); }
  }
  function porthole(cx, cy, r, t, sky, hero, to, sp) {
    var res = scene(cx - r, cy - r, 2 * r, 2 * r, t, { sky: sky, hero: hero, to: to, sp: sp, wl: 0.64, pier: 0.4 });
    for (var dy = -r - 3 * P; dy < r + 3 * P; dy += P) { var yy = dy + P / 2, hw = Math.abs(yy) < r ? sn(Math.sqrt(r * r - yy * yy)) : 0; rect(cx - r - 3 * P, cy + dy, r + 3 * P - hw, P, FOIL[3]); rect(cx + hw, cy + dy, r + 3 * P - hw, P, FOIL[3]); }
    ringPx(cx, cy, r + P, FOIL[0], P); ringPx(cx, cy, r + 2 * P, FOIL[5], P); ringPx(cx, cy, r + 3 * P, FOIL[1], P);
    for (var k = 0; k < 12; k++) { var a = k / 12 * 6.2832; rect(sn(cx + Math.cos(a) * (r + 6 * P)), sn(cy + Math.sin(a) * (r + 6 * P)), P, P, FOIL[0]); }
    return res;
  }
  function ribbon(cx, y, w, bump, label) {
    var x = cx - w / 2, hh = 56, by = y - (bump ? P : 0);
    rect(x - 28, by + 12, 32, hh - 8, '#6A0E1A'); rect(x + w - 4, by + 12, 32, hh - 8, '#6A0E1A'); rect(x - 28, by + 24, 8, 16, 'rgba(0,0,0,0)');
    for (var k = 0; k < 3; k++) { rect(x - 28, by + 16 + k * 16, P, 8, OUT); rect(x + w + 24, by + 16 + k * 16, P, 8, OUT); }
    rect(x, by, w, hh, OUT); rect(x + P, by + P, w - 2 * P, hh - 2 * P, '#B3202E'); rect(x + P, by + P, w - 2 * P, P, '#E85A5A'); rect(x + P, by + hh - 3 * P, w - 2 * P, 2 * P, '#7A1420');
    txt(label, cx, by + hh / 2 - 2, bump ? 46 : 42, FOIL[5], OUT);
  }
  TK[1] = function (t, st) {
    var r = CARD, ms = st.ms, m = st.m, tm = t * MO(), lift = m === 'hover' ? -2 * P : m === 'press' ? P : 0, x = r.x, y = r.y + lift;
    if (m !== 'cer') {
      rect(x + 3 * P, r.y + r.h + P, r.w - 6 * P, 2 * P, 'rgba(0,0,0,.45)');
      foilFace(x, y, r.w, r.h, m === 'hover' ? t * 2 : tm, m === 'hover' ? 1600 : 6000, m === 'hover');
      var res = porthole(CX, y + 108, 76, t, 'dawn', 'auto', [CX, y + 318], 1);
      txt('AUTO', CX, y + 223, 60, FOIL[5]); txt('AUTO', CX, y + 220, 60, FOIL[0]);
      txt('PLAYS ITSELF', CX, y + 256, 28, FOIL[0]);
      ribbon(CX, y + 290 + (m === 'press' ? P : 0), r.w - 40, res.bump, 'R$ ' + K.price);
      if (m === 'press') parts(CX, y + 300, ms, { n: 18, seed: 7, spd: [160, 320], ang: [-3.1, 0], grav: 700, life: 380, cols: [FOIL[5], FOIL[4], '#FFFFFF'], streak: 1 });
      return;
    }
    // ceremony: 0-90 white hit-stop; 90-410 flip in steps; 410 lands: shake, ring, star, coin fountain; the back is the golden seal
    var sh = shakeOf(ms, 410, 3 * P, 260); g.save(); g.translate(sh[0], sh[1]);
    if (ms < 90) { rect(x - P, y - P, r.w + 2 * P, r.h + 2 * P, '#FFFFFF'); g.restore(); return; }
    var steps = [1, 0.66, 0.33, 0.08, 0.33, 0.66, 1], si = Math.min(6, Math.floor((ms - 90) / 46)), sc = steps[si], back = si >= 4;
    if (ms < 410) { var w2 = sn(r.w * sc); foilFace(CX - w2 / 2, y, Math.max(2 * P, w2), r.h, t, 99999, false); if (!back) rect(CX - w2 / 2 + 2 * P, y + 2 * P, Math.max(0, w2 - 4 * P), 6 * P, FOIL[4]); g.restore(); return; }
    foilFace(x, y, r.w, r.h, t * 2, 1400, true);
    var sy2 = y + 108, spin = Math.floor(t / 120) % 2; for (var k3 = 0; k3 < 16; k3++) { var a3 = k3 / 16 * 6.2832 + (spin ? 0.2 : 0); rect(sn(CX + Math.cos(a3) * 84) - 8, sn(sy2 + Math.sin(a3) * 84) - 8, 16, 16, FOIL[0]); } disc(CX, sy2, 84, FOIL[1]); disc(CX, sy2, 76, FOIL[4]);
    porthole(CX, sy2, 60, t, 'day', 'auto', null, 2);
    txt('AUTO ON', CX, y + 223, 60, FOIL[5]); txt('AUTO ON', CX, y + 220, 60, FOIL[0]);
    txt('YOURS FOREVER', CX, y + 258, 28, FOIL[0]);
    ribbon(CX, y + 290, r.w - 40, false, 'THANK YOU!');
    g.restore();
    ring(CX, y + r.h / 2, ms - 410, 60, 260, 420, '#FFFFFF', FOIL[4]); star(CX, y + 40 + 56, ms - 410, 70, '#FFF6C8', 260);
    parts(CX, y + 10, ms - 410, { n: 36, seed: 11, spd: [260, 560], ang: [-2.7, -0.45], grav: 1100, life: 1500, cols: ['#FFC440'], coin: 1 });
  };

  // 3 PRISM: rainbow done well: oil on water flowing over a dark card, bright crests where colours meet, sparkle stars, a pearl price.
  //   Ceremony: hit-stop, a prismatic shock ring rolls over the WHOLE stage, the card goes full bright, a rainbow aura on the hero.
  function prismFace(x, y, w, h, t, bright) {
    var cols = w / P, rows = h / P, thr = bright ? 0.42 : 0.2;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var v = i * 0.9 + j * 0.55 + 5 * Math.sin(j / 7 + t / 900) + 4 * Math.sin(i / 11 - t / 1300) + t / 70, b = v / 6, bi = ((Math.floor(b) % 7) + 7) % 7, fr = b - Math.floor(b);
      g.fillStyle = fr < thr ? PRISM_L[bi] : (bright ? PRISM_L[(bi + 3) % 7] : PRISM_D[bi]); if (bright && fr >= thr) g.fillStyle = PRISM_D[bi]; g.fillRect(x + i * P, y + j * P, P, P);
    }
  }
  function sparkleStars(x, y, w, h, t, n, seed) {
    for (var k = 0; k < n; k++) { var per = 1300 + k * 210, cyc = Math.floor((t + k * 377) / per), ph = ((t + k * 377) % per) / per; if (ph > 0.45) continue; var sx = x + sn(hash(cyc * 13 + k + seed) * w), sy = y + sn(hash(cyc * 7 + k * 3 + seed) * h), L = ph < 0.15 ? 8 : ph < 0.3 ? 16 : 8;
      rect(sx - L, sy, 2 * L + P, P, '#FFFFFF'); rect(sx, sy - L, P, 2 * L + P, '#FFFFFF'); if (L > 8) { rect(sx - P, sy - P, 3 * P, 3 * P, '#FFFFFF'); } }
  }
  TK[2] = function (t, st) {
    var r = CARD, ms = st.ms, m = st.m, cer = m === 'cer', tm = t * MO() * (m === 'hover' ? 3 : 1), lift = m === 'hover' ? -2 * P : m === 'press' ? P : 0, y = r.y + lift, ce = cer ? stopT(ms, 0, 90) : 0;
    var sh = cer ? shakeOf(ms, 90, 2 * P, 220) : [0, 0]; g.save(); g.translate(sh[0], sh[1]);
    rect(r.x - P, y - P, r.w + 2 * P, r.h + 2 * P, OUT); prismFace(r.x, y, r.w, r.h, cer ? t * 3 : tm, cer && ms < 1200);
    rect(r.x + P, y + P, r.w - 2 * P, P, '#FFFFFF'); rect(r.x + P, y + r.h - 2 * P, r.w - 2 * P, P, '#B8B0D8');
    rect(r.x + 16, y + 16, r.w - 32, 172, OUT); var res = scene(r.x + 20, y + 20, r.w - 40, 164, t, { sky: cer ? 'dawn' : 'night', hero: 'auto', to: [CX, y + r.h - 54], sp: cer ? 2 : 1 });
    clip(r.x + 20, y + 20, r.w - 40, 164); var gp = ((tm / 2600) % 1) * 600 - 150; for (var rr = 0; rr < 164; rr += P) { var o = sn(gp + rr * 0.6); rect(r.x + 20 + o, y + 20 + rr, 8, P, PRISM_L[Math.floor(rr / 24) % 7]); } g.restore();
    if (cer && ms > 90) { for (var k = 0; k < 7; k++) ringPx(r.x + 48, y + 96, 30 + k * P, RB[(k + Math.floor(t / 80)) % 7], P); }
    txt('AUTO', CX, y + 224, 56, '#FFFFFF', OUT); txt('PLAYS ITSELF', CX, y + 260, 28, '#F0E8FF', OUT);
    var b = { x: r.x + 24, y: y + r.h - 88, w: r.w - 48, h: 68 };
    if (cer) onBtn(b, t);
    else pbtn(b, ['#2A1A4A', '#FFFFFF', '#F0EEFF', '#B8B0D8', '#FFFFFF'], bstate(m), function (cx, cy) { txt('R$ ' + K.price, cx, cy - (res.bump ? 2 : 0), res.bump ? 46 : 42, '#2A1A4A'); for (var k2 = 0; k2 < 7; k2++) rect(cx - 56 + k2 * 16, cy + 22, 16, P, RB[(k2 + Math.floor(tm / 200)) % 7]); });
    sparkleStars(r.x, y, r.w, r.h, tm, m === 'hover' ? 9 : 5, 1);
    g.restore();
    if (m === 'press') parts(CX, b.y + 30, ms, { n: 22, seed: 13, spd: [180, 360], ang: [-3.1, 0], grav: 600, life: 360, cols: RB, streak: 1 });
    if (cer) {
      if (ms < 90) rect(r.x - P, y - P, r.w + 2 * P, r.h + 2 * P, '#FFFFFF');
      for (var q = 0; q < 7; q++) { var rr2 = (ce - 90) * 1.1 - q * 18; if (rr2 > 20 && rr2 < 1000) ringPx(CX, y + r.h / 2, rr2, RB[q], 2 * P); }
      parts(CX, y + r.h / 2, ce - 90, { n: 44, seed: 17, spd: [240, 620], ang: [0, 6.28], grav: 300, life: 1100, cols: RB, streak: 1 });
      [[r.x - 30, y + 60], [r.x + r.w + 26, y + 150], [CX, y - 30]].forEach(function (p, i2) { star(p[0], p[1], ce - 120 - i2 * 110, 44, PRISM_L[i2 * 2], 420); });
      thanks(CX, y + 44, ms);
    }
  };

  // 4 DIORAMA: the card IS the scene: a shadow box with sky, sea cut open to show fish swimming below, the pier, the hero fishing; a bucket counts his catch.
  //   Ceremony: night flips to day in steps, ten fish leap at once, a big +1250 rises from the bucket, the pier lantern lights.
  TK[3] = function (t, st) {
    var r = CARD, ms = st.ms, m = st.m, cer = m === 'cer', sp = (m === 'hover' ? 2 : 1) * MO(), tw2 = t * sp, x = r.x, y = r.y + (m === 'press' ? P : 0), k;
    var sh = cer ? shakeOf(ms, 0, 2 * P, 200) : [0, 0]; g.save(); g.translate(sh[0], sh[1]);
    var sk = cer ? (ms < 160 ? 'night' : ms < 320 ? 'dawn' : 'day') : 'night', wl = y + 170, floor = y + r.h - 96;
    rect(x - 2 * P, y - 2 * P, r.w + 4 * P, r.h + 4 * P, '#3A2410'); rect(x - P, y - P, r.w + 2 * P, r.h + 2 * P, '#8A5A2E'); rect(x, y, r.w, r.h, OUT);
    clip(x, y, r.w, r.h);
    bands(x, y, r.w, wl - y, SKY[sk]);
    if (sk === 'night') for (k = 0; k < 40; k++) rect(x + sn(hash(k + 3) * r.w), y + sn(hash(k + 5) * 120), P, P, Math.floor(t / 400 + k) % 5 ? '#C8D4FF' : '#5A6498'); else { disc(x + 220, wl - 40, 30, '#FFF6C8'); disc(x + 220, wl - 40, 20, '#FFFFFF'); }
    for (k = 0; k < 2; k++) { var cxp = x + sn(((hash(k + 2) * 400 + tw2 * 0.02 * (k + 1)) % 400) - 60); rect(cxp, y + 40 + k * 40, 72, 8, sk === 'night' ? '#2A3468' : '#FFFFFF'); rect(cxp + 12, y + 32 + k * 40, 40, 8, sk === 'night' ? '#2A3468' : '#FFFFFF'); }
    var gl = sn(((tw2 * 0.05) % 360)); spr(['w...w', '.w.w.', '..w..'], { w: sk === 'night' ? '#8A93B8' : '#FFFFFF' }, x + (gl % r.w), y + 70 + sn(Math.sin(tw2 / 400) * 8), P);
    bands(x, wl, r.w, floor - wl, sk === 'night' ? ['#123A5E', '#0E3050', '#0A2642', '#081E36'] : ['#2AA8D8', '#1E90C4', '#1678AA', '#126496']);
    rect(x, wl, r.w, P, sk === 'night' ? '#5A8AC8' : '#C8F0FF');
    for (k = 0; k < 4; k++) { var dir = k % 2 ? 1 : -1, fx = x + sn((((hash(k + 11) * 380 + dir * tw2 * 0.04 * (1 + k * 0.3)) % 380) + 380) % 380 - 40), fy = wl + 40 + k * 26; spr(dir > 0 ? FISH : FISH.map(function (rw) { return rw.split('').reverse().join(''); }), { b: ['#FF8A5A', '#5BE36A', '#C25AFF', '#3AC8FF'][k], E: INK, t: ['#D9433A', '#2A9A4A', '#7A2AAA', '#1A7AAA'][k] }, fx, fy, P, OUT); }
    for (k = 0; k < 6; k++) { var bq = ((tw2 / 1800 + k / 6) % 1); rect(x + 30 + k * 44 + sn(Math.sin(bq * 9) * 4), sn(floor - 10 - bq * (floor - wl - 20)), P, P, '#9AD8FF'); }
    bands(x, floor, r.w, r.h - (floor - y), ['#C8A060', '#A88040', '#886030']);
    for (k = 0; k < 5; k++) { var sway = Math.floor(tw2 / 500 + k) % 2 ? P : 0; for (var q = 0; q < 5; q++) rect(x + 20 + k * 62 + (q % 2 ? sway : 0), floor - q * 8 - 8, P, 8, '#2A8A4A'); }
    // pier + hero + bucket + lantern
    rect(x, wl - 2 * P, 150, 2 * P, '#8A5A2E'); rect(x, wl - 2 * P, 150, P, '#B07A44'); rect(x + 16, wl, 3 * P, floor - wl, '#5E3A1A'); rect(x + 120, wl, 3 * P, floor - wl, '#5E3A1A');
    var catches = 37 + Math.floor(tw2 / K.loop); rect(x + 92, wl - 2 * P - 24, 28, 24, OUT); rect(x + 96, wl - 2 * P - 20, 20, 20, '#6A7282'); rect(x + 96, wl - 2 * P - 20, 20, P, '#FFC440');
    var res = fisher(x + 2 * P, wl - 2 * P - 12 * P, tw2, 'auto', wl, x + 230, [x + 106, wl - 30], cer ? 2 : 1);
    digits(String(catches), x + 106, wl - 2 * P - 56 - (res.bump ? P : 0), res.bump ? 4 : 3, '#FFF6C8', '#FFC440', true);
    rect(x + 136, wl - 2 * P - 44, P, 44, '#3A2410'); var lit = cer && ms > 600; rect(x + 128, wl - 2 * P - 56, 5 * P, 4 * P, OUT); rect(x + 132, wl - 2 * P - 52, 3 * P, 2 * P, lit ? (Math.floor(t / 200) % 2 ? '#7CF29A' : '#D8FFE2') : '#3A4A5A');
    g.restore();
    // title board hanging from two ropes
    rect(x + 60, y, P, 24, '#C8A060'); rect(x + r.w - 64, y, P, 24, '#C8A060'); box(x + 40, y + 20, r.w - 80, 52, ['#2A1A0C', '#C89A5A', '#8A5A2E', '#5E3A1A'], false);
    txt('AUTO', CX, y + 42, 44, '#FFE9B8', OUT);
    var b = { x: x + 24, y: y + r.h - 82, w: r.w - 48, h: 64 };
    if (cer) onBtn(b, t); else pbtn(b, GREEN, bstate(m), function (cx, cy) { txt('R$ ' + K.price, cx, cy, 40, '#FFFFFF', '#06381A'); });
    g.restore();
    if (m === 'press') parts(x + 230, wl, ms, { n: 14, seed: 19, spd: [120, 260], ang: [-2.6, -0.5], grav: 900, life: 400, cols: ['#FFFFFF', '#9AD8FF'] });
    if (cer) {
      ring(x + 230, wl, ms, 10, 140, 360, '#FFFFFF', '#9AD8FF', 0.35);
      for (k = 0; k < 10; k++) { var a = ms - 200 - k * 50, fl = 700; if (a > 0 && a < fl) { var u = a / fl; spr(FISH, { b: RB[k % 7], E: INK, t: '#FFFFFF' }, sn(x + 20 + k * 28 + u * 30), sn(wl - Math.sin(u * 3.14) * (120 + (k % 3) * 40)), P, OUT); } }
      var na = ms - 450; if (na > 0) { var ny = y + 150 - Math.min(60, na * 0.12); digits('+1250', x + 106, ny, Math.round(popSize(na, 6)), '#FFF6C8', '#FFC440', true); }
      parts(x + 106, wl - 30, ms - 450, { n: 20, seed: 23, spd: [200, 420], ang: [-2.8, -0.3], grav: 900, life: 1200, cols: ['#FFC440'], coin: 1 });
      thanks(CX, y + 250, ms);
    }
  };

  // 5 TRY LEVER: a friendly machine. A huge red-knob lever says TRY IT; the price is a small paper tag. Pull = the free try:
  //   the lever slams, sparks, five bulbs light one by one, a big 5 pops, the hero wakes and fishes. Afterwards the tag becomes KEEP IT; buying stamps YOURS!
  var LEVER = { x: 700, y: 330, w: 80, h: 190 };
  TK[4] = function (t, st) {
    var r = CARD, ms = st.ms, m = st.m, tried = st.s.tried && m !== 'trial', trial = m === 'trial', cer = m === 'cer', tm = t * MO(), x = r.x, y = r.y, k;
    var sh = trial ? shakeOf(ms, 60, 3 * P, 260) : cer ? shakeOf(ms, 120, 3 * P, 260) : [0, 0]; g.save(); g.translate(sh[0], sh[1]);
    box(x, y, r.w, r.h, ['#06202A', '#6AC8D8', '#1E6A7A', '#0E3A48'], false);
    for (k = 0; k < 4; k++) { var rx = k % 2 ? x + r.w - 16 : x + 12, ry = k < 2 ? y + 12 : y + r.h - 20; rect(rx, ry, 2 * P, 2 * P, '#9AD8E0'); rect(rx + P, ry + P, P, P, '#0E3A48'); }
    var on = trial && ms > 300 || tried || cer;
    rect(x + 16, y + 16, r.w - 32, 150, OUT); scene(x + 20, y + 20, r.w - 40, 142, t, { sky: on ? 'dawn' : 'night', hero: on ? 'auto' : 'sleep', sp: trial ? 2 : 1 });
    // five bulbs
    var left = tried ? Math.max(0, K.trial - Math.floor((t - (st.s.triedAt || t)) / K.loop)) : 0;
    for (k = 0; k < 5; k++) { var bx = x + 34 + k * 46, by = y + 186, lit = trial ? ms > 300 + k * 110 : tried ? k < left : cer; if (cer && Math.floor(t / 100) % 2) lit = true;
      disc(bx, by, 14, OUT); disc(bx, by, 10, lit ? '#FFE14A' : '#3A4A52'); if (lit) { rect(bx - 4, by - 8, P, P, '#FFFFFF'); } }
    if (trial) for (k = 0; k < 5; k++) ring(x + 34 + k * 46, y + 186, ms - 300 - k * 110, 10, 40, 220, '#FFF6C8');
    // the TRY IT plate or, after the try, the buy button
    var b = { x: x + 20, y: y + 222, w: 172, h: 136 };
    if (!tried && !cer) { box(b.x, b.y, b.w, b.h, GOLD5(), m === 'press', m === 'hover' ? '#FFD870' : '#FFC440'); txt('TRY', b.x + b.w / 2, b.y + 42, 56, '#3A1A02'); txt('IT!', b.x + b.w / 2, b.y + 90, 56, '#3A1A02');
      var arrow = Math.floor(tm / 300) % 2 ? P : 0; spr(['.y..', 'yyy.', 'yyyy', 'yyy.', '.y..'], { y: '#FFFFFF' }, b.x + b.w + 6 + arrow, b.y + 50, P, OUT); }
    else if (cer) onBtn({ x: b.x, y: b.y + 30, w: b.w, h: 76 }, t, 'AUTO ON');
    else pbtn({ x: b.x, y: b.y + 30, w: b.w, h: 76 }, GREEN, bstate(m), function (cx, cy) { txt('KEEP IT', cx, cy - 12, 30, '#FFFFFF', '#06381A'); txt('R$ ' + K.price, cx, cy + 16, 28, '#D8FFE2', '#06381A'); });
    // the lever: slot, arm and knob; u = 0 up, 1 down
    var u = 0; if (tried || cer) u = 0; else if (trial) u = ms < 60 ? 0.6 + ms / 150 : 1; else if (m === 'press') u = 0.55; else if (m === 'hover') u = 0.08 + (Math.floor(t / 120) % 2) * 0.04; else { var wig = (tm % 3000); u = wig < 240 ? (Math.floor(wig / 60) % 2) * 0.06 : 0; }
    u = Math.min(1, u); var L = LEVER, sx = L.x + 40, slotT = y + 222, slotB = y + 352;
    rect(sx - 4 * P, slotT - P, 8 * P, slotB - slotT + 2 * P, OUT); rect(sx - 3 * P, slotT, 6 * P, slotB - slotT, '#0E2A34'); rect(sx - P, slotT + 8, 2 * P, slotB - slotT - 16, '#000000');
    var piv = slotB - 8, ky = sn(lerp(slotT - 80, slotB - 30, u)), kx = sx + sn((1 - u) * 6);
    for (var yy = Math.min(ky, piv); yy < Math.max(ky, piv); yy += P) rect(sn(lerp(sx, kx, (yy - piv) / (ky - piv || 1))) - P, yy, 2 * P, P, '#C8D0D8');
    disc(kx, ky, 26, OUT); disc(kx, ky, 22, m === 'hover' ? '#FF5A5A' : '#D9233A'); disc(kx - 6, ky - 6, 8, '#FF9A9A'); rect(kx - 10, ky - 12, P, P, '#FFFFFF');
    // the price: a small paper tag on a string (bumps when a coin lands in the try)
    var tg = { x: x + r.w - 100, y: y + 124 }; rect(tg.x + 40, tg.y - 14, P, 14, '#E8E0C8'); box(tg.x, tg.y, 84, 34, ['#4A2C13', '#FFF8E0', '#F0E4C0', '#C8B890'], false); txt('R$ ' + K.price, tg.x + 42, tg.y + 15, 24, '#4A2C13');
    g.restore();
    if (trial) {
      star(kx, slotB - 30, ms - 60, 46, '#FFE14A', 260); parts(sx, slotB - 20, stopT(ms, 60, 70) - 60, { n: 26, seed: 29, spd: [200, 480], ang: [-3.0, -0.2], grav: 900, life: 600, cols: ['#FFE14A', '#FF9A2A', '#FFFFFF'], streak: 1 });
      var na = ms - 820; if (na > 0) { digits('5', x + 150, y + 40 - Math.min(16, na * 0.05), Math.round(popSize(na, 16)), '#FFF6C8', '#FFC440', true); txt('FREE CASTS', x + 150, y + 150, 34, '#FFFFFF', OUT); }
    }
    if (cer) { var sa = ms - 120; if (sa > 0) { var ss = sa < 60 ? 2 : sa < 120 ? 1.4 : 1; g.save(); g.translate(CX, y + 120); g.scale(ss, ss); box(-120, -40, 240, 80, ['#5A0A14', '#FF8A9A', '#D9233A', '#8A1420'], false); txt('YOURS!', 0, -4, 60, '#FFFFFF', '#5A0A14'); g.restore(); }
      parts(CX, y + 120, ms - 120, { n: 40, seed: 31, spd: [240, 560], ang: [0, 6.28], grav: 600, life: 1300, cols: RB, streak: 1 }); ring(CX, y + 120, ms - 120, 60, 300, 400, '#FFFFFF', '#FFE14A'); }
  };
  function GOLD5() { return ['#3A1A02', '#FFF6C8', '#FFC440', '#E0861A', '#FFD870']; }

  // 6 WAKE: a window card on the REAL stage. Hovering wakes the whole world behind it (night to dawn, the hero fishes, fish leap, coins fly into the price).
  //   Ceremony: the sun bursts into turning rays over the whole stage, every fish leaps at once, coins rain into the price.
  TK[5] = function (t, st, stageRes) {
    var r = CARD, ms = st.ms, m = st.m, cer = m === 'cer', y = r.y + (m === 'press' ? P : 0), x = r.x, wy = y + 16, wh = 190;
    rect(x, y, r.w, 16, '#18224A'); rect(x, y, 16, wh + 32, '#18224A'); rect(x + r.w - 16, y, 16, wh + 32, '#18224A');
    rect(x, y, r.w, P, OUT); rect(x, y, P, r.h, OUT); rect(x + r.w - P, y, P, r.h, OUT);
    rect(x + 12, wy - P, r.w - 24, P, OUT); rect(x + 12, wy + wh, r.w - 24, P, OUT); rect(x + 12, wy, P, wh, OUT); rect(x + r.w - 16, wy, P, wh, OUT);
    rect(x + 4, y + 4, r.w - 8, P, '#2B3A6B');
    box(x, wy + wh + 4, r.w, r.h - wh - 20, PLATE, false, '#18224A');
    txt('AUTO', CX, wy + wh + 46, 52, '#FFFFFF', OUT); txt('PLAYS ITSELF', CX, wy + wh + 82, 28, '#FFE9B8', OUT);
    var b = { x: x + 24, y: y + r.h - 76, w: r.w - 48, h: 64 }, bump = stageRes && stageRes.bump;
    if (cer) onBtn(b, t); else pbtn(b, GREEN, bstate(m), function (cx, cy) { txt('R$ ' + K.price, cx, cy - (bump ? 2 : 0), bump ? 46 : 40, '#FFFFFF', '#06381A'); });
    if (m === 'press') parts(CX, b.y + 30, ms, { n: 14, seed: 37, spd: [160, 300], ang: [-3.1, 0], grav: 600, life: 300, cols: ['#FFFFFF', '#FFE14A'] });
    if (cer) thanks(CX, wy + 30, ms);
  };
  function wakeFx(t, ms) {      // drawn between the stage and the card: the ceremony's sun rays, fish fountain and coin rain
    var c = stopT(ms, 0, 60);
    if (ms > 60) rays(640, STAGE_WL - 36, 14, 900, t / 1400, ['#FFE9A0', '#FFC07A'], 22);
    for (var k = 0; k < 12; k++) { var a = c - 120 - k * 40, fl = 800; if (a > 0 && a < fl) { var u = a / fl; spr(FISH, FISHC, sn(60 + k * 100 + u * 40), sn(STAGE_WL + 20 - Math.sin(u * 3.14) * (180 + (k % 4) * 40)), P, OUT); } }
    parts(CX, 60, c - 200, { n: 36, seed: 41, spd: [40, 160], ang: [0.9, 2.2], grav: 900, life: 1600, cols: ['#FFC440'], coin: 1 });
    ring(640, STAGE_WL - 36, c, 60, 700, 500, '#FFFFFF', '#FFE14A');
  }

  // 7 GIFT: a crate with a red bow, carried by a crew of five little heroes; the buyer's hero rides on top wearing a crown.
  //   Ceremony: the crate bursts, twelve gifts arc out to twelve players across the top of the screen; each lights up; a big x12.
  TK[6] = function (t, st) {
    var ms = st.ms, m = st.m, cer = m === 'cer', hov = m === 'hover', pr = m === 'press', tm = t * MO(), k;
    var step = Math.floor(tm / 180) % 2, bob = pr ? 2 * P : hov ? (step ? -2 * P : 0) : (step ? P : 0), cx = CX, cy = 270 + bob, cw = 232, ch = 140, cx0 = cx - cw / 2;
    var sh = cer ? shakeOf(ms, 0, 3 * P, 260) : pr ? shakeOf(ms, 0, P, 120) : [0, 0]; g.save(); g.translate(sh[0], sh[1]);
    box(CX - 190, 156, 380, 60, ['#2A1A0C', '#C89A5A', '#8A5A2E', '#5E3A1A'], false); txt('FOR THE WHOLE SERVER', CX, 182, 34, '#FFE9B8', OUT);
    // crew under the crate
    if (!cer || ms < 120) {
      rect(cx0 - P, cy - P, cw + 2 * P, ch + 2 * P, OUT); rect(cx0, cy, cw, ch, '#A8743A'); for (k = 0; k < 6; k++) rect(cx0, cy + k * 24, cw, P, '#6A4420'); rect(cx0, cy, 2 * P, ch, '#6A4420'); rect(cx0 + cw - 2 * P, cy, 2 * P, ch, '#6A4420');
      rect(cx - 3 * P, cy, 6 * P, ch, '#D9233A'); rect(cx0, cy + ch / 2 - 3 * P, cw, 6 * P, '#D9233A'); rect(cx - 3 * P, cy, P, ch, '#FF8A9A');
      spr(BOW, BOWC, cx - 14, cy - 22, P, OUT);
      // the price tag hanging off the crate
      rect(cx0 + cw - 8, cy + 8, P, 30, '#E8E0C8');
    }
    for (k = 0; k < 5; k++) { var hx = cx0 + 6 + k * 46, hy = cy + ch - 12 + (hov && (k + step) % 2 ? -P : 0); spr(step ^ (k % 2) ? MINI : MINI2, { h: HAIRS[k + 1], f: '#FFC9A0', E: INK, m: '#B3402A', r: ['#3A6AD9', '#2FCB66', '#C25AFF', '#FF9A2A', '#3AC8FF'][k], a: '#FFC9A0', p: '#2B3A6B', k: '#2A1A0C' }, hx, hy, P, OUT); if (hov) { rect(hx - P, hy + 16, P, 3 * P, '#FFC9A0'); rect(hx + 7 * P, hy + 16, P, 3 * P, '#FFC9A0'); } }
    // buyer on top with crown
    var by = cer ? cy - 70 - Math.min(40, Math.max(0, ms - 120) * 0.2) : cy - 70, wave = Math.floor(tm / 260) % 2;
    spr(MAN, MANC, cx + 30, by, P, OUT); spr(CROWN, CROWNC, cx + 38, by - 5 * P + (hov && step ? -P : 0), P, OUT);
    if (wave || cer) { rect(cx + 30 + 10 * P, by + 3 * P, P, 4 * P, '#FFC9A0'); }
    if (hov || cer) for (k = 0; k < 3; k++) { var q = ((t / 500 + k / 3) % 1); if (q < 0.4) star(cx + 40 + (k - 1) * 22, by - 30, q * 500, 10, '#FFF6C8', 200); }
    var b = { x: CX - 130, y: 478, w: 260, h: 64 };
    if (cer) onBtn(b, t, 'GIVEN!'); else pbtn(b, GREEN, bstate(m), function (cx2, cy2) { txt('GIFT  R$ ' + K.price, cx2, cy2, 38, '#FFFFFF', '#06381A'); });
    g.restore();
    if (pr) parts(CX, 440, ms, { n: 12, seed: 43, spd: [60, 160], ang: [-3.1, 0], grav: 300, life: 300, cols: ['#C8A060', '#E8D8B0'] });
    if (cer) {
      for (k = 0; k < 6; k++) { var a = ms / 1000; rect(sn(cx + Math.cos(k) * 300 * a * (k % 2 ? 1 : -1)), sn(cy + 20 - 380 * a + 700 * a * a + k * 6), 32, 8, '#A8743A'); }
      star(cx, cy + 40, ms - 40, 60, '#FFFFFF', 260); ring(cx, cy + 40, ms, 30, 220, 380, '#FFE14A', '#FFFFFF');
      for (k = 0; k < K.players; k++) { var hxp = 140 + k * 92, hyp = 96, a2 = ms - 180 - k * 60, fl2 = 420, arrived = a2 >= fl2;
        if (a2 > 0 && !arrived) { var u = a2 / fl2; spr(GEAR, { g: '#FFC440' }, sn(lerp(cx, hxp, eo(u))), sn(lerp(cy, hyp, u) - Math.sin(u * 3.14) * 120), P, OUT); }
        if (arrived) { var hs = a2 - fl2 < 60 ? 2 * P : P * 1.5 | 0; rect(hxp - 6, hyp - 6, 7 * P + 12, 7 * P + 12, '#FFE14A'); spr(HEAD, { h: HAIRS[k], f: '#FFC9A0', E: INK, m: '#B3402A' }, hxp, hyp, P, OUT); spr(GEAR, { g: '#E0861A' }, hxp + 6 * P, hyp - 3 * P, 2, OUT); if (a2 - fl2 < 200) star(hxp + 14, hyp + 14, a2 - fl2, 20, '#FFFFFF', 200); } }
      var na = ms - 1000; if (na > 0) digits('x' + K.players, CX - 130, 250, Math.round(popSize(na, 10)), '#FFF6C8', '#FFC440', true);
    }
  };

  // 8 MYTHICAL: a sealed iron chest-card: chains, a skull lock, crimson light leaking through cracks; the hero fishes behind bars.
  //   Ceremony: it shakes, cracks race, hit-stop + white flash, it SPLITS open and light pours out in a pillar and rays; the AUTO emblem rises.
  var CRACKS = (function () { var a = []; for (var c = 0; c < 9; c++) { var pts = [], x = 150, y = 210, ang = -2.6 + c * 0.66 + hash(c) * 0.3; for (var s = 0; s < 7; s++) { x += Math.cos(ang) * 14; y += Math.sin(ang) * 14; ang += (hash(c * 9 + s) - 0.5) * 0.9; pts.push([x, y]); } a.push(pts); } return a; })();
  function chestHalf(x, y, w, h, t, glow, side, hov, jit) {
    clip(x, y, w, h);
    var cx = CARD.x, cy = CARD.y;
    rect(cx, cy, CARD.w, CARD.h, '#1A1020'); for (var k = 0; k < 9; k++) rect(cx, cy + k * 44, CARD.w, P, '#2A1A2A');
    for (k = 0; k < 3; k++) { rect(cx, cy + 20 + k * 150, CARD.w, 3 * P, '#3A3E48'); for (var q = 0; q < 10; q++) rect(cx + 14 + q * 30, cy + 24 + k * 150, P, P, '#7A808A'); }
    rect(cx + 40, cy, 3 * P, CARD.h, '#3A3E48'); rect(cx + CARD.w - 52, cy, 3 * P, CARD.h, '#3A3E48');
    // the cracks (light)
    CRACKS.forEach(function (pts, ci) { if (ci >= glow.n) return; pts.forEach(function (p, pi) { if (pi > glow.len) return; var c1 = glow.hot ? MYTH_L : MYTH; rect(sn(cx + p[0]), sn(cy + p[1]), P, P, c1); if (glow.wide) rect(sn(cx + p[0]) + P, sn(cy + p[1]), P, P, MYTH); }); });
    // barred window with the hero inside
    rect(cx + 70, cy + 52, 160, 100, OUT); scene(cx + 74, cy + 56, 152, 92, t, { sky: 'night', hero: 'auto', sp: 1 });
    for (k = 0; k < 6; k++) rect(cx + 82 + k * 26, cy + 56, 2 * P, 92, '#3A3E48');
    // chains in an X with the skull lock
    for (k = 0; k < 60; k++) { var u = k / 60, c2 = (k % 3) ? '#7A808A' : '#3A3E48'; rect(sn(cx + 10 + u * (CARD.w - 20)) + jit, sn(cy + 170 + u * 150), 2 * P, 2 * P, c2); rect(sn(cx + CARD.w - 18 - u * (CARD.w - 20)) - jit, sn(cy + 170 + u * 150), 2 * P, 2 * P, c2); }
    var lx = CX - 14 + jit, ly = cy + 226; rect(lx - 2 * P, ly - 2 * P, 11 * P, 12 * P, OUT); spr(SKULL, { w: glow.hot ? '#FFF0E0' : '#E8DCC0', E: glow.hot ? MYTH : OUT, n: OUT }, lx, ly, P);
    // light leaking from the top seam
    for (k = 0; k < 10; k++) { var hgt = sn(4 + hash(k + Math.floor(t / 140)) * (glow.hot ? 30 : 16)); rect(sn(cx + 16 + k * 28), cy - hgt, P, hgt, MYTH); }
    g.restore();
  }
  TK[7] = function (t, st) {
    var r = CARD, ms = st.ms, m = st.m, cer = m === 'cer', hov = m === 'hover', pr = m === 'press', tm = t * MO(), k;
    var pulse = Math.floor(tm / 500) % 2, glow = { n: hov || pr ? 9 : 5, len: hov || pr ? 7 : 4 + pulse, hot: hov || pr, wide: pr };
    var jit = hov && Math.floor(t / 70) % 2 ? P : 0;
    if (!cer) {
      var sh = pr ? shakeOf(ms, 0, 2 * P, 200) : [0, 0]; g.save(); g.translate(sh[0], sh[1]);
      rect(r.x - P, r.y - P, r.w + 2 * P, r.h + 2 * P, MYTH); rect(r.x, r.y, r.w, r.h, OUT);
      chestHalf(r.x, r.y, r.w, r.h, t, glow, 0, hov, jit);
      txt('MYTHICAL', CX, r.y + 188, 26, MYTH, OUT); txt('AUTO', CX, r.y + 300, 52, '#FFE9D0', OUT);
      var b = { x: r.x + 40, y: r.y + r.h - 64, w: r.w - 80, h: 52 }; pbtn(b, ['#05070F', '#7A808A', '#2A2E38', '#14161C', '#3A3E48'], bstate(m), function (cx, cy) { txt('R$ ' + K.price, cx, cy, 34, MYTH_L, OUT); });
      for (k = 0; k < 8; k++) { var q = ((tm / 2000 + k / 8) % 1); rect(sn(r.x + 20 + hash(k + 5) * (r.w - 40)), sn(r.y - q * 60), P, P, q < 0.5 ? MYTH_L : MYTH); }
      g.restore();
      if (pr) { parts(CX, r.y + 240, ms, { n: 16, seed: 47, spd: [140, 300], ang: [0, 6.28], grav: 400, life: 320, cols: [MYTH, MYTH_L, '#FFFFFF'], streak: 1 }); star(CX, r.y + 240, ms, 30, MYTH_L, 200); }
      return;
    }
    // ceremony
    var c = stopT(ms, 150, 100), open = eo((c - 160) / 380), sh2 = ms < 250 ? shakeOf(ms, 0, 3 * P, 250) : [0, 0];
    if (c > 150) { var pw = sn(40 + open * 120); rect(CX - pw, 48, 2 * pw, H - 48, '#7A1A2A'); rect(CX - pw * 0.6, 48, pw * 1.2, H - 48, MYTH); rect(CX - pw * 0.3, 48, pw * 0.6, H - 48, MYTH_L); rect(CX - pw * 0.12, 48, pw * 0.24, H - 48, '#FFFFFF'); rays(CX, r.y + 200, 10, 700, t / 2000, [MYTH, '#FFD24A'], 18); }
    g.save(); g.translate(sh2[0], sh2[1]);
    var dx = sn(open * 120), half = r.w / 2, glow2 = { n: 9, len: c < 150 ? Math.floor(c / 20) : 7, hot: true, wide: true };
    g.save(); g.translate(-dx, 0); chestHalf(r.x, r.y, half, r.h, t, glow2, 0, false, 0); rect(r.x + half - P, r.y, P, r.h, MYTH_L); g.restore();
    g.save(); g.translate(dx, 0); chestHalf(r.x + half, r.y, half, r.h, t, glow2, 1, false, 0); rect(r.x + half, r.y, P, r.h, MYTH_L); g.restore();
    g.restore();
    if (ms >= 150 && ms < 216) rect(0, 48, W, H - 48, '#FFFFFF');
    parts(CX, r.y + 200, c - 150, { n: 40, seed: 53, spd: [260, 700], ang: [0, 6.28], grav: 400, life: 1200, cols: [MYTH, MYTH_L, '#FFD24A', '#FFFFFF'], streak: 1 });
    ring(CX, r.y + 200, c - 150, 40, 520, 520, '#FFFFFF', MYTH);
    var ea = c - 420; if (ea > 0) { var ey = sn(r.y + 230 - Math.min(110, ea * 0.3) + Math.sin(t / 300) * 4), gs = ea < 60 ? 20 : 16;
      spr(GEAR, { g: '#FFD24A' }, CX - 3.5 * gs, ey - 3.5 * gs, gs, OUT); disc(CX, ey, 40, '#FFF6C8'); spr(MAN, MANC, CX - 20, ey - 24, P, OUT);
      txt('AUTO', CX, ey + 96, Math.round(popSize(ea, 64)), '#FFF6C8', MYTH); }
    if (ms > 1100) { var b2 = { x: r.x + 40, y: r.y + r.h - 64, w: r.w - 80, h: 56 }; onBtn(b2, t); }
  };

  // ================= THE EIGHT SMALL BUTTONS (136 x 68 in the Auto slot of the busy fishing screen) =================
  var SM = [];
  function smallText(cx, cy, a, b2, ca, cb, ol) { txt(a, cx, cy - 12, fitSz(a, 30, 118), ca, ol); txt(b2, cx, cy + 14, 22, cb, ol); }
  function smallCer(T, B, ms, t, cols, line) {
    var sh = shakeOf(ms, 0, P, 160); g.save(); g.translate(sh[0], sh[1]); onBtn(B, t); g.restore();
    if (ms < 50) rect(B.x - P, B.y - P, B.w + 2 * P, B.h + 2 * P, '#FFFFFF');
    ring(B.x + B.w / 2, B.y + B.h / 2, ms, 30, 120, 320, '#FFFFFF', cols[0]); star(B.x + B.w / 2, B.y + B.h / 2, ms - 20, 36, '#FFFFFF', 220);
    parts(B.x + B.w / 2, B.y + 20, ms, { n: 22, seed: 4, spd: [160, 360], ang: [-3.1, 0], grav: 700, life: 1000, cols: cols, streak: 1 });
    if (ms > 500) { var dy = ms < 620 ? sn((620 - ms) / 3) : 0; box(T.x + 8, T.y + 8 - dy, T.w - 16, 40, PLATE, false, '#0F1735'); spr(MEGA, { w: '#FFE14A' }, T.x + 18, T.y + 16 - dy, P); txt(line || 'YOU GOT AUTO! ALL SAW IT', T.x + T.w / 2 + 14, T.y + 27 - dy, 22, '#FFFFFF', OUT); }
  }
  function sb(B, pal, bs, a, b2, ca, cb, ol) { pbtn(B, pal, bs, function (cx, cy) { smallText(cx, cy, a, b2, ca, cb, ol); }); }
  function dy(bs) { return bs === 'hover' ? -P : bs === 'press' ? P : 0; }
  SM[0] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, ['#FFFFFF', '#7CF29A']); sb(B, GREEN, bs, 'AUTO', 'R$ ' + K.price, '#FFFFFF', '#D8FFE2', '#06381A'); };
  SM[1] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, ['#FFC440', '#FFF2B0'], 'YOU GOT AUTO: GOLDEN!'); var o = dy(bs);
    foilFace(B.x, B.y + o, B.w, B.h - (bs === 'press' ? P : 0), bs === 'hover' ? t * 2 : t * MO(), bs === 'hover' ? 1600 : 6000, bs === 'hover'); txt('AUTO', B.x + B.w / 2, B.y + o + 22, 30, FOIL[5], FOIL[0]); txt('R$ ' + K.price, B.x + B.w / 2, B.y + o + 48, 24, '#B3202E', FOIL[5]); };
  SM[2] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, RB, 'YOU GOT AUTO IN RAINBOW!'); var o = dy(bs);
    rect(B.x - P, B.y + o - P, B.w + 2 * P, B.h + 2 * P, OUT); prismFace(B.x, B.y + o, B.w, B.h - (bs === 'press' ? P : 0), t * MO() * (bs === 'hover' ? 3 : 1), false); sparkleStars(B.x, B.y + o, B.w, B.h, t * MO(), 2, 5);
    txt('AUTO', B.x + B.w / 2, B.y + o + 22, 30, '#FFFFFF', OUT); txt('R$ ' + K.price, B.x + B.w / 2, B.y + o + 48, 24, '#F0EEFF', OUT); };
  SM[3] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, ['#FFC440', '#9AD8FF']); var o = dy(bs);
    pbtn(B, GREEN, bs, function (cx, cy) { smallText(cx + 22, cy, 'AUTO', 'R$ ' + K.price, '#FFFFFF', '#D8FFE2', '#06381A'); }); rect(B.x + 8, B.y + 8 + o, 52, 48, OUT); scene(B.x + 12, B.y + 12 + o, 44, 40, t * MO(), { sky: 'night', hero: 'auto', noPier: true }); spr(MINI, { h: '#F26B1D', f: '#FFC9A0', E: INK, m: '#B3402A', r: '#D9433A', a: '#FFC9A0', p: '#2B3A6B', k: '#2A1A0C' }, B.x + 14, B.y + 12 + o, 2); };
  SM[4] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, ['#FFE14A', '#FF9A2A'], 'YOU ARE TRYING AUTO: 5 FREE'); var o = dy(bs);
    pbtn({ x: B.x, y: B.y, w: B.w - 28, h: B.h }, GOLD5(), bs, function (cx, cy) { smallText(cx, cy, 'TRY IT', 'R$ ' + K.price, '#3A1A02', '#3A1A02'); });
    var u = bs === 'press' ? 0.7 : bs === 'hover' ? 0.15 : ((t * MO()) % 3000 < 240 ? (Math.floor(t / 60) % 2) * 0.1 : 0), lx = B.x + B.w - 12; rect(lx - 2 * P, B.y + 8, 4 * P, B.h - 12, OUT); var ky = sn(lerp(B.y - 6, B.y + B.h - 14, u)); rect(lx - P / 2, Math.min(ky, B.y + B.h - 12), P, Math.abs(B.y + B.h - 12 - ky), '#C8D0D8'); disc(lx, ky, 12, OUT); disc(lx, ky, 8, '#D9233A'); };
  SM[5] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, ['#FFE9A0', '#FFC440'], 'YOU WOKE THE SEA: AUTO ON');
    if (bs !== 'idle') { var px = B.x - 30, py = T.y + 12; box(px, py, B.w + 34, 150, PLATE, false, OUT); scene(px + 8, py + 8, B.w + 18, 128, t, { sky: 'dawn', hero: 'auto' }); }
    sb(B, GREEN, bs, 'AUTO', 'R$ ' + K.price, '#FFFFFF', '#D8FFE2', '#06381A'); };
  SM[6] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, ['#FFE14A', '#D9233A'], 'YOU GAVE AUTO TO ALL ' + K.players + '!');
    pbtn(B, GREEN, bs, function (cx, cy) { rect(cx - 62, cy - 26, 28, 22, '#A8743A'); rect(cx - 50, cy - 26, P, 22, '#D9233A'); spr(['r.r', '.r.'], { r: '#D9233A' }, cx - 54, cy - 32, P); spr(CROWN, CROWNC, cx - 58, cy - 44 + (bs === 'hover' ? -P : 0), 2); txt('FOR ALL', cx + 14, cy - 12, 28, '#FFFFFF', '#06381A'); txt('GIFT R$ ' + K.price, cx, cy + 14, 22, '#D8FFE2', '#06381A'); }); };
  SM[7] = function (T, B, t, st) { var bs = bstate(st.m); if (st.m === 'cer') return smallCer(T, B, st.ms, t, [MYTH, MYTH_L, '#FFD24A'], 'YOU OPENED A MYTHICAL: AUTO!'); var o = dy(bs), hot = bs !== 'idle', pulse = Math.floor(t * MO() / 500) % 2;
    box(B.x, B.y + o, B.w, B.h - (bs === 'press' ? P : 0), ['#05070F', '#7A808A', '#1A1020', '#14161C'], bs === 'press'); rect(B.x - P, B.y + o - P, B.w + 2 * P, P, MYTH);
    for (var k = 0; k < 5; k++) { var len = hot ? 6 : 3 + pulse; for (var q = 0; q < len; q++) rect(sn(B.x + 10 + k * 28 + q * (k % 2 ? 4 : -4)), sn(B.y + o + 8 + q * 8), P, P, hot ? MYTH_L : MYTH); }
    txt('AUTO', B.x + B.w / 2, B.y + o + 22, 30, '#FFE9D0', OUT); txt('R$ ' + K.price, B.x + B.w / 2, B.y + o + 48, 22, MYTH_L, OUT);
    for (k = 0; k < 4; k++) { var qq = ((t * MO() / 1800 + k / 4) % 1); rect(sn(B.x + 16 + k * 32), sn(B.y - 4 - qq * 30), P, P, MYTH); } };

  // ================= the page =================
  function topBar() {
    rect(0, 0, W, 48, INK); rect(0, 46, W, 2, '#2B3A6B');
    TABS.forEach(function (tb, i2) { var on = VIEW === 'big' && TAKE === i2; box(tb.x, tb.y, tb.w, tb.h, on ? ['#3A1A02', '#FFF6C8', '#FFC440', '#E0861A'] : PLATE, false, on ? '#FFC440' : '#18224A'); txt((i2 + 1) + ' ' + NAMES[i2], tb.x + tb.w / 2, tb.y + 17, fitSz((i2 + 1) + ' ' + NAMES[i2], 24, tb.w - 10), on ? '#3A1A02' : '#FFE9B8'); });
    var so = VIEW === 'small'; box(SMALLTAB.x, SMALLTAB.y, SMALLTAB.w, SMALLTAB.h, so ? ['#3A1A02', '#FFF6C8', '#FFC440', '#E0861A'] : PLATE, false, so ? '#FFC440' : '#18224A'); txt('SMALL', SMALLTAB.x + SMALLTAB.w / 2, SMALLTAB.y + 17, 24, so ? '#3A1A02' : '#FFE9B8');
    box(SW.x, SW.y, SW.w, SW.h, PLATE, false, '#0F1735'); var hw = SW.w / 2;
    box(SW.x + (LOUD ? hw : 0) + P, SW.y + P, hw - 2 * P, SW.h - 2 * P, LOUD ? ['#5A0A14', '#FF8A9A', '#D9233A', '#8A1420'] : ['#06381A', '#D8FFE2', '#2FCB66', '#148A40'], false);
    txt('CALM', SW.x + hw / 2, SW.y + 17, 24, '#FFFFFF', LOUD ? null : '#06381A'); txt('LOUD', SW.x + hw * 1.5, SW.y + 17, 24, '#FFFFFF', LOUD ? '#5A0A14' : null);
  }
  function ticker(t) {
    if (VIEW !== 'big') return;
    var live = null; for (var i2 = 0; i2 < 8; i2++) { if (S['c' + i2].mode === 'cer' || S['c' + i2].mode === 'trial') live = i2; if (S['s' + i2].mode === 'cer') live = i2; }
    if (live === null) return;
    var y = 52; rect(40, y, W - 80, 34, OUT); for (var k = 0; k < (W - 80) / 8; k++) rect(40 + k * 8, y, 8, P, RB[Math.floor(k / 2 + t / 60) % 7]); rect(44, y + P, W - 88, 30 - P, INK);
    txt(K.name + ' ' + LINE[live], CX, y + 18, 26, '#FFFFFF', null);
  }
  var lastStage = null;
  function render(t) {
    g.imageSmoothingEnabled = false; rect(0, 0, W, H, '#05070F');
    if (VIEW === 'big') {
      var st = stOf('c' + TAKE, t), wake = TAKE === 5 && st.m !== 'idle';
      lastStage = stage(t, wake, TAKE === 5 && st.m === 'cer');
      if (TAKE === 5 && st.m === 'cer') wakeFx(t, st.ms);
      TK[TAKE](t, st, lastStage);
      if (TAKE === 5 && st.m === 'cer' && st.ms < 50) rect(0, 48, W, H - 48, 'rgba(255,255,255,.85)');
      txt(NAMES[TAKE], CX, 600, 30, '#C9B890', OUT);
    } else {
      for (var i2 = 0; i2 < 8; i2++) { var T = TILE[i2]; if (bimg && bimg.naturalWidth) g.drawImage(bimg, CROP.x, CROP.y, T.w, T.h, T.x, T.y, T.w, T.h); else rect(T.x, T.y, T.w, T.h, '#1A4A6A');
        clip(T.x, T.y, T.w, T.h); SM[i2](T, SBTN[i2], t, stOf('s' + i2, t)); g.restore(); box(T.x + 6, T.y + 6, 34, 34, PLATE, false, '#0F1735'); txt(String(i2 + 1), T.x + 23, T.y + 21, 26, '#FFE14A'); }
    }
    topBar(); ticker(t);
  }

  // ---------- life
  function now() { return frozen != null ? frozen : performance.now(); }
  function setMode(id, m) { var s = S[id]; if (s.mode === m) return; s.mode = m; s.t0 = now(); }
  function inR(x, y, r) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
  function hitItem(x, y) {
    if (VIEW === 'big') { var r = TAKE === 6 ? { x: CX - 200, y: 150, w: 400, h: 390 } : CARD; return inR(x, y, r) ? 'c' + TAKE : null; }
    for (var i2 = 0; i2 < 8; i2++) { var b = SBTN[i2]; if (inR(x, y, { x: b.x - 6, y: b.y - 6, w: b.w + 6, h: b.h + 10 })) return 's' + i2; } return null;
  }
  function busy(id) { var m = S[id].mode; return m === 'cer' || m === 'trial'; }
  function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; }
  function tick() {
    var t = now(), id;
    if (frozen == null) for (id in S) { var s = S[id];
      if (s.mode === 'cer' && t - s.t0 > K.cerMs) { s.tried = false; setMode(id, hoverId === id ? 'hover' : 'idle'); }
      if (s.mode === 'trial' && t - s.t0 > K.trialMs) { s.tried = true; s.triedAt = t; setMode(id, hoverId === id ? 'hover' : 'idle'); } }
    render(t); requestAnimationFrame(tick);
  }
  var BL = window.BL = {
    K: K,
    start: function (canvas, img) {
      cv = canvas; g = cv.getContext('2d'); bimg = img; BL.reset();
      cv.addEventListener('pointermove', function (e) { var p = pos(e), id = hitItem(p[0], p[1]); if (id === hoverId) return; if (hoverId && !busy(hoverId)) setMode(hoverId, 'idle'); hoverId = id; if (id && !busy(id) && downId !== id) setMode(id, 'hover'); });
      cv.addEventListener('pointerleave', function () { if (hoverId && !busy(hoverId)) setMode(hoverId, 'idle'); hoverId = null; downId = null; });
      cv.addEventListener('pointerdown', function (e) {
        var p = pos(e), i2;
        if (p[1] < 48) { for (i2 = 0; i2 < 8; i2++) if (inR(p[0], p[1], TABS[i2])) BL.view('big', i2); if (inR(p[0], p[1], SMALLTAB)) BL.view('small'); if (inR(p[0], p[1], SW)) LOUD = p[0] > SW.x + SW.w / 2; return; }
        var id = hitItem(p[0], p[1]); if (!id || busy(id)) return; downId = id; setMode(id, 'press');
      });
      cv.addEventListener('pointerup', function (e) { var p = pos(e), id = hitItem(p[0], p[1]); if (downId && id === downId) { var s = S[id]; setMode(id, id === 'c4' && !s.tried ? 'trial' : 'cer'); } else if (downId && !busy(downId)) setMode(downId, 'idle'); downId = null; });
      requestAnimationFrame(tick); window.BL_READY = true;
    },
    freeze: function (t) { frozen = t; },
    set: function (id, mode, ms, extra) { var s = S[id]; s.mode = mode; s.t0 = now() - (ms || 0); if (extra) for (var k in extra) s[k] = extra[k]; },
    reset: function () { for (var i2 = 0; i2 < 8; i2++) { S['c' + i2] = { mode: 'idle', t0: 0 }; S['s' + i2] = { mode: 'idle', t0: 0 }; } },
    view: function (v, tk) { VIEW = v; if (tk != null) TAKE = tk; BL.reset(); },
    loud: function (b) { LOUD = !!b; },
    rect: function (id) { var i2 = +id.slice(1); return id[0] === 'c' ? { x: 400, y: 84, w: 480, h: 510 } : TILE[i2]; },
    draw: function () { render(now()); }
  };
})();
