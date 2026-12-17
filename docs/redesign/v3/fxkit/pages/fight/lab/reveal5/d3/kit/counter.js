/* REVEALKIT COUNTER (d3): the Snipe-style LUCK xN counter as a CHARACTER (his 171, 182: "shaking and popping upwards whenever something happens").
   Every frame is a pure function of (plan, t). Beats (m: 'counter'):
     enter  { v }                drops in from above the screen and bounces (400 ms)
     pop    { v, cause, from:[x,y], big }   THE POP (~650 ms + leap size by magnitude): the cause label arcs up from the chest and hits it;
                                 it squashes to 85%, LEAPS 24-64 px stretched to 115%, shakes in the air while the digits roll like reels
                                 (left to right, each landing with a bounce), sprays clover sparks, drops back and lands.
     nod    {}                   a tiny nod (REGULAR's "x1": no leap)
     mode   { to: 'big'|'small'|'hero' }  moves between top centre (big), top-left at half size (small) and the end layout; 400 ms ease
     cheer  {}                   a cheer-hop on a tier hit (the number does not change)
     mood   { m: 'calm'|'gold'|'fire'|'scared' }   LEGENDARY glows gold; MYTHICAL catches FIRE and its clovers wilt
     strain {}                   it strains, the digits roll BACKWARDS and blur, cracks run across it (d ms)
     shatter{}                   it SHATTERS into shards that fall (it causes the black)
     gone   {}                   hidden
     back   { v }                returns TRANSFORMED after CALAMITY: teal, cracked, enormous, spilling digits into the sea
     drain  {}                   drains back to x1 with a little sigh (the end)
   RK.COUNTER.draw(ctx, plan, t)
   RK.COUNTER.value(plan, t)     the value shown (for the stream thickness)
   RK.COUNTER.anchor(plan, t)    where the counter is (screen px), for the luck stream's source
   RK.COUNTER.stream(ctx, from, to, age, d, thick, seed)   the LUCK STREAM: clover sparks flowing on a curve from the counter into the lock */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round, W = RK.WORDS;
  var G = { hi: '#E2FFB0', a: '#B4F57A', b: '#72E05E', c: '#3FB24E', line: '#0B2414', line2: '#2E8C46' };
  var ST = {
    luck: W.style([[0, G.hi], [0.2, G.a], [0.5, G.b], [0.82, G.c]], G.line, 4, G.line2),
    gold: W.style([[0, '#FFFBE0'], [0.25, '#FFE680'], [0.55, '#FFD23C'], [0.82, '#E09A10']], '#3A1C02', 4, '#FFF0A0'),
    fire: W.style([[0, '#FFF6C8'], [0.25, '#B4F57A'], [0.55, '#72E05E'], [0.82, '#3FB24E']], '#2A0A04', 4, '#FF8A3A'),
    teal: W.style([[0, '#E8FFF9'], [0.3, '#8AF2E8'], [0.6, '#19D3C5'], [0.85, '#0E8A8A']], '#0B1026', 5, '#E8FFF9'),
    label: W.style([[0, G.hi], [0.3, G.a], [0.65, G.b]], G.line, 3, G.line2),
    cause: W.style([[0, '#FFFFFF'], [0.4, '#F4ECD8']], '#140C1C', 3),
    rest: W.style([[0, '#A8C8A0'], [0.2, '#88B07C'], [0.5, '#6A9862'], [0.82, '#4E7A4E']], '#0B2414', 4, '#2A5A36'),
    hot: W.style([[0, '#FFFFFF'], [0.3, '#F2FFE0'], [0.6, '#E2FFB0'], [0.85, '#B4F57A']], '#0B2414', 4, '#FFFFFF')
  };
  /* a pixel clover (9x9), made once */
  var CLOVER = (function () {
    var c = document.createElement('canvas'); c.width = 11; c.height = 11; var g = c.getContext('2d');
    var map = ['..OOO.OOO..', '.OaaaOaaaO.', '.OabbObbaO.', '.OabbbbbaO.', 'OOObbbbbOOO', 'OabbbObbbaO', 'OabbbbbbbaO', '.OObbbbbOO.', '..OOOcOOO..', '.....Oc....', '.....OO....'];
    var col = { O: '#0B2414', a: '#B4F57A', b: '#5CC85A', c: '#3FB24E' };
    map.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (col[row[x]]) { g.fillStyle = col[row[x]]; g.fillRect(x, y, 1, 1); } });
    return c;
  })();
  function fmt(v) { return 'x' + U.fmt(v); }
  function level(v) { return v >= 10000 ? 4 : v >= 1000 ? 3 : v >= 100 ? 2 : v >= 10 ? 1 : 0; }
  var BIGF = [96, 112, 128, 148, 168];

  function value(plan, t) {
    var v = 1; plan.all('counter').forEach(function (b) { if ((b.a === 'pop' || b.a === 'enter' || b.a === 'back') && b.t + (b.a === 'pop' ? 600 : 0) <= t) v = b.p.v; if (b.a === 'drain' && b.t + b.d <= t) v = 1; });
    return v;
  }
  function modeAt(plan, t) {
    var from = 'big', to = 'big', u = 1;
    plan.all('counter', 'mode').forEach(function (b) { if (b.t <= t) { from = to; to = b.p.to; u = U.eio((t - b.t) / 400); } });
    return { from: from, to: to, u: u };
  }
  var POS = { big: [640, 128, 1], small: [214, 74, 0.62], hero: [640, 70, 0.34] };
  function anchor(plan, t) {
    var m = modeAt(plan, t), a = POS[m.from], b = POS[m.to];
    return [U.lerp(a[0], b[0], m.u), U.lerp(a[1], b[1], m.u), U.lerp(a[2], b[2], m.u)];
  }
  function visible(plan, t) {
    var e = plan.last(t, 'counter', 'enter'); if (!e) return false;
    var g = plan.last(t, 'counter', 'gone'), bk = plan.last(t, 'counter', 'back'), sh = plan.last(t, 'counter', 'shatter');
    if (g && (!bk || bk.b.t < g.b.t)) return false;
    if (sh && sh.age > sh.b.d && (!bk || bk.b.t < sh.b.t)) return false;
    return true;
  }

  function draw(ctx, plan, t) {
    var en = plan.last(t, 'counter', 'enter'); if (!en) return;
    var sh = plan.last(t, 'counter', 'shatter'), bk = plan.last(t, 'counter', 'back');
    if (sh && (!bk || bk.b.t < sh.b.t)) { if (sh.age < sh.b.d) shards(ctx, plan, t, sh); if (sh.age >= 0) return; }
    if (!visible(plan, t)) return;
    var an = anchor(plan, t), x = an[0], y = an[1], sc = an[2];
    var v = value(plan, t), lv = level(v), F = BIGF[lv];
    var transformed = bk && bk.age >= 0;
    if (transformed) { F = 176; v = bk.b.p.v; }
    var dy = 0, sx = 1, sy = 1, jx = 0, jy = 0, shown = fmt(v), sparks = null, labelHop = 0;
    /* enter: drop in from above, bounce */
    if (en.age < 400) { dy = -R((1 - U.bounce(en.age / 400)) * 260); }
    /* the newest pop */
    var pop = plan.last(t, 'counter', 'pop');
    if (pop && pop.age < 900) {
      var p = pop.b.p, A = pop.age - 250, mag = U.clamp(Math.log(Math.max(2, p.v / Math.max(1, prevV(plan, pop.b)))) / Math.log(10), 0.3, 4), leap = R(U.lerp(24, 64, U.clamp((mag - 0.3) / 3, 0, 1)));
      if (p.big) leap = 64;
      if (A >= 0 && A < 66) { sy = 0.85; sx = 1.08; }
      else if (A >= 66 && A < 186) { var ul = (A - 66) / 120; dy -= R(U.eo(ul) * leap); sy = 1.15; sx = 0.94; }
      else if (A >= 186 && A < 386 + mag * 40) { dy -= leap; var sk = 3 + mag; jx = R((U.hash(Math.floor(A / 33), 3) - 0.5) * 2 * sk); jy = R((U.hash(Math.floor(A / 33), 4) - 0.5) * 2 * sk); }
      else if (A >= 386 + mag * 40 && A < 600 + mag * 40) { var ud = (A - 386 - mag * 40) / 214; dy -= R(leap * (1 - U.bounce(ud))); }
      /* digits roll like reels during the leap: each digit lands left to right */
      if (A >= 66 && A < 420 + mag * 40) shown = reel(prevV(plan, pop.b), p.v, (A - 66) / (354 + mag * 40), A);
      else if (A < 66) shown = fmt(prevV(plan, pop.b));
      if (A >= 66) sparks = { age: A - 66, n: R(10 + mag * 8), seed: pop.b.t };
      /* the cause flies up from the chest and hits the counter */
      if (pop.age < 330 && p.cause) {
        var u = U.eio(pop.age / 250), fx = p.from ? p.from[0] : 640, fy = p.from ? p.from[1] : 520;
        var cx = U.lerp(fx, x, u), cy = U.lerp(fy, y + 60 * sc, u) - Math.sin(u * Math.PI) * 120;
        if (pop.age < 260) W.text(ctx, p.cause, 40, ST.cause, cx, cy, 'c');
        else { /* the hit: a ring burst where it struck */ RK.P.ring(ctx, x, y + 40 * sc, (pop.age - 250) * 1.6, 6, 0.5, U.rgba('#E2FFB0', 1 - (pop.age - 250) / 80), 2); }
      }
      labelHop = A >= 66 && A < 386 ? 1 : 0;
    } else if (pop && pop.age >= 900) shown = fmt(v);
    var nod = plan.last(t, 'counter', 'nod'); if (nod && nod.age < 360) dy += R(Math.sin(nod.age / 360 * Math.PI) * 10);
    var ch = plan.last(t, 'counter', 'cheer'); if (ch && ch.age < 420) { dy -= R(Math.sin(ch.age / 420 * Math.PI) * 26 * sc + 0); }
    /* moods */
    var mood = plan.last(t, 'counter', 'mood'), m = mood ? mood.b.p.m : 'calm', style = ST.luck;
    /* at REST while docked (no change for 1.2 s): a calmer, darker green, so the chest stays the hottest thing on screen; loud only when luck changes */
    var lastPop = plan.last(t, 'counter', 'pop'), md = modeAt(plan, t); if (md.to === 'small' && md.u >= 1 && (!lastPop || lastPop.age > 1200) && m === 'calm') style = ST.rest;
    if (m === 'gold') style = ST.gold; if (m === 'fire') style = ST.fire; if (transformed) style = ST.teal;
    if (m === 'fire' || m === 'scared') { var k = m === 'fire' ? 3 : 2; jx += R((U.hash(Math.floor(t / 50), 8) - 0.5) * 2 * k); jy += R((U.hash(Math.floor(t / 50), 9) - 0.5) * 2 * k); }
    /* heartbeat at x1,000+ */
    if (lv >= 3 && !pop || (lv >= 3 && pop && pop.age > 900)) { var hb = (t % 900) / 900; if (hb < 0.12) { sx *= 1.04; sy *= 1.04; } }
    /* strain: digits roll backwards and blur, cracks */
    var stn = plan.last(t, 'counter', 'strain'), straining = stn && stn.age < stn.b.d && (!sh || sh.b.t > stn.b.t || sh.age < 0);
    if (straining) { var us = stn.age / stn.b.d; jx += R((U.hash(Math.floor(t / 33), 11) - 0.5) * 2 * (2 + us * 10)); jy += R((U.hash(Math.floor(t / 33), 12) - 0.5) * 2 * (2 + us * 6)); sx *= 1 + us * 0.12; sy *= 1 + us * 0.12; /* the REAL number only: it shudders and heats white, it never changes */ style = ST.hot; }
    var X = R(x + jx), Y = R(y + dy * (sc < 0.6 ? 0.6 : 1) + jy), FS = F * sc;
    ctx.save();
    /* flames behind (MYTHICAL): green fire licking up from the digits */
    if (m === 'fire' && !transformed) flames(ctx, X, Y, FS, t, sc);
    var box = numText(ctx, shown, F, style, X, Y + R(FS * 0.42), sx * sc, sy * sc, pop && pop.age < 900 ? pop.age - 316 : -1);
    /* the label row: LUCK between two clovers (hops with the leap) */
    var LF = 44 * Math.max(0.5, sc), ly = box.y0 - R(LF * 0.55) - labelHop * 6;
    var lb = W.text(ctx, 'LUCK', 44, transformed ? ST.teal : ST.label, X, ly, 'c', Math.max(0.5, sc), Math.max(0.5, sc));
    var cs = Math.max(2, R(4 * sc)), sway = lv >= 1 ? R(Math.sin(t / 260) * 2) : 0, spin = lv >= 3 ? Math.floor(t / 120) % 4 : 0;
    clover(ctx, lb.x0 - 12 * cs - 6, ly - 5 * cs + sway, cs, spin, m === 'fire' || m === 'scared');
    clover(ctx, lb.x1 + 6 + cs, ly - 5 * cs - sway, cs, spin, m === 'fire' || m === 'scared');
    /* gold rim + drips at x100+ */
    if (lv >= 2 && !transformed) for (var i = 0; i < 4; i++) { var ph = (t + i * 410) % 1640, dxp = U.lerp(box.x0 + 20, box.x1 - 20, U.hash(i, 5)); if (ph < 700) { ctx.fillStyle = ph < 350 ? '#FFE680' : '#E09A10'; ctx.fillRect(R(dxp / 4) * 4, R((box.y1 + 6 + ph * 0.08) / 4) * 4, 4, 4); } }
    if (straining) cracks(ctx, box, stn.age / stn.b.d, '#E8FFF9');
    if (transformed) { cracks(ctx, box, 1, '#0B1026'); spill(ctx, box, bk.age, v); }
    if (sparks) cloverSparks(ctx, X, box.y0 + (box.y1 - box.y0) / 2, sparks.age, sparks.n, sparks.seed, sc);
    var dr = plan.last(t, 'counter', 'drain'); if (dr && dr.age < dr.b.d) { /* the sigh: the number deflates */ }
    ctx.restore();
  }
  /* numbers are composed from per-character rasters (cached once per F/style), so rolling reels never re-rasterise a string */
  function numText(ctx, str, F, st, x, y, sx, sy, landAge) {
    var parts = [], w = 0; for (var i = 0; i < str.length; i++) { var r = W.measure(str[i], F, st); parts.push(r); w += r; }
    w *= sx; var cx = x - w / 2, box = null, n = str.length;
    for (var j = 0; j < n; j++) {
      var dyj = 0; if (landAge >= 0) { var la = landAge - 40 * j; if (la > 0 && la < 160) dyj = -R(Math.sin(la / 160 * Math.PI) * 10 * sy); }
      var b = W.text(ctx, str[j], F, st, cx, y + dyj, 'l', sx, sy); cx += parts[j] * sx;
      if (!box) box = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; else { box.x1 = b.x1; box.y0 = Math.min(box.y0, b.y0); box.y1 = Math.max(box.y1, b.y1); }
    }
    return box || { x0: x, x1: x, y0: y, y1: y };
  }
  function prevV(plan, b) { var v = 1; plan.all('counter').forEach(function (o) { if ((o.a === 'pop' || o.a === 'enter') && o.t < b.t) v = o.p.v; }); return v; }
  /* HONEST reels (lead, army round 1): the digits COUNT UP through real values between the old and the new luck, accelerating,
     and land; never a random number above the real luck */
  function reel(a, b, u, age) { var e = 1 - Math.pow(1 - U.clamp(u, 0, 1), 2.2); return 'x' + U.fmt(Math.floor(U.lerp(a, b, e))); }
  function reelBack(v, t) { var s = U.fmt(v), out = ''; for (var i = 0; i < s.length; i++) out += s[i] === ',' ? ',' : String((10 + parseInt(s[i], 10) - Math.floor(t / 45) % 10) % 10); return 'x' + out; }
  function clover(ctx, x, y, s, spin, wilt) {
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (spin % 2) { ctx.translate(R(x + 5.5 * s), R(y + 5.5 * s)); ctx.rotate(spin * Math.PI / 2); ctx.drawImage(CLOVER, R(-5.5 * s), R(-5.5 * s), 11 * s, 11 * s); }
    else if (wilt) ctx.drawImage(CLOVER, R(x), R(y + 2 * s), 11 * s, 9 * s);
    else ctx.drawImage(CLOVER, R(x), R(y), 11 * s, 11 * s);
    ctx.restore();
  }
  function cloverSparks(ctx, x, y, age, n, seed, sc) {
    if (age > 620) return; var rr = U.rng(seed + 3), s = age / 1000;
    for (var i = 0; i < n; i++) { var an = rr() * U.PI2, v = 260 + rr() * 420, px = x + Math.cos(an) * v * s * Math.max(0.5, sc), py = y + Math.sin(an) * v * s * 0.7 + 900 * s * s, z = age > 420 ? 4 : 8;
      ctx.fillStyle = i % 3 === 0 ? '#E2FFB0' : i % 3 === 1 ? '#72E05E' : '#FFFFFF'; ctx.fillRect(R(px / 4) * 4, R(py / 4) * 4, z, z); }
  }
  function flames(ctx, X, Y, F, t, sc) {
    var w = F * 3.6;
    for (var i = 0; i < 22; i++) {
      var ph = ((t + i * 97) % 520) / 520, fx = X - w / 2 + U.hash(i, 1) * w, base = Y + F * 0.7, h = (30 + U.hash(i, 2) * 50) * Math.max(0.5, sc) * (1 - ph);
      var fy = base - ph * 80 * Math.max(0.5, sc); var c = ph < 0.3 ? '#E2FFB0' : ph < 0.6 ? '#72E05E' : '#2E8C46';
      ctx.fillStyle = c; ctx.fillRect(R(fx / 4) * 4, R((fy - h * 0.2) / 4) * 4, 8, R(Math.max(4, h * 0.3) / 4) * 4);
    }
  }
  function cracks(ctx, box, u, col) {
    var n = R(2 + u * 4);
    for (var k = 0; k < n; k++) { var x = U.lerp(box.x0, box.x1, U.hash(k, 41)), y = box.y0, pts = [[x, y]]; for (var s = 0; s < 5; s++) { x += (U.hash(k, s + 50) - 0.5) * 30; y += (box.y1 - box.y0) / 5; pts.push([x, y]); }
      RK.P.path(ctx, pts, 6, '#07060E'); RK.P.path(ctx, pts, 2, col); }
  }
  function spill(ctx, box, age, v) {
    var digs = String(v).split('');   /* the REAL digits spill, never invented ones */
    for (var i = 0; i < 10; i++) { var a = (age + i * 160) % 1600, u = a / 1600, x = U.lerp(box.x0, box.x1, U.hash(i, 61)), y = box.y1 + u * 240;
      W.text(ctx, digs[i % digs.length], 28, ST.teal, x + Math.sin(u * 6 + i) * 12, y, 'c'); }
  }
  /* the shatter: the counter's digits break into shards that fly and fall */
  function shards(ctx, plan, t, sh) {
    var an = anchor(plan, sh.b.t), u = sh.age / sh.b.d, v = value(plan, sh.b.t), n = 26;
    for (var i = 0; i < n; i++) {
      var a0 = U.hash(i, 71) * U.PI2, sp = 200 + U.hash(i, 72) * 500, s = sh.age / 1000, x = an[0] + (U.hash(i, 73) - 0.5) * 360 * an[2] + Math.cos(a0) * sp * s, y = an[1] + 40 + Math.sin(a0) * sp * s * 0.6 + 1400 * s * s;
      var z = 4 * (2 + Math.floor(U.hash(i, 74) * 4)); ctx.fillStyle = i % 4 === 0 ? '#E2FFB0' : i % 4 === 1 ? '#72E05E' : i % 4 === 2 ? '#3FB24E' : '#0B2414';
      if (u < 0.85 || i % 2) ctx.fillRect(R(x / 4) * 4, R(y / 4) * 4, z, R(z * 0.6 / 4) * 4 + 4);
    }
  }
  /* THE LUCK STREAM: motes on curved paths converging into the lock (the visible cause of every step); thick = 0..1 by luck */
  function stream(ctx, from, to, age, d, thick, seed) {
    var n = R(6 + thick * 34), mx = (from[0] + to[0]) / 2 + 120, my = Math.min(from[1], to[1]) - 30;
    var on = U.clamp(age / 200, 0, 1);
    for (var i = 0; i < n; i++) {
      var period = 520 - thick * 160, ph = ((age + i * period / n) % period) / period, life = age - i * period / n;
      if (life < 0) continue;
      var u = ph, ox = (U.hash(i, seed) - 0.5) * (14 + thick * 30), oy = (U.hash(i, seed + 1) - 0.5) * (14 + thick * 30);
      var bx = (1 - u) * (1 - u) * from[0] + 2 * (1 - u) * u * (mx + ox * 3) + u * u * to[0], by = (1 - u) * (1 - u) * from[1] + 2 * (1 - u) * u * (my + oy * 3) + u * u * to[1];
      var z = thick > 0.6 && i % 3 === 0 ? 8 : 4; ctx.fillStyle = i % 4 === 0 ? '#FFFFFF' : i % 4 === 1 ? '#E2FFB0' : '#72E05E';
      if (on > U.hash(i, 3)) ctx.fillRect(R(bx / 4) * 4, R(by / 4) * 4, z, z);
    }
    /* the ribbon spine: a thin lit line for the fat streams */
    if (thick > 0.45) for (var k = 0; k <= 24; k++) { var q = k / 24, sx = (1 - q) * (1 - q) * from[0] + 2 * (1 - q) * q * mx + q * q * to[0], sy = (1 - q) * (1 - q) * from[1] + 2 * (1 - q) * q * my + q * q * to[1]; if ((k + Math.floor(age / 60)) % 3) { ctx.fillStyle = U.rgba('#72E05E', 0.55 * on); ctx.fillRect(R(sx / 4) * 4, R(sy / 4) * 4, 4, 4); } }
  }
  RK.COUNTER = { draw: draw, value: value, anchor: anchor, stream: stream, level: level, visible: visible, CLOVER: CLOVER };
})();
