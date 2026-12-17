/* M1 ENEMIES: the TICK COURT (clockwork). Enter: A CRATE drops and unfolds into him. Die: BURST (head on a spring, gears roll away). */
(function () {
  'use strict';
  var E = DJ, M = M1, W = E.W, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, R = E.R, eo = E.eo, ei = E.ei, lerp = E.lerp, clamp = E.clamp, pline = E.pline, disc = E.disc, ring = E.ring, rng = E.rng;
  var BRASS = '#B98A3A', BRASSL = '#E8C070', VERD = '#4F9A86';
  function H(id) { return E.foeH(id); }
  function sw(n, o) { var k = { dmg: n, kb: 2, stop: 50, shake: 1, sparks: 7, sparkCols: [COL.pale, COL.gold, '#9AA6B8'] }; for (var q in o || {}) k[q] = o[q]; return k; }
  function killo(n, o) { var k = { dmg: n, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 110, shake: 4, star: 12, sparks: 14, sparkCols: [COL.pale, COL.gold, '#9AA6B8'], kill: 1, dir: 'xy' }; for (var q in o || {}) k[q] = o[q]; return k; }
  /* the wind-up key on his back, turning (it turns faster when he attacks, stops when he dies) */
  function key(m, from, to, rate) { m.over.push({ back: 1, fn: function (X, g, s) { if (s.hide || g < from || g > to || s.clip) return; var an = g / (rate || 160), x = R(s.x + 6), y = R(s.y - 34), w = R(Math.abs(Math.cos(an)) * 5) + 1;
      X.fillStyle = COL.ink; X.fillRect(x, y - 1, 5, 3); X.fillStyle = BRASS; X.fillRect(x, y, 5, 1); X.fillStyle = COL.ink; X.fillRect(x + 4, y - w - 1, 4, 2 * w + 3); X.fillStyle = BRASS; X.fillRect(x + 5, y - w, 2, 2 * w + 1); X.fillStyle = BRASSL; X.fillRect(x + 5, y - w, 1, 1); } }); }

  /* 1. TIN SWABBER: the plain one */
  M.reg('tin', { name: 'TIN SWABBER', fam: 'tick', rarity: 'common', idea: 'BASELINE: a crate thuds onto the deck, its walls fall open, a small brass machine stands up out of it and its lamp eyes ding on; three cuts and it BURSTS: the head boings up on a spring, gears roll away across the boards.', weak: 'the spring head is a crop of the body sprite (the cut line shows on some poses)', port: 'easy: crate 3 frames + 2 walls rotated; head + spring sprite; gears = 3 sizes rotated' }, function () {
    var T = M.T0({ name: 'tin', fam: 'tick' }), m = M.Mob(T, H('m1_tin'));
    var r = M.enterCrate(T, m, 0); key(m, r, 9e9);
    var ct = T.combo(r + 200, ['a', 'b', 'c'], 280);
    M.hit(T, m, ct[0], sw(12)); M.hit(T, m, ct[1], sw(14)); M.hit(T, m, ct[2], killo(31));
    var end = M.dieBurst(T, m, ct[2], { head: [66, 92] });
    return M.fin(T, end + 300, [120, 260, 420, r - 100, r + 60, ct[0], ct[2], ct[2] + 120, ct[2] + 300, ct[2] + 600, ct[2] + 1000], ct[2] + 200);
  });

  /* 2. MUSIC-BOX DUELIST: spins on her pin; dying = winding down */
  M.reg('dancer', { name: 'MUSIC-BOX DUELIST', fam: 'tick', rarity: 'rare', idea: 'DYING IS WINDING DOWN: she pirouettes on a music box with two rapiers (notes rise); hit, the tune slows: her spin gets slower and slower, she wobbles to a stop... then the spring lets go and she BURSTS.', weak: 'the spin is a left/right flip of one pose (pixel-true, but flat)', port: 'easy: flip a sprite at a rate; box 2 frames (crank); note sprites' }, function () {
    var T = M.T0({ name: 'dancer', fam: 'tick' }), m = M.Mob(T, H('m1_dancer'), { x: FX + 10 });
    var r = M.enterCrate(T, m, 0), ct = T.combo(r + 520, ['a', 'c'], 300), kg = ct[1], stop = kg + 820;
    function rate(g) { if (g < kg) return 70; return lerp(70, 420, clamp((g - kg) / (stop - kg), 0, 1)); }
    var phase = []; (function () { var acc = 0; for (var g = r; g < stop + 10; g += 10) { acc += 10 / rate(g); phase.push(acc); } })();
    function ph(g) { if (g < r) return 0; var i = Math.min(phase.length - 1, Math.floor((g - r) / 10)); return phase[i]; }
    m.seg(r, stop, function (g) { var p = ph(g), fl = Math.floor(p) & 1, wob = g > kg ? R(Math.sin(g / 60) * 2 * clamp((g - kg) / 600, 0, 1)) : 0; return { y: GY - 6, x: m.x0 + wob, anim: 'idle', tick: 0, flip: !fl, keep: g > kg, shw: 9 }; });
    m.over.push({ back: 1, fn: function (X, g, s) { if (s.hide || g < r - 40) return; var x = R(m.x0 - 6), y = GY; M.box(X, x - 9, y - 7, 19, 7, '#7A2E4A'); X.fillStyle = BRASS; X.fillRect(x - 9, y - 7, 19, 1); X.fillRect(x - 9, y - 2, 19, 1); X.fillStyle = BRASSL; X.fillRect(x - 6, y - 5, 2, 2); X.fillRect(x + 4, y - 5, 2, 2);
      var ca = ph(Math.min(g, stop)) * 1.2; X.fillStyle = COL.ink; X.fillRect(x + 10, y - 5, 4, 2); X.fillRect(x + 12, y - 5 + R(Math.sin(ca) * 3) - 1, 3, 3); X.fillStyle = BRASS; X.fillRect(x + 13, y - 5 + R(Math.sin(ca) * 3), 1, 1); X.fillStyle = COL.ink; X.fillRect(x - 1, y - 7, 3, 2); } });
    T.c.overs.push({ fn: function (X, g) { if (g < r || g > stop) return; for (var i = 0; i < 3; i++) { var sp = g > kg ? 1400 : 900, q = ((g / sp) + i / 3) % 1, x = R(m.x0 - 18 + i * 10 + Math.sin(q * 6 + i) * 3), y = R(GY - 60 - q * 24); if (g > kg && q > 0.7) continue; X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, 5, 7); X.fillStyle = i & 1 ? COL.pale : COL.gold; X.fillRect(x, y + 3, 2, 2); X.fillRect(x + 1, y, 1, 4); X.fillRect(x + 2, y, 1, 1); } } });
    M.hit(T, m, ct[0], sw(14, { nopose: 1 })); M.hit(T, m, kg, { dmg: 33, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 2, stop: 90, shake: 2, star: 10, sparks: 10, kill: 1 });
    T.c.slow(kg + 200, 500, 0.6);
    T.c.fx.push({ type: 'ring', g0: stop, x: m.x0 - 6, y: GY - 36, r0: 3, r1: 22, th: 2, col: COL.gold, life: 200 });
    var end = M.dieBurst(T, m, stop, { head: [68, 92] });
    return M.fin(T, end + 300, [r, r + 300, ct[0], kg, kg + 250, kg + 500, kg + 760, stop, stop + 200, stop + 600], kg + 560);
  });

  /* 3. CUCKOO GUNNER: a clock you can read: the hands reach twelve, it strikes three, the bird comes out shooting */
  M.reg('cuckoo', { name: 'CUCKOO GUNNER', fam: 'tick', rarity: 'rare', idea: 'A COUNTDOWN ON THE ENEMY: a clock face on his chest; the hands race to twelve, he strikes ONE, TWO, THREE (rings), the little door in his head opens and a bird on a spring shoots; the hero cuts the bird off its spring, then him.', weak: 'the clock face is 13 px: the hands are readable only enlarged', port: 'easy: dial + 2 hand sprites rotated; door 2 frames; bird on spring = 2 sprites' }, function () {
    var T = M.T0({ name: 'cuckoo', fam: 'tick' }), m = M.Mob(T, H('m1_cuckoo'), { x: FX + 22 });
    var r = M.enterCrate(T, m, 0), race = r + 60, twelve = race + 380, ch = [twelve + 40, twelve + 220, twelve + 400], door = ch[2] + 160, shoot = door + 140, cut = shoot + 200;
    key(m, r, 9e9, 90);
    function hand(g) { if (g < race) return 2.2; if (g < twelve) return lerp(2.2, Math.PI * 4, eo((g - race) / (twelve - race))); return Math.PI * 4; }
    m.over.push({ fn: function (X, g, s) { if (s.hide || s.clip) return; var cx = R(s.x - 8), cy = R(s.y - 30); M.ball(X, cx, cy, 7, '#F0E6C8', null); X.fillStyle = BRASS; ring(X, cx, cy, 7, 1, 1, 1);
      X.fillStyle = COL.ink; [0, 1, 2, 3].forEach(function (i) { var a = i * Math.PI / 2; X.fillRect(R(cx + Math.sin(a) * 5), R(cy - Math.cos(a) * 5), 1, 1); });
      var ah = hand(g), am = ah * 12; X.fillStyle = COL.ink; pline(X, cx, cy, cx + Math.sin(ah) * 3, cy - Math.cos(ah) * 3, 1); X.fillStyle = COL.red; pline(X, cx, cy, cx + Math.sin(am) * 5, cy - Math.cos(am) * 5, 1);
      for (var i = 0; i < 3; i++) { var a = g - ch[i]; if (a >= 0 && a < 160) { X.fillStyle = a < 60 ? COL.white : COL.gold; ring(X, cx, cy, 9 + a / 12, 1, 1, a > 100 ? 0.5 : 1); } }
      var dox = R(s.x - 6), doy = R(s.y - 57), open = g >= door; M.box(X, dox - 4, doy, 8, 7, open ? COL.ink : '#6B4428'); if (!open) { X.fillStyle = BRASS; X.fillRect(dox + 1, doy + 3, 1, 1); } else { M.box(X, dox - 10, doy + 1, 5, 6, '#6B4428'); } } });
    T.c.hudFns.push(function (D, g) { for (var i = 0; i < 3; i++) { var a = g - ch[i]; if (a < 0 || a > 260) continue; var s = m.at(g), K = E.K, x = R((s.x - 8 + 14 + i * 9) * K), y = R((s.y - 34 - a / 30) * K); D.save(); D.font = "72px 'Jersey 25', monospace"; D.textAlign = 'center'; D.fillStyle = COL.ink; D.fillText(String(i + 1), x + 5, y + 5); D.fillStyle = i === 2 ? COL.red : COL.gold; D.fillText(String(i + 1), x, y); D.restore(); } });
    function bird(g) { if (g < door) return null; var s = m.at(g), bx = s.x - 6, by = s.y - 53; if (g >= cut) { var a = (g - cut) / 1000; return { x: bx - 12 + 80 * a, y: by - 18 - 160 * a + 0.5 * 900 * a * a, free: 1, base: { x: bx, y: by } }; } var q = eo(clamp((g - door) / 90, 0, 1)), wob = Math.sin((g - door) / 30) * 2 * Math.exp(-(g - door) / 200); return { x: bx - 12 * q + wob, y: by - 18 * q, base: { x: bx, y: by } }; }
    T.c.overs.push({ fn: function (X, g) { var b = bird(g); if (!b) return; if (b.y > GY + 10) return; if (!b.free) M.spring(X, b.base.x, b.base.y, b.x, b.y + 3, 3, '#D8E0EA'); else if (g < cut + 400) M.spring(X, b.base.x, b.base.y, b.base.x - 4, b.base.y - 6, 2, '#D8E0EA');
      var x = R(b.x), y = R(b.y); M.box(X, x - 4, y - 3, 8, 6, '#E8DCC0'); X.fillStyle = '#C8B48C'; X.fillRect(x - 1, y, 5, 2); X.fillStyle = COL.ink; X.fillRect(x - 2, y - 2, 1, 1); X.fillStyle = COL.orange; X.fillRect(x - 7, y - 1, 3, 2); X.fillStyle = '#5FD4FF'; X.fillRect(x + 4, y - 4, 2, 2); } });
    var pel = { x0: FX + 22 - 6 - 22, y0: GY - 74 }; T.c.overs.push({ fn: function (X, g) { var a = g - shoot; if (a < 0 || a > 180) return; var q = a / 180, x = lerp(pel.x0, HX + 10, q), y = lerp(pel.y0, GY - 40, q); X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 4, 4); X.fillStyle = COL.gold; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); X.fillStyle = COL.goldD; X.fillRect(R(x) + 2, R(y) - 1, 3, 1); } });
    T.c.fx.push({ type: 'ring', g0: shoot, x: pel.x0, y: pel.y0, r0: 1, r1: 6, th: 1, col: COL.fire, life: 100 });
    T.pose(shoot + 100, cut + 300, function (g) { return E.swing2(g, shoot + 100, { kind: 'a', ant: 40, str: 30, lunge: 16 }); });
    T.c.stop(cut, 100); T.c.fx.push({ type: 'star', g0: cut, x: FX + 2, y: GY - 72, L: 10, col: COL.pale, life: 140 });
    T.c.nums.push({ g0: cut, x: FX - 6, y: GY - 96, v: '25', s: 2, col: COL.pale, shade: COL.gold, life: 520 });
    var ct = T.combo(cut + 320, ['c'], 300, { lunge: 16 }); M.hit(T, m, ct[0], killo(46));
    var end = M.dieBurst(T, m, ct[0], { head: [66, 92] });
    return M.fin(T, end + 300, [r, race + 200, twelve, ch[1], ch[2], door + 60, shoot + 60, cut, ct[0], ct[0] + 250, ct[0] + 700], ch[2] + 40);
  });

  /* 4. WATCH CRAB: tiny, fast, low: a high cut goes over it */
  function watchDraw(X, x, y, g, o) { o = o || {}; x = R(x); y = R(y); var st = Math.floor(g / 45) & 1, i;
    if (!o.noLegs) for (i = 0; i < 3; i++) { var lx = x - 6 + i * 6, k = (i + st) & 1; X.fillStyle = COL.ink; pline(X, lx, y + 4, lx - 3 + k * 2, y + 10, 2); pline(X, lx + 2, y + 4, lx + 5 - k * 2, y + 10, 2); X.fillStyle = '#5C6676'; X.fillRect(lx - 3 + k * 2, y + 9, 1, 1); }
    M.ball(X, x, y, 7, BRASS, BRASSL); if (!o.noFace) { X.fillStyle = COL.ink; disc(X, x, y, 5, 1); X.fillStyle = '#F4ECD8'; disc(X, x, y, 4, 1); var ah = o.hands === undefined ? g / 900 : o.hands; X.fillStyle = COL.ink; pline(X, x, y, x + Math.sin(ah) * 2, y - Math.cos(ah) * 2, 1); X.fillStyle = COL.red; pline(X, x, y, x + Math.sin(ah * 12) * 4, y - Math.cos(ah * 12) * 4, 1); X.fillStyle = COL.white; X.fillRect(x - 3, y - 3, 1, 1); }
    M.box(X, x - 1, y - 10, 3, 2, BRASSL); X.fillStyle = COL.ink; X.fillRect(x - 6, y - 2, 2, 2); X.fillStyle = COL.red; X.fillRect(x - 6, y - 2, 1, 1); }
  M.reg('watch', { name: 'WATCH CRAB', fam: 'tick', rarity: 'common', idea: 'SIZE IS THE MECHANIC: a pocket watch on six legs, too small and too fast; the hero\'s high cut whiffs over it, he has to drop into a low chop; it breaks and its hands run backwards before it falls apart.', weak: 'small on purpose (18 px): at phone size it is a gold dot that scuttles', port: 'easy: watch body + 2 leg frames; face + 2 hands rotated' }, function () {
    var T = M.T0({ name: 'watch', fam: 'tick' }), m = M.Mob(T, null, { x: FX + 4, numDx: 6 });
    var r = M.enterCrate(T, m, 0, { w: 18, h: 14 });
    function scut(g) { if (g < r) return m.x0; return m.x0 + R(Math.sin((g - r) / 120) * 8); }
    m.own = function (X, g, s, t, mode) { if (s.hide) return; if (s.clip) { watchDraw(X, s.x - 6, GY - 10 + (s.y - GY), g); return; } watchDraw(X, s.x - 6, s.y - 10, g, s.o); };
    m.seg(r, 1e9, function (g) { return { x: scut(g), y: GY, shw: 8 }; });
    var a1 = r + 260, kg;
    T.pose(a1, a1 + 300, function (g) { return E.swing2(g, a1, { kind: 'a', ant: 50, str: 30, lunge: 8 }); });
    m.seg(a1 + 40, a1 + 220, function (g) { var q = (g - a1 - 40) / 180; return { x: m.x0 - 10 - R(Math.sin(q * Math.PI) * 18), y: GY + 1, shw: 8 }; });
    T.c.fx.push({ type: 'line', g0: a1 + 70, x0: HX + 10, y0: GY - 44, x1: HX + 44, y1: GY - 30, w: 1, life: 120, col: COL.pale });
    T.c.nums.push({ g0: a1 + 90, x: FX - 2, y: GY - 34, v: '0', s: 2, col: '#8E9CBC', shade: '#5A6680', life: 400 });
    var ct = T.combo(a1 + 380, ['b'], 300, { lunge: 14 }); kg = ct[0];
    M.hit(T, m, kg, killo(22, { sparks: 10 }));
    m.seg(kg, 1e9, { hide: 1 });
    var x0 = m.x0;
    T.c.decals.push({ front: 1, fn: function (X, g) { var a = g - kg; if (a < 0 || a > 1300) return; if (a > 1100 && (Math.floor(a / 50) & 1)) return; var s = a / 1000, fx = x0 - 6 + 40 * s, fy = Math.min(GY - 7, GY - 10 - 220 * s + 0.5 * 1000 * s * s);
      var hands = -a / 15; watchDraw(X, a < 400 ? x0 - 6 : fx, a < 400 ? GY - 10 : fy, g, { hands: hands, noLegs: a > 120, noFace: a > 400 });
      if (a > 400) { var s2 = (a - 400) / 1000, px = x0 - 6 - 30 * s2, py = Math.min(GY - 4, GY - 14 - 120 * s2 + 0.5 * 900 * s2 * s2); X.fillStyle = COL.ink; disc(X, px, py, 5, 1); X.fillStyle = '#F4ECD8'; disc(X, px, py, 4, 1); X.fillStyle = COL.red; pline(X, px, py, px + Math.sin(hands * 3) * 4, py - Math.cos(hands * 3) * 4, 1); }
      if (a > 100 && a < 900) { for (var i = 0; i < 6; i++) { var b = (a - 100) / 1000, lx = x0 - 6 + (i - 2.5) * 40 * b, ly = Math.min(GY - 1, GY - 6 - 140 * b + 0.5 * 900 * b * b); X.fillStyle = COL.ink; pline(X, lx, ly, lx + 3, ly + 3 - (i & 1) * 6, 1); } } } });
    T.c.fx.push({ type: 'ring', g0: kg, x: x0 - 6, y: GY - 10, r0: 2, r1: 14, th: 1, col: COL.white, life: 160 });
    M.coins(T, kg, x0 - 6, GY - 14, 3);
    return M.fin(T, kg + 1500, [r - 80, r + 100, a1 + 90, a1 + 160, kg, kg + 200, kg + 500, kg + 900], a1 + 230);
  });

  /* 5. BOILER GOLEM: health as a pressure gauge on its chest; the kill is the biggest burst */
  M.reg('boiler', { name: 'BOILER GOLEM', fam: 'tick', rarity: 'epic', idea: 'A METER IN THE WORLD: a pressure gauge on his chest; every hit vents steam from his joints and kicks the needle up; at the red it shakes, the rivets pop... BOOM: the chimney rockets off into the sky and the gears rain down.', weak: 'the steam is engine puffs (small, dithered edge); the gauge is 11 px', port: 'easy: gauge dial + needle rotated; chimney sprite; steam = puff sheet' }, function () {
    var T = M.T0({ name: 'boiler', fam: 'tick' }), m = M.Mob(T, H('m1_furnace'), { x: FX + 14 });
    var r = M.enterCrate(T, m, 0, { w: 34, h: 30 }), ct = T.combo(r + 220, ['a', 'b', 'a', 'c'], 260), red = ct[3] + 10, boom = red + 520;
    function needle(g) { var v = 0; ct.forEach(function (c, i) { if (g >= c) v = (i + 1) / 4; }); return v; }
    m.over.push({ fn: function (X, g, s) { if (s.hide || s.clip) return; var shake = g >= red ? ((Math.floor(g / 30) & 1) ? 1 : -1) : 0, cx = R(s.x - 10 + shake), cy = R(s.y - 46);
      M.ball(X, cx, cy, 6, '#F0E6C8'); X.fillStyle = BRASS; ring(X, cx, cy, 6, 1, 1, 1); X.fillStyle = COL.red; for (var k = 0; k < 4; k++) { var a = Math.PI * 0.25 + k * 0.12; X.fillRect(R(cx + Math.cos(a) * 4), R(cy - Math.sin(a) * 4), 1, 1); }
      var v = needle(g), an = lerp(Math.PI * 1.25, Math.PI * 0.2, v) + (g >= red ? Math.sin(g / 20) * 0.15 : 0); X.fillStyle = COL.ink; pline(X, cx, cy, cx + Math.cos(an) * 5, cy - Math.sin(an) * 5, 1); X.fillStyle = COL.ink; X.fillRect(cx, cy, 1, 1);
      var chx = R(s.x + 2 + shake), chy = R(s.y - 74); M.box(X, chx, chy, 6, 14, '#5C6676'); X.fillStyle = '#9AA6B8'; X.fillRect(chx, chy, 1, 14); M.box(X, chx - 1, chy - 2, 8, 3, '#3A4250');
      for (var i = 0; i < 3; i++) { var q = ((g / 700) + i / 3) % 1; X.fillStyle = q > 0.5 ? COL.smokeL : '#C8C8D8'; disc(X, chx + 3 + q * 6, chy - 4 - q * 16, 1 + q * 3, 1); }
      if (g >= red && Math.floor(g / 60) & 1) { X.fillStyle = COL.red; X.fillRect(cx - 7, cy - 9, 15, 1); } } });
    function steam(g0, x, y, dir) { T.c.fx.push({ type: 'puff', g0: g0, x: x, y: y, n: 5, r: 9, seed: g0, life: 420 }); T.c.fx.push({ type: 'speed', g0: g0, x0: x, x1: x + dir * 30, y0: y - 3, y1: y + 3, n: 3, seed: g0, life: 160 }); }
    M.hit(T, m, ct[0], sw(12, { nopose: 0 })); steam(ct[0], FX - 2, GY - 20, -1);
    M.hit(T, m, ct[1], sw(14)); steam(ct[1], FX + 18, GY - 50, 1);
    M.hit(T, m, ct[2], sw(15)); steam(ct[2], FX - 4, GY - 40, -1);
    M.hit(T, m, ct[3], { dmg: 22, kb: 3, stop: 80, shake: 3, sparks: 8 });
    m.seg(red, boom, function (g) { return { anim: 'stagger', tick: 0, x: m.x0 + ((Math.floor(g / 30) & 1) ? 1 : -1), keep: 1 }; });
    T.c.overs.push({ fn: function (X, g) { var a = g - red; if (a < 0 || g > boom) return; var rr = rng(Math.floor(g / 90)); for (var i = 0; i < 2; i++) { var x = m.x0 - 22 + rr() * 26, y = GY - 60 + rr() * 50; X.fillStyle = COL.pale; X.fillRect(R(x), R(y), 2, 2); X.fillStyle = COL.smokeL; X.fillRect(R(x) + 2, R(y) - 2, 2, 2); } } });
    M.hit(T, m, boom, killo(88, { stop: 160, shake: 7, size: 4 }));
    T.c.fx.push({ type: 'ring', g0: boom, x: m.x0 - 6, y: GY - 34, r0: 6, r1: 46, th: 4, col: COL.gold, col2: COL.orange, life: 320 });
    var end = M.dieBurst(T, m, boom, { gears: 14, head: [56, 86], coins: 7 });
    T.c.decals.push({ front: 1, fn: function (X, g) { var a = g - boom; if (a < 0 || a > 900) return; var x = R(m.x0 - 4 + a * 0.05), y = R(GY - 74 - a * 0.28 - a * a * 0.0002); M.box(X, x, y, 6, 14, '#5C6676'); X.fillStyle = COL.fire; X.fillRect(x + 1, y + 14, 4, 2 + (Math.floor(a / 40) & 1) * 3); X.fillStyle = COL.pale; X.fillRect(x + 2, y + 14, 2, 2); X.fillStyle = COL.smokeL; for (var i = 1; i < 5; i++) disc(X, x + 3 + Math.sin(i * 2 + a / 50) * 2, y + 16 + i * 6, 1 + i * 0.6, 1); } });
    return M.fin(T, end + 300, [r - 100, r + 80, ct[0], ct[1], ct[2], ct[3], red + 200, boom, boom + 160, boom + 400, boom + 800], boom + 140);
  });

  /* 6. GEAR SPIDER: scuttles under the swing; the hero pins it from above */
  function spiderDraw(X, x, y, g, an) { x = R(x); y = R(y); var st = Math.floor(g / 50) & 1, i;
    for (i = 0; i < 4; i++) { var k = (i + st) & 1, sx = x - 9 + i * 6, sy = y + 2; [[-1, -6, -12], [1, 6, 12]].forEach(function (d) { var kx = sx + d[1] * 0.4, ky = y - 8 + k * 2; X.fillStyle = COL.ink; pline(X, sx, sy - 2, kx, ky, 2); pline(X, kx, ky, sx + d[2] * 0.5 + (k ? 2 : -2), y + 10, 2); X.fillStyle = '#2E3440'; X.fillRect(R(kx), R(ky), 1, 1); }); }
    M.gear(X, x, y, 8, an, BRASS, BRASSL); X.fillStyle = COL.ink; disc(X, x - 4, y - 1, 3, 1); X.fillStyle = COL.red; disc(X, x - 4, y - 1, 2, 1); X.fillStyle = COL.pale; X.fillRect(x - 5, y - 2, 1, 1); }
  M.reg('spider', { name: 'GEAR SPIDER', fam: 'tick', rarity: 'rare', idea: 'IT DUCKS: a low clockwork spider with clock-hand legs; the first cut passes over as it flattens and scuttles under the hero, so he leaps and drives the blade down through its gear.', weak: 'eight thin legs read as a black tangle under the gear at phone size', port: 'easy: gear body rotated + 2 leg frames' }, function () {
    var T = M.T0({ name: 'spider', fam: 'tick' }), m = M.Mob(T, null, { x: FX + 12, numDx: 4 });
    var r = M.enterCrate(T, m, 0, { w: 24, h: 16 }), a1 = r + 200, under = a1 + 60, kg;
    m.own = function (X, g, s) { if (s.hide) return; var y = s.clip ? GY - 10 + (s.y - GY) : s.y - 10; spiderDraw(X, s.x - 6, y + (s.flat ? 3 : 0), g, g / 90); };
    m.seg(r, 1e9, function (g) { return { y: GY, shw: 13 }; });
    m.seg(under, under + 280, function (g) { var q = eo((g - under) / 280); return { x: lerp(m.x0, HX - 20, q), y: GY, flat: 1, shw: 13 }; });
    m.seg(under + 280, 1e9, function (g) { return { x: HX - 20, y: GY, shw: 13 }; });
    T.pose(a1, a1 + 260, function (g) { return E.swing2(g, a1, { kind: 'c', ant: 50, str: 30, lunge: 12 }); });
    T.c.nums.push({ g0: a1 + 90, x: HX + 30, y: GY - 34, v: '0', s: 2, col: '#8E9CBC', shade: '#5A6680', life: 400 });
    var j0 = under + 340, land = j0 + 360;
    T.pose(a1 + 260, j0, function (g) { return { anim: 'idle', tick: 0, x: HX + 8, flip: true }; });
    T.pose(j0, land - 60, function (g) { var q = (g - j0) / (land - 60 - j0); return { anim: q < 0.6 ? 'jump' : 'downslash', tick: q < 0.6 ? 0 : 1, x: lerp(HX + 8, HX - 22, q), y: GY - Math.sin(q * Math.PI) * 34, flip: true }; });
    T.pose(land - 60, land + 300, function (g) { return { anim: 'downslash', tick: g < land ? 2 : 3, x: HX - 22, y: GY, flip: true, smear: g < land ? 1 : 0 }; });
    T.pose(land + 300, land + 700, function (g) { var q = (g - land - 300) / 400; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(HX - 22, HX, q), y: GY - Math.sin(q * Math.PI) * 10 }; }); T.idleFrom(land + 700);
    kg = land; M.hit(T, m, kg, killo(34, { stop: 140, shake: 5 }));
    T.c.fx.push({ type: 'line', g0: kg - 30, x0: HX - 26, y0: GY - 50, x1: HX - 26, y1: GY, w: 3, life: 140, col: COL.cyanL });
    var end = M.dieBurst(T, m, kg, { gears: 10 });
    return M.fin(T, end + 300, [r - 60, a1 + 80, under + 100, under + 280, j0 + 150, kg, kg + 150, kg + 500, kg + 900], under + 200);
  });

  /* 7. ELITE: THE COURT REGULATOR winds itself BACKWARDS once */
  M.reg('regulator', { name: 'COURT REGULATOR', fam: 'tick', rarity: 'epic', elite: 1, idea: 'ELITE = TIME RUNS BACK: violet light, ELITE on landing, a pendulum swings in his chest; he bursts like any Tick Court machine... then every gear rolls BACK, the head drops back on its spring and he stands up again; the second burst is for good, his key snaps, the orb flies to the book.', weak: 'the rewind replays the burst in reverse at 1x (no slow-down cue, no rewind lines)', port: 'easy: the rewind is the same burst frames played backwards' }, function () {
    var T = M.T0({ name: 'regulator', fam: 'tick', elite: 1 }), m = M.Mob(T, H('m1_regulator'), { elite: 1 });
    var r = M.enterCrate(T, m, 0, { w: 26, h: 30 }); M.eliteWord(T, r - 60, m); key(m, r, 9e9, 120);
    m.over.push({ fn: function (X, g, s) { if (s.hide || s.clip) return; var cx = R(s.x - 6), cy = R(s.y - 44); M.box(X, cx - 4, cy - 1, 9, 13, '#2A2E44'); var an = Math.sin(g / 260) * 0.6; X.fillStyle = BRASS; pline(X, cx, cy, cx + Math.sin(an) * 8, cy + Math.cos(an) * 8, 1); X.fillStyle = M.VIO.l; disc(X, cx + Math.sin(an) * 9, cy + Math.cos(an) * 9, 2, 1); } });
    var ct = T.combo(r + 220, ['a', 'b', 'c'], 270), k1 = ct[2], R0 = k1 + 760, R1 = R0 + 700;
    M.hit(T, m, ct[0], sw(18)); M.hit(T, m, ct[1], sw(21)); M.hit(T, m, k1, killo(52));
    M.dieBurst(T, m, k1, { head: [60, 88], coins: 2, age: function (gg) { return gg < R0 ? gg - k1 : -1; } });
    M.dieBurst(T, m, R0, { head: [60, 88], noCoins: 1, age: function (gg) { return gg < R0 || gg >= R1 ? -1 : 760 * (1 - (gg - R0) / 700); } });
    m.seg(R1, R1 + 240, function (g) { return { anim: 'crouch', tick: 0, keep: 1 }; }); m.seg(R1 + 240, 1e9, { anim: 'idle', tick: 0 });
    T.c.bg = function (g) { return g >= R0 && g < R1 ? 'void' : 'deck'; };
    T.c.overs.push({ fn: function (X, g) { if (g < R0 || g >= R1) return; X.fillStyle = M.VIO.l; for (var i = 0; i < 6; i++) { var y = 30 + i * 16, l = 16 + (i * 7) % 20, x = W - ((g - R0) * 0.35 + i * 41) % (W + 40); X.fillRect(R(x), y, l, 1); } var cx = 128, cy = 24; X.fillStyle = COL.ink; disc(X, cx, cy, 9, 1); X.fillStyle = M.VIO.m; disc(X, cx, cy, 8, 1); X.fillStyle = M.VIO.w; var a = -(g - R0) / 60; pline(X, cx, cy, cx + Math.sin(a) * 6, cy - Math.cos(a) * 6, 1); pline(X, cx, cy, cx + Math.sin(a / 12) * 4, cy - Math.cos(a / 12) * 4, 1); X.fillStyle = M.VIO.l; pline(X, cx - 4, cy - 12, cx + 4, cy - 12, 1); pline(X, cx - 4, cy - 12, cx - 2, cy - 14, 1); pline(X, cx - 4, cy - 12, cx - 2, cy - 10, 1); } });
    T.c.fx.push({ type: 'ring', g0: R1, x: m.x0 - 6, y: GY - 40, r0: 3, r1: 20, th: 2, col: M.VIO.l, life: 220 });
    var c2 = T.combo(R1 + 320, ['c', 'a', 'c'], 250, { lunge: 10 }), k2 = c2[2];
    M.hit(T, m, c2[0], sw(24)); M.hit(T, m, c2[1], sw(26)); M.hit(T, m, k2, killo(132, { stop: 170, shake: 6, size: 4 }));
    var end = M.dieBurst(T, m, k2, { head: [60, 88], gears: 12, coins: 6 });
    T.c.decals.push({ front: 1, fn: function (X, g) { var a = g - k2; if (a < 0 || a > 900) return; var s = a / 1000; [-1, 1].forEach(function (d) { var x = m.x0 + 8 + d * 30 * s, y = GY - 34 - 120 * s + 0.5 * 900 * s * s; if (y > GY - 2) y = GY - 2; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 3, 4, 7); X.fillStyle = BRASS; X.fillRect(R(x), R(y) - 2, 2, 5); }); } });
    M.eliteOrb(T, k2 + 80, m.x0 - 6, GY - 40);
    return M.fin(T, end + 400, [r - 60, ct[0], k1, k1 + 300, R0 + 150, R0 + 400, R1, c2[0], k2, k2 + 200, k2 + 700], R0 + 330);
  });
})();
