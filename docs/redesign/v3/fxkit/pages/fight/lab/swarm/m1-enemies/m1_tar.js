/* M1 ENEMIES: the TARBACKS (a rival salvage crew). Enter: SWING IN on a rope from their ship. Die: OVERBOARD. */
(function () {
  'use strict';
  var E = DJ, M = M1, W = E.W, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, R = E.R, eo = E.eo, ei = E.ei, lerp = E.lerp, clamp = E.clamp, pline = E.pline, disc = E.disc, ring = E.ring, rng = E.rng;
  function H(id) { return E.foeH(id); }
  function sw(n) { return { dmg: n, kb: 3, stop: 50, shake: 1, sparks: 6 }; }
  function killo(n, o) { var k = { dmg: n, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 100, shake: 4, star: 12, sparks: 12, kill: 1, dir: 'xy' }; for (var q in o || {}) k[q] = o[q]; return k; }

  /* 1. BRAWLER: the plain one, so the family reads (entrance + verb) */
  M.reg('brawler', { name: 'TARBACK BRAWLER', fam: 'tar', rarity: 'common', idea: 'BASELINE: the family read in one foe: swings in on a rope from the rival ship, lands, beckons, gets punted OVERBOARD with a splash.', weak: '', port: 'easy: rope = 1 stretched line image; splash crown = 6 frame sheet' }, function () {
    var T = M.T0({ name: 'brawler', fam: 'tar' }), m = M.Mob(T, H('m1_brawler'));
    var r = M.enterSwing(T, m, 0);
    m.seg(r, r + 300, function (g) { return { anim: 'victory', tick: Math.min(4, Math.floor((g - r) / 60)) }; });
    var ct = T.combo(r + 260, ['a', 'b', 'c'], 280);
    M.hit(T, m, ct[0], sw(12)); M.hit(T, m, ct[1], sw(14)); M.hit(T, m, ct[2], killo(31, { kb: 0 }));
    var end = M.dieOverboard(T, m, ct[2]);
    return M.fin(T, end + 400, [200, 520, r, ct[0], ct[2], ct[2] + 220, ct[2] + 420, end - 40], ct[2] + 230);
  });

  /* 2. POWDER MONKEY: his lit bomb outlives him: it rolls back and blows the next Tarback overboard too */
  M.reg('powder', { name: 'POWDER MONKEY', fam: 'tar', rarity: 'common', idea: 'A DEATH THAT IS A WEAPON: the kid drops his lit bomb when he goes over; it rolls back down the deck and blows the waiting Tarback overboard: two splashes for one kill.', weak: 'the bomb is small (5 px) until it blows', port: 'easy: bomb + fuse spark 2 frames; blast = ring + debris sprites' }, function () {
    var T = M.T0({ name: 'powder', fam: 'tar' }), q = M.Mob(T, H('m1_brawler'), { x: 206 }), m = M.Mob(T, H('m1_powder'));
    q.seg(-1e9, 1e9, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8 }; });
    var r = M.enterSwing(T, m, 80, { a1: 0.6 });
    var ct = T.combo(r + 220, ['a', 'c'], 300), kg = ct[1];
    M.hit(T, m, ct[0], sw(11)); M.hit(T, m, kg, killo(26));
    m.seg(r, ct[0], function (g) { return { anim: 'crouch', tick: 0 }; });
    M.dieOverboard(T, m, kg, { vx: 85, vy: -320 });
    /* the bomb: in his raised hand, then it falls, bounces and rolls right to the waiting one; the fuse runs faster */
    var bx0 = FX + 8 - 14, by0 = GY - 40, land = kg + 240, roll = 520, boom = land + roll;
    function bomb(g) { if (g < kg) { var s = m.at(g); return { x: s.x - 12, y: s.y - 44 }; } if (g < land) { var u = (g - kg) / 240; return { x: lerp(bx0, bx0 + 8, u), y: lerp(by0, GY - 3, ei(u)) - Math.sin(u * Math.PI) * 14 }; } var v = clamp((g - land) / roll, 0, 1); return { x: lerp(bx0 + 8, 196, ei(v)), y: GY - 3 - Math.abs(Math.sin(v * 9)) * 2 * (1 - v) }; }
    T.c.overs.push({ fn: function (X, g) { if (g > boom || g < r - 400) return; var p = bomb(g); if (g < r - 120 && !m.at(g).hide) { var s = m.at(g); p = { x: s.x - 12, y: s.y - 44 }; } else if (m.at(g).hide) return;
      M.ball(X, p.x, p.y, 3, '#3A3A48', '#8A8AA0'); X.fillStyle = COL.ink; X.fillRect(R(p.x) + 1, R(p.y) - 6, 1, 3); var fl = Math.floor(g / (g > land ? 30 : 60)) & 1; X.fillStyle = fl ? COL.gold : COL.pale; X.fillRect(R(p.x) + (fl ? 0 : 2), R(p.y) - 8, 2, 2); if (g > land) { X.fillStyle = COL.orange; X.fillRect(R(p.x) + 2, R(p.y) - 9, 1, 1); } } });
    /* BOOM at the waiting one */
    T.c.stop(boom, 90); T.c.shakes.push({ g: boom, amp: 5, dur: 260, dir: 'xy' });
    T.c.fx.push({ type: 'ring', g0: boom, x: 196, y: GY - 10, r0: 4, r1: 30, th: 3, col: COL.gold, col2: COL.orange, life: 300 });
    T.c.fx.push({ type: 'puff', g0: boom + 20, x: 196, y: GY - 12, n: 10, r: 18, seed: 4, life: 520 });
    T.c.fx.push({ type: 'debris', g0: boom, x: 196, y: GY - 8, n: 14, seed: 12, spd: [130, 300], ang: [-2.8, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.fire, COL.gold], size: 2 });
    M.hit(T, q, boom, killo(48, { stop: 0, shake: 0, star: 14, col: COL.fire }));
    var end = M.dieOverboard(T, q, boom + 1, { vx: 70, vy: -340 });
    return M.fin(T, end + 380, [r - 200, r, ct[0], kg, kg + 200, land, land + 300, boom, boom + 120, boom + 360, end], boom + 30);
  });

  /* 3. HATCH BEARER: armour you can see: a ripped-off cargo hatch that clangs, cracks, then bursts into planks */
  M.reg('hatch', { name: 'HATCH BEARER', fam: 'tar', rarity: 'common', idea: 'ARMOUR AS AN OBJECT: the first blow only CLANGS on his cargo hatch (no number), the second cracks it, the third bursts it into planks; then he is open.', weak: 'four swings is long for a common foe at farm speed', port: 'easy: hatch 3 states (whole, cracked, gone) + plank debris' }, function () {
    var T = M.T0({ name: 'hatch', fam: 'tar' }), m = M.Mob(T, H('m1_hatch'));
    var r = M.enterSwing(T, m, 0, { a1: 0.58 });
    var ct = T.combo(r + 160, ['a', 'b', 'a', 'c'], 270), st = [0, 0, 0];
    M.hit(T, m, ct[0], { kb: 1, stop: 60, shake: 1, sparks: 10, sparkCols: [COL.pale, COL.gold, '#9AA6B8'], star: 9, col: COL.pale });
    M.hit(T, m, ct[1], { dmg: 4, size: 2, kb: 2, stop: 60, shake: 1, sparks: 6 });
    M.hit(T, m, ct[2], { dmg: 16, kb: 3, stop: 80, shake: 2, sparks: 8 });
    M.hit(T, m, ct[3], killo(34));
    T.c.fx.push({ type: 'debris', g0: ct[2], x: FX - 12, y: GY - 26, n: 10, seed: 3, spd: [90, 230], ang: [-2.6, -0.2], grav: 800, life: 620, cols: ['#8A5A34', '#6B4428', '#B07A48', '#5C6676'], size: 3 });
    T.c.fx.push({ type: 'ring', g0: ct[0], x: FX - 16, y: GY - 26, r0: 3, r1: 12, th: 1, col: COL.pale, life: 160 });
    m.over.push({ fn: function (X, g, s) { if (s.hide || g >= ct[2] || g < r - 500) return; var x = R(s.x - 26), y = R(s.y - 40), sh = g >= ct[0] && g < ct[0] + 120 ? ((Math.floor(g / 30) & 1) ? 1 : -1) : 0; x += sh;
      M.box(X, x, y, 11, 26, '#8A5A34'); X.fillStyle = '#6B4428'; X.fillRect(x + 3, y, 1, 26); X.fillRect(x + 7, y, 1, 26); X.fillStyle = '#5C6676'; X.fillRect(x, y + 4, 11, 2); X.fillRect(x, y + 19, 11, 2); X.fillStyle = '#9AA6B8'; X.fillRect(x + 1, y + 4, 2, 1); X.fillRect(x + 1, y + 19, 2, 1); X.fillStyle = '#B07A48'; X.fillRect(x, y, 11, 1);
      X.fillStyle = COL.gold; X.fillRect(x + 4, y + 11, 3, 3); X.fillStyle = COL.ink; X.fillRect(x + 5, y + 12, 1, 1);
      if (g >= ct[0]) { X.fillStyle = COL.ink; pline(X, x + 2, y + 7, x + 6, y + 13, 1); pline(X, x + 6, y + 13, x + 4, y + 17, 1); }
      if (g >= ct[1]) { X.fillStyle = COL.ink; pline(X, x + 9, y + 2, x + 6, y + 13, 1); pline(X, x + 6, y + 13, x + 10, y + 23, 1); pline(X, x + 1, y + 21, x + 6, y + 13, 1); X.clearRect(x + 8, y + 22, 3, 4); } } });
    m.seg(ct[2], ct[3], function (g) { return { anim: 'stagger', tick: 0 }; });
    var end = M.dieOverboard(T, m, ct[3], { vy: -330 });
    return M.fin(T, end + 380, [r, ct[0], ct[0] + 40, ct[1], ct[2], ct[2] + 80, ct[3], ct[3] + 240, end], ct[2] + 60);
  });

  /* 4. ROPE DANCER JACK: never lands; the hero cuts the ROPE */
  M.reg('swinger', { name: 'ROPE DANCER JACK', fam: 'tar', rarity: 'rare', idea: 'THE WEAKNESS IS VISIBLE: he fights hanging from his rope, swinging past; the hero leaps and cuts the rope, he drops on the deck seeing stars, one thrust sends him over.', weak: 'the rope is 1 px: at phone size the cut reads by the white flash only', port: 'easy: rope line + 2 recoiling ends; the swing is a rotation of a hanging pose' }, function () {
    var T = M.T0({ name: 'swinger', fam: 'tar' }), m = M.Mob(T, H('m1_swinger'));
    var ax = 186, ay = -46, Lr = 118, cut = 1520, land = cut + 240;
    function ang(g) { return Math.sin((g - 150) / 360) * 0.62 - 0.05; }
    function hand(g) { var a = ang(g); return { x: ax + Math.sin(a) * Lr, y: ay + Math.cos(a) * Lr }; }
    var hc = hand(cut);
    m.seg(-1e9, 1e9, function (g) { if (g < 120) return { hide: 1 }; var p = hand(g), a = ang(g), dv = Math.cos((g - 150) / 360); return { x: p.x + 6, y: p.y + 54, anim: 'jump', tick: 0, flip: dv < 0, keep: 1, noShadow: p.y + 54 < GY - 20 }; });
    m.seg(cut, land, function (g) { var q = (g - cut) / (land - cut); return { x: lerp(hc.x + 6, hc.x + 4, q), y: lerp(hc.y + 54, GY, ei(q)), anim: 'hurt_air', tick: 0, keep: 1 }; });
    m.seg(land, land + 600, function (g) { return { x: hc.x + 4, anim: 'stagger', tick: 0, keep: 1 }; });
    T.c.overs.push({ fn: function (X, g) { if (g < 100) return; if (g < cut) { var p = hand(g); M.inkLine(X, ax, ay, p.x, p.y, 1, '#C2A36A'); return; } var a = g - cut; if (a > 600) return; var ky = ay + (hc.y - ay) * 0.55, kx = ax + (hc.x - ax) * 0.55; M.inkLine(X, ax, ay, lerp(kx, ax + 6, eo(a / 300)), lerp(ky, ay + 30, eo(a / 300)), 1, '#C2A36A'); if (a < 260) M.inkLine(X, lerp(kx, hc.x, eo(a / 200)), lerp(ky + 4, hc.y + 30 * eo(a / 260), eo(a / 200)), hc.x, hc.y + 54 * ei(a / 240), 1, '#C2A36A'); } });
    T.c.fx.push({ type: 'line', g0: cut - 10, x0: ax + (hc.x - ax) * 0.55 - 12, y0: ay + (hc.y - ay) * 0.55 - 8, x1: ax + (hc.x - ax) * 0.55 + 12, y1: ay + (hc.y - ay) * 0.55 + 8, w: 2, life: 160, col: COL.white });
    /* the hero: dodges the first pass (crouch), leaps for the rope, falls back */
    T.pose(560, 900, function (g) { return { anim: 'crouch', tick: 0, x: HX - 4 }; });
    T.pose(1200, cut - 30, function (g) { return E.swing2 ? B_hop(g) : null; });
    function B_hop(g) { var q = (g - 1200) / (cut - 30 - 1200); return { anim: 'jump', tick: 0, x: lerp(HX, HX + 34, eo(q)), y: GY - 50 * Math.sin(q * Math.PI / 2) }; }
    T.pose(cut - 30, cut + 120, function (g) { return { anim: 'downslash', tick: g < cut ? 1 : 2, x: HX + 36, y: GY - 50 + (g - cut + 30) * 0.08, smear: g < cut + 20 ? 1 : 0 }; });
    T.pose(cut + 120, cut + 380, function (g) { var q = (g - cut - 120) / 260; return { anim: q < 0.8 ? 'fall' : 'land', tick: 0, x: lerp(HX + 36, HX + 10, q), y: lerp(GY - 38, GY, ei(q)) }; });
    M.hit(T, m, cut, { dmg: 18, kb: 0, stop: 110, shake: 2, star: 10, sparks: 6, nopose: 1 });
    T.c.fx.push({ type: 'dizzy', g0: land, x: hc.x - 2, y: GY - 58, life: 600 });
    T.c.shakes.push({ g: land, amp: 2, dur: 120 });
    T.c.fx.push({ type: 'dust', g0: land, x: hc.x - 2, y: GY, n: 7, dir: 1, seed: 3, life: 300 });
    var ct = T.combo(land + 160, ['c'], 300, { x: HX + 10, lunge: 14 });
    M.hit(T, m, ct[0], killo(42));
    var end = M.dieOverboard(T, m, ct[0], { vx: 100 });
    return M.fin(T, end + 380, [300, 700, 1100, 1350, cut, cut + 60, land, ct[0], ct[0] + 220, end], cut + 20);
  });

  /* 5. KEG ROLLER: a powder keg rolls aboard and bursts: he was inside */
  M.reg('keg', { name: 'KEG ROLLER', fam: 'tar', rarity: 'common', idea: 'A CONTAINER ENTRANCE: a keg rolls up the deck, bumps, wobbles... the staves burst and he stands up laughing; an iron hoop rolls away on its own.', weak: 'the keg is drawn plain (staves + hoops), no label art', port: 'easy: keg 4 roll frames + staves debris + hoop sprite' }, function () {
    var T = M.T0({ name: 'keg', fam: 'tar' }), m = M.Mob(T, H('m1_keg'));
    var kx = FX + 2, arrive = 620, wob = 360, burst = arrive + wob;
    function keg(g) { if (g < arrive) { var q = eo(g / arrive); return { x: lerp(W + 20, kx, q), rot: (1 - q) * 9, wob: 0 }; } return { x: kx, rot: 0, wob: g < burst ? Math.sin((g - arrive) / 30) * (1 - (g - arrive) / wob) : 0 }; }
    T.c.decals.push({ fn: function (X, g) { if (g > burst) return; var k = keg(g), x = R(k.x), y = GY, w = 18, h = 13, phase = ((k.rot % 1) + 1) % 1;
      X.save(); X.translate(x, y - h); X.rotate(k.wob * 0.25); M.ellipse(X, 0, 0, w / 2 + 1, h / 2 + 1, COL.ink); M.ellipse(X, 0, 0, w / 2, h / 2, '#8A5A34'); X.fillStyle = '#B07A48'; X.fillRect(-w / 2 + 2, -h / 2 + 1, w - 4, 2);
      X.fillStyle = '#6B4428'; for (var i = 0; i < 3; i++) { var sx = R(-w / 2 + ((i / 3 + phase) % 1) * w); X.fillRect(sx, -h / 2, 1, h); } X.fillStyle = '#5C6676'; X.fillRect(-w / 2 + 3, -h / 2, 2, h); X.fillRect(w / 2 - 5, -h / 2, 2, h);
      X.fillStyle = COL.ink; X.fillRect(-2, -1, 5, 3); X.fillStyle = COL.pale; X.fillRect(-1, 0, 3, 1); X.restore();
      if (g < arrive) { X.fillStyle = COL.dust; X.fillRect(x + 10 + (Math.floor(g / 40) & 1) * 3, y - 2, 3, 2); } } });
    m.seg(-1e9, burst, { hide: 1 });
    m.seg(burst, burst + 300, function (g) { var q = (g - burst) / 300; return { x: kx + 6, y: GY - Math.sin(q * Math.PI) * 14, anim: q < 0.5 ? 'jump' : 'land', tick: q < 0.5 ? 0 : 2, keep: 1 }; });
    m.seg(burst + 300, burst + 700, function (g) { return { x: kx + 6, anim: 'victory', tick: Math.min(4, Math.floor((g - burst - 300) / 60)), keep: 1 }; });
    m.x0 = kx + 6;
    T.c.stop(burst, 70); T.c.shakes.push({ g: burst, amp: 3, dur: 160, dir: 'xy' });
    T.c.fx.push({ type: 'debris', g0: burst, x: kx, y: GY - 8, n: 16, seed: 21, spd: [120, 260], ang: [-3, -0.15], grav: 900, life: 640, cols: ['#8A5A34', '#6B4428', '#B07A48'], size: 3 });
    T.c.fx.push({ type: 'puff', g0: burst, x: kx, y: GY - 8, n: 6, r: 12, seed: 2, life: 380 });
    T.c.decals.push({ fn: function (X, g) { var a = g - burst; if (a < 0 || a > 1400) return; var x = R(kx + 4 + 70 * (1 - Math.exp(-a / 500))), wb = a > 1000 ? (a - 1000) / 400 : 0, hw = R(6 * (1 - wb)) + 1; X.fillStyle = COL.ink; X.fillRect(x - hw - 1, GY - 13, 2 * hw + 3, 13); X.fillStyle = '#5C6676'; X.fillRect(x - hw, GY - 12, 2 * hw + 1, 11); X.fillStyle = PALdeck(); X.fillRect(x - hw + 2, GY - 10, Math.max(0, 2 * hw - 3), 7); X.fillStyle = '#9AA6B8'; X.fillRect(x - hw, GY - 12, 1, 3); } });
    function PALdeck() { return E.PAL.deck.deck; }
    var ct = T.combo(burst + 640, ['b', 'c'], 290);
    M.hit(T, m, ct[0], sw(13)); M.hit(T, m, ct[1], killo(29));
    var end = M.dieOverboard(T, m, ct[1], { vy: -300, vx: 140 });
    return M.fin(T, end + 380, [200, arrive - 60, arrive + 120, burst, burst + 80, burst + 300, burst + 500, ct[0], ct[1], ct[1] + 200, end], burst + 120);
  });

  /* 6. LONG-EYE GUNNER: the aim is a red line you can see walk onto the hero; the hero's cut sends the ball back down it */
  M.reg('gunner', { name: 'LONG-EYE GUNNER', fam: 'tar', rarity: 'rare', idea: 'A TELEGRAPH YOU CAN READ: a dotted red sight line grows from his musket to the hero\'s chest, blinks faster, BANG; the hero cuts the ball and it flies back down the same line into him.', weak: 'the musket in his hands is the builder\'s small rifle stamp', port: 'easy: dotted line = a row of dot images; ball + muzzle flash sprites' }, function () {
    var T = M.T0({ name: 'gunner', fam: 'tar' }), m = M.Mob(T, H('m1_gunner'), { x: FX + 30 });
    var r = M.enterSwing(T, m, 0, { a1: 0.5 }), aim = r + 80, fire = aim + 760, back = fire + 150, hitg = back + 150;
    var mx = FX + 30 - 26, my = GY - 31, hx = HX + 8, hy = GY - 30;
    m.seg(aim, hitg, function (g) { return { anim: 'attack', tick: g < fire ? 4 : (g < fire + 80 ? 5 : 7) }; });
    T.c.overs.push({ fn: function (X, g) { if (g < aim || g >= fire) return; var q = eo(clamp((g - aim) / 400, 0, 1)), n = 22, sp = g - aim > 500 ? 40 : 90, on = Math.floor((g - aim) / sp) & 1;
      for (var i = 0; i < n * q; i++) { if ((i + Math.floor(g / 60)) % 3 === 0) continue; var u = i / n, x = lerp(mx, hx, u), y = lerp(my, hy, u); X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = on ? '#FF5A4C' : COL.red; X.fillRect(R(x), R(y), 1, 1); }
      if (q >= 1) { X.fillStyle = on ? COL.white : '#FF5A4C'; ring(X, hx, hy, 4 + (on ? 1 : 0), 1, 1, 1); X.fillRect(hx - 6, hy, 3, 1); X.fillRect(hx + 4, hy, 3, 1); X.fillRect(hx, hy - 6, 1, 3); X.fillRect(hx, hy + 4, 1, 3); }
      X.fillStyle = on ? COL.white : COL.gold; X.fillRect(mx + 4, my - 6, 1, 1); } });
    function ballAt(g) { if (g < fire || g > hitg) return null; if (g < back) { var u = (g - fire) / (back - fire); return { x: lerp(mx, hx + 6, u), y: lerp(my, hy, u) }; } var v = (g - back) / (hitg - back); return { x: lerp(hx + 6, mx + 8, v), y: lerp(hy, my - 2, v) - Math.sin(v * Math.PI) * 4 }; }
    T.c.overs.push({ fn: function (X, g) { var p = ballAt(g); if (!p) return; for (var i = 1; i <= 3; i++) { var q = ballAt(g - i * 14); if (q) { X.fillStyle = g > back ? COL.gold : COL.smokeL; X.fillRect(R(q.x) - 1, R(q.y) - 1, 3 - (i >> 1), 3 - (i >> 1)); } } M.ball(X, p.x, p.y, 2, g > back ? COL.gold : '#4A5468', g > back ? COL.pale : '#9AA6B8'); } });
    T.c.fx.push({ type: 'ring', g0: fire, x: mx - 2, y: my, r0: 2, r1: 9, th: 2, col: COL.fire, life: 120 });
    T.c.fx.push({ type: 'puff', g0: fire, x: mx - 4, y: my - 2, n: 5, r: 7, seed: 9, life: 360 });
    T.c.shakes.push({ g: fire, amp: 1, dur: 90 });
    T.pose(back - 75, back + 360, function (g) { return E.swing2(g, back - 75, { kind: 'a', ant: 45, str: 30, lunge: 4 }); });
    T.c.stop(back, 120); T.c.fx.push({ type: 'star', g0: back, x: hx + 8, y: hy, L: 12, col: COL.gold, life: 160 }); T.c.fx.push({ type: 'ring', g0: back, x: hx + 8, y: hy, r0: 3, r1: 16, th: 2, col: COL.pale, life: 180 });
    M.hit(T, m, hitg, killo(55, { stop: 110 }));
    var end = M.dieOverboard(T, m, hitg, { vx: 120 });
    return M.fin(T, end + 380, [r, aim + 200, aim + 520, fire, fire + 70, back, back + 70, hitg, hitg + 200, end], aim + 560);
  });

  /* 7. ELITE: THE QUARTERMASTER catches the first blow in a BIND */
  M.reg('quarter', { name: 'TARBACK QUARTERMASTER', fam: 'tar', rarity: 'epic', elite: 1, idea: 'ELITE = A NEW BEAT, NOT A BIGGER FLASH: violet light round him, ELITE on landing; he catches the first blow between his twin blades (a sparking BIND in slow motion), so the hero ducks under for a low chop, then the thrust sends him over; a violet orb flies to the book.', weak: 'the bind is two figures touching; at phone size the crossed blades are small', port: 'easy: violet pool + rim = 2 sprite copies; slow motion = time scale' }, function () {
    var T = M.T0({ name: 'quarter', fam: 'tar', elite: 1 }), m = M.Mob(T, H('m1_quarter'), { elite: 1 });
    var r = M.enterSwing(T, m, 0, { a1: 0.56 }); M.eliteWord(T, r - 120, m);
    var b0 = r + 220, bind = b0 + 75, bindEnd = bind + 420;
    T.pose(b0, bindEnd, function (g) { var p = E.swing2(g, b0, { kind: 'c', ant: 45, str: 30, lunge: 12 }); if (g >= bind) { p = { anim: 'flurry_c', tick: 0, x: HX + 2 + ((Math.floor(g / 40) & 1) ? 1 : 0), trail: COL.cyan }; } return p; });
    m.seg(bind - 60, bindEnd, function (g) { return { anim: 'attack', tick: 5, x: FX + 16 + ((Math.floor(g / 40) & 1) ? -1 : 0), keep: 1 }; });
    T.c.slow(bind, 300, 0.35);
    T.c.overs.push({ fn: function (X, g) { if (g < bind || g > bindEnd) return; var cx = HX + 30, cy = GY - 34, rr = rng(Math.floor(g / 30)); for (var i = 0; i < 6; i++) { var an = -Math.PI / 2 + (rr() - 0.5) * 2.4, L = 4 + rr() * 9; X.fillStyle = i & 1 ? COL.gold : COL.pale; pline(X, cx, cy, cx + Math.cos(an) * L, cy + Math.sin(an) * L, 1); } X.fillStyle = COL.white; X.fillRect(cx - 1, cy - 1, 3, 3); X.fillStyle = M.VIO.l; X.fillRect(cx - 3, cy, 1, 1); X.fillRect(cx + 3, cy, 1, 1); } });
    T.c.fx.push({ type: 'star', g0: bind, x: HX + 34, y: GY - 32, L: 14, col: COL.pale, life: 160 });
    T.c.stop(bind, 80); T.c.shakes.push({ g: bind, amp: 2, dur: 120 });
    var ct = T.combo(bindEnd + 40, ['b', 'c'], 300, { trail: COL.cyan });
    M.hit(T, m, ct[0], { dmg: 40, kb: 3, stop: 70, shake: 2, sparks: 8 }); M.hit(T, m, ct[1], killo(96, { stop: 150, shake: 5 }));
    var end = M.dieOverboard(T, m, ct[1], { vx: 95, vy: -340, coins: 6 });
    M.eliteOrb(T, ct[1] + 80, FX - 2, GY - 40);
    return M.fin(T, Math.max(end, ct[1] + 1300) + 300, [r - 120, r + 100, bind, bind + 150, bind + 300, ct[0], ct[1], ct[1] + 200, ct[1] + 700, end], bind + 140);
  });

  /* 8. DOMINO: three in a queue; the finisher knocks the front one into the others */
  M.reg('domino', { name: 'DOMINO BOARDERS', fam: 'tar', rarity: 'rare', idea: 'A CROWD VERB: three Tarbacks queue on the deck; the finisher throws the first back into the second into the third; they topple like dominoes and go over the rail one-two-three, three splashes in rhythm.', weak: 'three 58 px figures in 60 px of deck overlap while they stand', port: 'easy: each figure rotates about its feet (one rotation tween each)' }, function () {
    var T = M.T0({ name: 'domino', fam: 'tar' }), ids = ['m1_brawler', 'm1_hatch', 'm1_swinger'], xs = [FX + 6, FX + 30, FX + 54], ms = [];
    ids.forEach(function (id, i) { var m = M.Mob(T, H(id), { x: xs[i] }); ms.push(m); M.enterSwing(T, m, i * 170, { a1: 0.58 - i * 0.04, L: 120 - i * 6 }); });
    var ct = T.combo(1000, ['a', 'c'], 300, { lunge: 10 }), kg = ct[1];
    M.hit(T, ms[0], ct[0], sw(12)); M.hit(T, ms[0], kg, killo(30, { stop: 120, shake: 4 }));
    ms.forEach(function (m, i) { var t0 = kg + 60 + i * 110, x = xs[i];
      m.seg(t0, t0 + 260, function (g) { var th = 1.35 * ei((g - t0) / 260); return { x: x + 28 * Math.sin(th) + (i === 0 ? 10 : 0), y: GY - 28 * Math.cos(th) + 28, rot: th, anim: 'hurt_air', tick: 0, keep: 1, nokb: 1, shw: 14, shx: 10 }; });
      if (i > 0) T.c.fx.push({ type: 'star', g0: t0, x: x - 4, y: GY - 34, L: 8, col: COL.pale, life: 110 });
      var ob = t0 + 260; M.dieOverboard(T, m, ob, { vx: 60 + i * 12, vy: -300 - i * 30, coins: 3 });
    });
    T.c.nums.push({ g0: kg + 420, x: 214, y: 30, v: 'x3', s: 4, col: COL.gold, shade: COL.orange, life: 800 });
    var last = kg + 60 + 2 * 110 + 260 + 900;
    return M.fin(T, last + 200, [600, 1000, ct[0], kg, kg + 120, kg + 240, kg + 380, kg + 560, kg + 760, last - 200], kg + 250);
  });
})();
