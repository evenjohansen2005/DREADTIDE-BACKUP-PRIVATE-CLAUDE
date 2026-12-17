/* REVEALKIT / COUNTER: the LUCK xN counter as a CHARACTER (the Snipe-style V1 he loves, luck-size-v1.png, made alive).
   D1 THE BLUEPRINT, brief 140. Screen-space; a pure function of (timeline, t).
   Beats on module 'COUNTER':
     enter  {}                     drops in from above the screen, bounces once (400 ms)
     pop    { value, cause, from: [x,y] }   THE POP: the cause label arcs up from `from` (250 ms) and hits; squash 2 frames; LEAP 24-64 px
                                   (by the size of the multiplier); shake 3 px while the digits roll like slot reels, landing left to right;
                                   a ring of clover sparks; it drops back and lands with a bounce. ~650 ms (bigger = longer)
     dock   { ms }                 shrinks to the top-left (half size), keeps breathing     big { ms } back to the centre
     cheer  {}                     a small hop with no number change (it watches the climb)
     glow   { col }                its rim takes a light (gold at LEGENDARY); glow {col:null} ends it
     fire   {}                     green flames lick up from the digits, it trembles (MYTHICAL)
     strain {}                     the digits roll BACKWARDS, it shakes harder, cracks run across it      shatter {}  it breaks into pieces (the black follows)
     reborn { value }              it returns transformed after CALAMITY: teal/navy/foam, cracked, enormous, digits spilling down
     drain  {}                     rolls back to x1 with a sigh and lifts away (the end)
     hide {} / show {}
     stream { t1, to: [x,y], thick } the LUCK STREAM: clover sparks flow from the counter down into the lock, from this beat to t1
   Visual levels by magnitude (no odds anywhere): x1-9 calm; x10+ clovers sway + outline glow; x100+ bigger, gold rim, dripping sparks;
   x1,000+ takes the top, clovers spin, heartbeat; x10,000+ huge, digits shimmer, shakes on its own.
   RK.COUNTER.draw(g, tl, t, ctx) where ctx = { streamTo: [x, y] (screen) } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var C = RK.COUNTER = {};
  var G = { hi: '#E2FFB0', a: '#B4F57A', b: '#72E05E', c: '#3FB24E', line: '#0B2414' };
  var ST = {
    luck: U.ST.luck, luckS: U.ST.luckS,
    rest: { fill: [[0, '#B8D8A0'], [0.2, '#8FC27C'], [0.5, '#6AA862'], [0.82, '#4E8A4E']], o: 4, line: G.line, sh: 2, line2: '#2A7A3E' },
    gold: { fill: [[0, '#FFFBD0'], [0.2, '#FFE06A'], [0.5, '#F2B01E'], [0.82, '#C8860E']], o: 4, line: '#3A1C04', sh: 2, line2: '#FFD23C' },
    fire: { fill: [[0, '#F0FFD0'], [0.2, '#B4F57A'], [0.5, '#72E05E'], [0.82, '#2E9A3E']], o: 4, line: '#0B2414', sh: 2, line2: '#FF2E63' },
    sea: { fill: [[0, '#E8FFF9'], [0.25, '#8EF0E0'], [0.55, '#19D3C5'], [0.85, '#0C6C7C']], o: 5, line: '#0B1026', sh: 3, line2: '#E8FFF9' },
    cause: { fill: [[0, '#FFFFFF'], [0.5, '#FFF4DA']], o: 3, line: '#0B2414', sh: 2, line2: '#5CE06A' }
  };
  var CLOVER = ['....###.....', '...#####....', '...#####.##.', '.##.###.####', '####.#.#####', '#####.######', '#####.#####.', '.###.#.###..', '...#####....', '...######...', '....####.#..', '..........#.'];
  var CLC = {};
  function cloverC(col, hi, line) {
    var k = col + hi + line; if (CLC[k]) return CLC[k];
    var c = U.canvas(14, 14), x = c.g, on = function (i, j) { return j >= 0 && j < 12 && i >= 0 && i < 12 && CLOVER[j][i] === '#'; };
    for (var j = -1; j <= 12; j++) for (var i = -1; i <= 12; i++) { if (on(i, j)) continue; if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) { x.fillStyle = line; x.fillRect(i + 1, j + 1, 1, 1); } }
    for (j = 0; j < 12; j++) for (i = 0; i < 12; i++) if (on(i, j)) { var lit = !on(i - 1, j - 1) || !on(i, j - 1); x.fillStyle = lit ? hi : col; if (!on(i, j + 1) || !on(i + 1, j + 1)) x.fillStyle = lit ? hi : G.c; x.fillRect(i + 1, j + 1, 1, 1); }
    return (CLC[k] = c);
  }
  function clover(g, cx, cy, k, rot, col, hi) { var c = cloverC(col || G.b, hi || G.hi, G.line), w = 14 * k; g.save(); g.translate(R(cx), R(cy)); if (rot) g.rotate(R(rot / (Math.PI / 4)) * Math.PI / 4); g.drawImage(U.sil(c, '#07060E'), R(-w / 2) + 2, R(-w / 2) + 2, w, w); g.drawImage(c, R(-w / 2), R(-w / 2), w, w); g.restore(); }
  function lvl(v) { return v >= 10000 ? 4 : v >= 1000 ? 3 : v >= 100 ? 2 : v >= 10 ? 1 : 0; }
  var FBIG = [100, 116, 132, 150, 170];
  /* the counter's state at t, from its beats */
  C.state = function (tl, t) {
    var L = tl.all('COUNTER'), s = { on: false, val: 1, prev: 1, popT: -1e9, pop: null, enterT: -1e9, dock: 0, glow: null, fire: -1, strainT: -1, shatterT: -1, rebornT: -1, drainT: -1, cheerT: -1e9, lastChange: -1e9 };
    var dockFrom = 0, dockTo = 0, dockT = 0, dockMs = 1;
    for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t) break; var p = b.params;
      switch (b.action) {
        case 'enter': s.on = true; s.enterT = b.t; s.shatterT = -1; s.rebornT = -1; break;
        case 'pop': s.prev = s.val; s.val = p.value; s.popT = b.t; s.pop = p; s.lastChange = b.t; break;
        case 'dock': dockFrom = s.dock; dockTo = 1; dockT = b.t; dockMs = p.ms || 400; break;
        case 'big': dockFrom = s.dock; dockTo = 0; dockT = b.t; dockMs = p.ms || 400; break;
        case 'cheer': s.cheerT = b.t; break;
        case 'glow': s.glow = p.col; break;
        case 'fire': s.fire = b.t; break;
        case 'strain': s.strainT = b.t; break;
        case 'shatter': s.shatterT = b.t; break;
        case 'reborn': s.rebornT = b.t; s.val = p.value || s.val; s.on = true; s.fire = -1; s.glow = null; s.dock = 0; dockFrom = dockTo = 0; break;
        case 'drain': s.drainT = b.t; break;
        case 'hide': s.on = false; break;
        case 'show': s.on = true; break;
      }
      s.dock = U.lerp(dockFrom, dockTo, U.eio((Math.min(t, dockT + dockMs) - dockT) / dockMs));
    }
    s.dock = U.lerp(dockFrom, dockTo, U.eio((t - dockT) / dockMs));
    return s;
  };
  /* where the number's centre is (screen), for the stream and for causes flying in */
  C.anchor = function (s, t) { if (s.rebornT >= 0 && t >= s.rebornT) return [640, 652]; return [R(U.lerp(640, 196, s.dock)), R(U.lerp(196, 250, s.dock))]; };
  C.draw = function (g, tl, t, o) {
    o = o || {}; var s = C.state(tl, t); if (!s.on && !(s.shatterT >= 0 && t - s.shatterT < 900 && !(s.rebornT >= s.shatterT))) return;
    var lv = lvl(s.val), a = t - s.popT, P = s.pop || {}, big = lvl(s.val) - lvl(s.prev) >= 1 || s.val >= 10000;
    var popLen = 650 + lv * 40, leapH = U.clamp(24 + 10 * Math.log10(Math.max(1, s.val / Math.max(1, s.prev))) * 4, 24, 64);
    /* the cause flies first (0..250), the counter reacts at 250 */
    var A = a - 250, dy = 0, sqx = 1, sqy = 1, shx = 0, shy = 0;
    if (A >= 0 && A < popLen) {
      if (A < 66) { sqy = 0.85; sqx = 1.08; }
      else if (A < 186) { var u = (A - 66) / 120; dy = -leapH * U.eo(u); sqy = U.lerp(1.15, 1.04, u); sqx = U.lerp(0.94, 1, u); }
      else if (A < popLen - 200) { dy = -leapH; shx = (U.hash(Math.floor(t / 33), 3) - 0.5) * 6; shy = (U.hash(Math.floor(t / 33), 4) - 0.5) * 6; }
      else { var u2 = (A - (popLen - 200)) / 200; dy = -leapH * (1 - U.eBack(u2, 2.4)); if (u2 > 0.55 && u2 < 0.75) sqy = 0.92; }
    }
    var ce = t - s.cheerT; if (ce >= 0 && ce < 360) dy -= 18 * Math.sin(Math.PI * ce / 360);
    var en = t - s.enterT, enterY = en < 400 ? U.lerp(-260, 0, U.eBack(en / 400, 1.6)) : 0;
    /* self-shake: x10,000+, fire, strain */
    var self = 0; if (lv >= 4 && (t % 2600) < 300) self = 2; if (s.fire >= 0 && t >= s.fire) self = Math.max(self, 3); if (s.strainT >= 0 && t >= s.strainT) self = 4 + Math.min(6, (t - s.strainT) / 120);
    if (self) { shx += (U.hash(Math.floor(t / 33), 11) - 0.5) * 2 * self; shy += (U.hash(Math.floor(t / 33), 12) - 0.5) * 2 * self; }
    var an = C.anchor(s, t), cx = an[0] + R(shx / 2) * 2, cy = an[1] + dy + enterY + R(shy / 2) * 2;
    var hb = lv >= 3 && (t % 900) < 120 ? 1.04 : 1;    // heartbeat
    var F = FBIG[lv] * U.lerp(1, 0.62, s.dock), Fq = R(F / 6) * 6;
    var awake = (t - s.lastChange) < 1800 || s.fire >= 0;
    var st = s.rebornT >= 0 && t >= s.rebornT ? ST.sea : s.glow === '#FFD23C' ? ST.gold : s.fire >= 0 && t >= s.fire ? ST.fire : awake ? ST.luck : ST.rest;
    /* the value shown: digits roll like reels during the pop; backwards in the strain; down to 1 in the drain */
    var val = s.val, str = 'x' + U.fmt(val), rolling = A >= 0 && A < popLen - 120 && s.val !== s.prev ? A : -1;
    if (A < 0 && a >= 0) str = 'x' + U.fmt(s.prev);
    if (s.drainT >= 0 && t >= s.drainT) { var du = U.clamp((t - s.drainT) / 700, 0, 1); str = 'x' + U.fmt(Math.max(1, R(val * Math.pow(1 - du, 3)))); }
    if (s.shatterT >= 0 && t >= s.shatterT && !(s.rebornT >= 0 && t >= s.rebornT)) { shards(g, t - s.shatterT, cx, cy, str, Fq, st); return; }
    var drainUp = s.drainT >= 0 && t > s.drainT + 700 ? U.ei((t - s.drainT - 700) / 500) * -300 : 0; cy += drainUp; if (drainUp < -290) return;
    g.save();
    /* the LUCK label and its clovers */
    var lF = R(U.lerp(48, 34, s.dock) / 2) * 2, ly = cy - Fq * 0.62 - lF * 0.3;
    var lab = U.text(g, 'LUCK', lF, s.rebornT >= 0 && t >= s.rebornT ? ST.sea : ST.luckS, cx, ly, 'c');
    var spin = lv >= 3 ? t / 300 : lv >= 1 ? Math.sin(t / 380) * 0.4 : 0, ck = U.lerp(3, 2, s.dock);
    clover(g, lab.x0 - 30 * ck / 2.4, ly, ck, spin); clover(g, lab.x1 + 30 * ck / 2.4, ly, ck, -spin);
    /* the number: per-digit reels */
    if (rolling >= 0) { var ru = U.clamp(rolling / (popLen - 260), 0, 1); str = 'x' + U.fmt(Math.min(s.val, R(s.prev + (s.val - s.prev) * U.eo(ru)))); }
    var chars = str.split(''), cw = [], k, xs = 0; for (k = 0; k < chars.length; k++) cw.push(U.textW(chars[k], Fq * hb, st) - 2);
    var tot = cw.reduce(function (p, q) { return p + q; }, 0), sc = sqx, W = tot * sc, x0 = cx - W / 2;
    for (k = 0; k < chars.length; k++) {
      var ch = chars[k], land = 40 + k * 45, dk = 0;
      if (rolling >= 0 && /\d/.test(ch) && rolling < popLen - 260) dk = -((Math.floor(rolling / 33) + k) % 2) * 4;
      else if (rolling >= 0 && rolling < land + 420) dk = -6 * Math.sin(Math.PI * U.clamp((rolling - (popLen - 260) - k * 30) / 100, 0, 1));
      U.text(g, ch, Fq * hb, st, x0 + (xs + cw[k] / 2) * sc, cy + dk, 'c', sqx, sqy);
      xs += cw[k];
    }
    /* level dressing: gold rim + dripping sparks (x100+), fire (MYTHICAL), cracks (strain), sea spill (reborn) */
    if (lv >= 2 && !(s.rebornT >= 0 && t >= s.rebornT)) for (var q = 0; q < 2 + lv; q++) { var ph2 = ((t / 900) + q * 0.37) % 1, xq = x0 + U.hash(q, Math.floor(t / 900 + q * 0.37)) * W; U.px(g, xq, cy + Fq * 0.4 + ph2 * 60, 4, U.rgba(lv >= 3 ? '#FFD23C' : G.hi, 1 - ph2)); }
    if (s.fire >= 0 && t >= s.fire && !(s.rebornT >= 0 && t >= s.rebornT)) flames(g, t - s.fire, x0, W, cy - Fq * 0.42, Fq);
    if (s.strainT >= 0 && t >= s.strainT) cracks(g, t - s.strainT, x0, W, cy, Fq);
    if (s.rebornT >= 0 && t >= s.rebornT) { cracks(g, 2000, x0, W, cy, Fq, '#0B1026'); spill(g, t - s.rebornT, x0, W, cy + Fq * 0.4); }
    g.restore();
    /* the cause label: arcs up from its source and hits the counter */
    if (a >= 0 && a < 250 + 260 && P.cause) {
      var from = P.from || [640, 520], uu = U.clamp(a / 250, 0, 1), ex = U.lerp(from[0], an[0], U.eio(uu)), ey = U.lerp(from[1], an[1] + Fq * 0.6, U.eio(uu)) - Math.sin(Math.PI * uu) * 120;
      if (a < 250) U.text(g, P.cause, 30, ST.cause, ex, ey, 'c');
      else { var hu = (a - 250) / 260; U.text(g, P.cause, 30, ST.cause, an[0], an[1] + Fq * 0.62 + 18, 'c', 1, 1, 1 - hu); }
    }
    /* the burst of clover sparks at the hit */
    if (A >= 0 && A < 620) { var n = 10 + lv * 4 + (big ? 8 : 0); for (var j = 0; j < n; j++) { var ang = j / n * U.PI2 + U.hash(j, s.popT) * 0.4, v = (0.35 + U.hash(j, 7) * 0.5) * (1 + lv * 0.18), d = v * A * (1 - 0.4 * A / 620), gy = 0.0007 * A * A, uA = A / 620;
      if (U.hash(j, 9) < 0.25) { if (uA < 0.75) clover(g, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d * 0.7 + gy, 1.5 + (big ? 1 : 0), 0); }
      else if (uA < 0.9) U.px(g, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d * 0.7 + gy, uA < 0.5 ? 6 : 4, j % 3 ? G.hi : '#FFFFFF'); } }
    /* the LUCK STREAM */
    var S = tl.all('COUNTER', 'stream');
    for (var si = 0; si < S.length; si++) { var sb = S[si]; if (t < sb.t || t > sb.params.t1 + 300) continue; stream(g, t - sb.t, sb.params.t1 - sb.t, an[0], an[1] + Fq * 0.35, (o.streamTo || sb.params.to || [640, 520]), sb.params.thick || 1, sb.params.col); }
  };
  function stream(g, a, dur, x0, y0, to, thick, col) {
    var lanes = U.clamp(R(thick), 1, 6), x1 = to[0], y1 = to[1], mx = (x0 + x1) / 2 + 120, my = Math.min(y0, y1) - 40;
    var fade = a > dur ? 1 - (a - dur) / 300 : 1, grow = U.clamp(a / 260, 0, 1);
    for (var l = 0; l < lanes; l++) for (var i = 0; i < 16; i++) {
      var u = ((a / 600) + i / 16 + l * 0.13) % 1; if (u > grow) continue;
      var off = (l - (lanes - 1) / 2) * 10 * Math.sin(Math.PI * u), x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1 + off, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
      var sz = (i % 4 === 0) ? 8 : 4; g.fillStyle = U.rgba(i % 3 === 0 ? '#FFFFFF' : (col || G.hi), fade * (0.5 + 0.5 * u)); g.fillRect(R(x - sz / 2), R(y - sz / 2), sz, sz);
      if (i % 5 === 0 && thick >= 3) clover(g, x, y, 1.5, 0);
    }
  }
  function flames(g, a, x0, W, y, F) {
    var cols = ['#E2FFB0', '#72E05E', '#2E9A3E', '#FF6A86'];
    for (var i = 0; i < 14; i++) { var fx = x0 + (i + 0.5) / 14 * W, ph = ((a / 380) + U.hash(i, 5)) % 1, h = F * (0.25 + 0.35 * U.hash(i, Math.floor(a / 120))) * (1 - ph * 0.6);
      for (var j = 0; j < 4; j++) { var yy = y - ph * F * 0.5 - j * h / 4, w = R((4 - j) * 3 / 2) * 2; g.fillStyle = U.rgba(cols[j], 0.85 * (1 - ph)); g.fillRect(R(fx - w / 2 + Math.sin(a / 90 + i) * 3), R(yy), w, R(h / 4)); } }
  }
  function cracks(g, a, x0, W, cy, F, col) {
    var n = U.clamp(Math.floor(a / 120), 1, 5); g.fillStyle = col || '#0B2414';
    for (var c = 0; c < n; c++) { var x = x0 + W * (0.12 + 0.19 * c), y = cy - F * 0.32; for (var s = 0; s < 8; s++) { var nx = x + (U.hash(c, s) - 0.5) * 22, ny = y + F * 0.09; U.pline(g, x, y, nx, ny, 4, col || '#0B2414'); x = nx; y = ny; } }
  }
  function spill(g, a, x0, W, y) {
    for (var i = 0; i < 12; i++) { var ph = ((a / 1400) + i / 12) % 1, x = x0 + U.hash(i, 3) * W; U.text(g, String(i % 10), 26, ST.sea, x + Math.sin(ph * 6 + i) * 10, y + ph * 260, 'c', 1, 1, 1 - ph); }
  }
  function shards(g, a, cx, cy, str, F, st) {
    if (a > 900) return; var r = U.raster(str, F, st), W = r.W, H = r.H, n = 12;
    for (var i = 0; i < n; i++) { var sx = (i % 4) / 4 * W, sy = Math.floor(i / 4) / 3 * H, sw = W / 4, sh = H / 3, ang = Math.atan2(sy + sh / 2 - H / 2, sx + sw / 2 - W / 2), v = 0.5 + U.hash(i, 2) * 0.6, d = v * a, gy = 0.0012 * a * a;
      g.save(); g.globalAlpha = U.clamp(1 - a / 900, 0, 1); g.drawImage(r.c, R(sx), R(sy), R(sw), R(sh), R(cx - W / 2 + sx + Math.cos(ang) * d), R(cy - H / 2 + sy + Math.sin(ang) * d + gy), R(sw), R(sh)); g.restore(); }
  }
  C.clover = clover;
})();
