/* M4 items D: CALAMITY (a proposed tier above mythical: absurd weapons made of the WORLD ITSELF). Each lands on a paper-and-ink beat (the rarest image we have). */
(function () {
  'use strict';
  var E = DJ, M4 = window.M4, A = window.M4ART, COL = E.COL, GY = E.GY, HX = E.HX, FX = E.FX, W = E.W, H = E.H, R = E.R, lerp = E.lerp, eo = E.eo, ei = E.ei, clamp = E.clamp, rng = E.rng, disc = E.disc, pline = E.pline, ring = E.ring, B = window.BEATS, K = M4.keys, D2R = Math.PI / 180;
  function rect(X, x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  var CW = { band: '#05030A', band2: '#3A3040', col: '#FFF4D8' };

  /* 31 THE MAINMAST */
  M4.make({ id: 'mainmast', name: 'THE MAINMAST', rarity: 'calamity', kind: 'the ship\'s own mast', idea: 'ABSURD SCALE from the scene itself: he walks to the mast, rips it out of the deck (planks fly, the sail swings) and bats the foe to the horizon with the whole rig; then plants it back', port: 'easy: mast = 1 big sprite x 16 angles (the scene\'s own mast image hidden); planks debris', noBackBarrels: 0 }, A.mainmast, function (ctx, k) {
    var f = ctx.f, c = ctx.c, MX = 30, GO = 160, RIP = 420, UP = RIP + 300, SW = UP + 160, HIT = SW + 90, BACK = HIT + 700, PLANT = BACK + 260;
    var end = k.seq([[GO, k.idle()], [RIP - GO, M4.slide(HX, MX + 10, GO, 200, 'dash', 0)], [UP - RIP, k.pose('crouch', 3, MX + 10)], [SW - UP, k.pose('victory', 1, MX + 10)], [BACK - SW, k.pose('flurry_b', 1, MX + 14)], [PLANT - BACK, k.pose('victory', 1, MX + 10)], [260, function (g) { return B.hop(g, PLANT, 260, MX + 10, HX, 10); }], [300, k.idle()]]);
    ctx.noMast = function (g) { return g >= RIP && g < PLANT; };
    M4.wpn(ctx, A.mainmast, { hide: function (g) { return g < RIP || g >= PLANT; }, at: function (g) { var h = M4.handOfPose(c.hero(g)); if (!h) return null; var lift = g < UP ? 12 * (1 - eo((g - RIP) / (UP - RIP))) : 0; return { x: h.x, y: h.y + lift, ang: 0 }; },
      ang: K([[RIP, 0], [SW, 350], [HIT, 95, 'cw'], [HIT + 300, 110], [BACK, 30, 'ccw'], [PLANT, 0]]), s: function (g) { return g > SW && g < HIT + 400 ? 1 : 0.3; } });
    c.fx.push({ type: 'debris', g0: RIP, x: MX + 10, y: GY - 2, n: 16, seed: 3, spd: [100, 260], ang: [-2.8, -0.4], grav: 800, life: 700, cols: [COL.wood, COL.woodL, COL.woodD, COL.dust], size: 3 });
    c.shakes.push({ g: RIP, amp: 3, dur: 300, dir: 'xy' }); c.word(RIP + 30, 'CRRACK', { x: 60, y: 36, size: 36, col: COL.pale, sh: COL.woodD, dur: 300 });
    M4.inkBeat(ctx, HIT, 160);
    k.hit(HIT, { dmg: 25600, size: 4, count: 300, countFrom: 1000, kb: 0, stop: 0, shake: 8, dir: 'xy', star: 18, sparks: 16, kill: 1, launch: [520, -420, 14], death: 'star', numDelay: 200 }); B.deathFx(c, f, HIT, 'star');
    ctx.fx({ type: 'speed', g0: HIT, x0: 40, x1: W, y0: 10, y1: GY - 10, n: 14, seed: 9, life: 260, col: COL.pale });
    c.shakes.push({ g: PLANT, amp: 4, dur: 200, dir: 'xy' }); ctx.fx({ type: 'crack', g0: PLANT, x: MX, n: 5, r: 24, life: 600, seed: 4 });
    ctx.key(100, RIP + 60, UP - 60, SW + 40, HIT, HIT + 0.5, HIT + 200, BACK + 100, PLANT + 20); ctx.best = HIT - 20; return ctx.finish(end);
  });

  /* 32 THE WORLD ANCHOR */
  M4.make({ id: 'worldanchor', name: 'THE WORLD ANCHOR', rarity: 'calamity', kind: 'falling anchor', idea: 'the anticipation is a SHADOW: he hauls a chain from the sky, a dark oval grows on the deck under the foe; an anchor bigger than the ship drops, the whole deck bounces and the sea leaps over the rail; he shoulders it', port: 'easy: anchor = 1 big sprite; shadow = 1 ellipse image scaled by whole steps; splash row = 6 splash sheets', noBackBarrels: 1 }, A.worldanchor, function (ctx, k) {
    var f = ctx.f, c = ctx.c, PULL = 160, DROP = 760, HIT = DROP + 160, HAUL = HIT + 600, SHOUL = HAUL + 300;
    var end = k.seq([[PULL, k.idle()], [DROP - PULL, function (g) { return { anim: (Math.floor(g / 160) & 1) ? 'victory' : 'cast', tick: (Math.floor(g / 160) & 1) ? 1 : 3, x: HX - 10 }; }], [HAUL - DROP, k.pose('victory', 2, HX - 10)], [SHOUL - HAUL, k.pose('crouch', 3, HX - 10)], [700, k.pose('victory', 1, HX - 10)]]);
    var AX = FX - 2;
    function anchorPos(g) { if (g < DROP) return { x: AX, y: -120, ang: 180 }; if (g < HIT) { var q = ei((g - DROP) / (HIT - DROP)); return { x: AX, y: lerp(-120, GY - 74, q), ang: 180 }; } if (g < HAUL) return { x: AX, y: GY - 74, ang: 180 }; var h = M4.handOfPose(c.hero(g)), q2 = eo(clamp((g - HAUL) / (SHOUL - HAUL), 0, 1)); return { x: lerp(AX, h.x, q2), y: lerp(GY - 74, h.y, q2), ang: lerp(180, 315, q2) }; }
    M4.wpn(ctx, A.worldanchor, { at: function (g) { return anchorPos(g); }, ang: function (g) { return anchorPos(g).ang; }, smear: false });
    ctx.paint(function (X, g, t, layer) { var h = M4.handOfPose(c.hero(g)); if (!h) return;
      if (layer === 'back' && g > PULL && g < HIT) { var q = clamp((g - PULL) / (HIT - PULL), 0, 1), r = 6 + q * q * 46; M4.pool(X, AX + 6, GY + 2, r, '#2A180C', q > 0.7 ? '#140A08' : null); }
      if (layer === 'front' && g < HAUL + 200) { var ap = anchorPos(g), rx = ap.x, ry = ap.y - 2; if (g < DROP) { rx = h.x; ry = -10; } var n = Math.max(2, Math.floor(Math.hypot(rx - h.x, ry - h.y) / 4)); for (var i = 0; i <= n; i++) { var x = lerp(h.x, rx, i / n), y = lerp(h.y, ry, i / n) + (g >= HIT && g < HAUL ? Math.sin(Math.PI * i / n) * 10 : 0); rect(X, x - 2, y - 2, 4, 4, COL.ink); rect(X, x - 1, y - 1, i & 1 ? 3 : 2, 2, i & 1 ? '#9AA6B8' : '#D8E0EA'); } } });
    M4.inkBeat(ctx, HIT, 200);
    k.hit(HIT, { dmg: 40960, size: 4, count: 300, countFrom: 1000, kb: 0, stop: 0, shake: 10, dir: 'xy', star: 0, sparks: 0, kill: 1, launch: [0, 0, 0], death: 'star', numDelay: 280 }); B.deathFx(c, f, HIT, 'star');
    for (var i = 0; i < 7; i++) ctx.fx({ type: 'splash', g0: HIT + 60 + i * 30, x: 20 + i * 36, y: 98, h: 30 + (i % 3) * 8, w: 6, life: 700, seed: i + 2 });
    ctx.fx({ type: 'crack', g0: HIT, x: AX + 6, n: 8, r: 60, life: 1200, seed: 5 }); B.boom(c, HIT, AX + 6, GY - 6, { r: 70 });
    ctx.path(HIT, HIT + 260, function (g) { return { x: f.x, y: GY, rot: 0 }; });
    c.shakes.push({ g: HIT + 1, amp: 6, dur: 500, dir: 'xy' });
    ctx.key(100, PULL + 200, DROP - 100, DROP + 100, HIT, HIT + 0.5, HIT + 200, HAUL + 150, SHOUL + 200); ctx.best = DROP + 110; return ctx.finish(end);
  });

  /* 33 THE WHALE */
  M4.make({ id: 'whale', name: 'THE WHALE', rarity: 'calamity', kind: 'a friendly whale', idea: 'ABSURD AND KIND: a whale breaches behind the ship, he jumps and catches it by the tail mid-air, swings it once like a club (the foe flies), the whale blinks, he lets it slide home with a huge splash', port: 'easy: whale = 1 big sprite x 16 angles + blink frame; splash sheets' }, A.whale, function (ctx, k) {
    var f = ctx.f, c = ctx.c, BR = 120, GRAB = 560, LAND = GRAB + 220, SW = LAND + 140, HIT = SW + 80, REL = HIT + 520, DIVE = REL + 420;
    function whaleFree(g) { if (g < BR || g >= GRAB) return null; var q = (g - BR) / (GRAB - BR); return { x: lerp(150, 110, q), y: lerp(120, 30, eo(q)), ang: lerp(20, 200, q) }; }
    var end = k.seq([[BR + 200, k.idle()], [GRAB - BR - 200, function (g) { return B.hop(g, BR + 200, GRAB - BR - 200 + 220, HX, HX + 6, 40); }], [LAND - GRAB, function (g) { return B.hop(g, BR + 200, GRAB - BR - 200 + 220, HX, HX + 6, 40); }], [SW - LAND, k.pose('crouch', 3, HX + 6)], [REL - SW, k.pose('flurry_b', 1, HX + 10)], [DIVE - REL, k.pose('victory', 1, HX + 6)], [500, k.idle()]]);
    M4.wpn(ctx, A.whale, { at: function (g) { var w = whaleFree(g); if (w) return w; if (g < BR || g > DIVE) return null; if (g < REL) { var hh = M4.handOfPose(c.hero(g)); return hh ? { x: hh.x, y: hh.y, ang: 0 } : null; } if (g >= REL) { var q = (g - REL) / (DIVE - REL), h0 = M4.handOfPose(c.hero(REL)); return { x: lerp(h0.x, 200, q), y: lerp(h0.y, 140, q) - Math.sin(Math.PI * q) * 40, ang: lerp(110, 200, q) }; } return null; },
      ang: M4.any(function (g) { var w = whaleFree(g); return w ? w.ang : undefined; }, K([[GRAB, 200], [LAND, 250], [SW, 300], [HIT, 100, 'cw'], [REL, 110]]), function (g) { if (g >= REL && g <= DIVE) return lerp(110, 200, (g - REL) / (DIVE - REL)); return undefined; }), fr: function (g) { return g > HIT + 200 && g < HIT + 300 ? 1 : 0; } });
    ctx.fx({ type: 'splash', g0: BR, x: 150, y: 98, h: 30, w: 8, life: 600, seed: 3, back: 1 }); ctx.fx({ type: 'splash', g0: DIVE, x: 200, y: 98, h: 44, w: 10, life: 800, seed: 6, back: 1 });
    M4.inkBeat(ctx, HIT, 180);
    k.hit(HIT, { dmg: 30720, size: 4, count: 300, countFrom: 1000, kb: 0, stop: 0, shake: 9, dir: 'xy', star: 18, sparks: 14, sparkCols: ['#86A2CC', COL.pale, COL.white], kill: 1, launch: [560, -460, 15], death: 'star', numDelay: 220 }); B.deathFx(c, f, HIT, 'star');
    c.word(HIT + 220, '...', { x: 120, y: 40, size: 30, col: COL.pale, sh: '#34466E', dur: 300 }); c.word(DIVE + 40, 'SPLOOSH', { x: 196, y: 40, size: 36, col: '#C8F4FF', sh: '#0E3E66', dur: 420 });
    ctx.key(100, BR + 150, GRAB - 20, LAND, SW + 40, HIT, HIT + 0.5, HIT + 250, REL + 200, DIVE + 100); ctx.best = HIT - 14; return ctx.finish(end);
  });

  /* 34 THE HORIZON BLADE */
  M4.make({ id: 'horizon', name: 'THE HORIZON', rarity: 'calamity', kind: 'the sea line itself', idea: 'the WORLD is the weapon: he reaches up and lifts the horizon line; the whole sea hangs from it like a cloth; he swings it, the ocean tilts and sweeps through the foe; then he lays it back flat', port: 'medium: the sea = 1 image under a rotating line (in Roblox a rotated Frame with the sea image clipped by ClipsDescendants); hard to keep the deck in front' }, null, function (ctx, k) {
    var f = ctx.f, c = ctx.c, LIFT = 260, HOLD = 600, SW = 820, HIT = SW + 90, LAY = HIT + 360, DONE = LAY + 260, HZ = 86;
    var end = k.seq([[LIFT, k.idle()], [HOLD - LIFT, k.pose('victory', 1, HX - 6)], [SW - HOLD, k.pose('victory', 2, HX - 6)], [LAY - SW, k.pose('flurry_b', 1, HX)], [DONE - LAY, k.pose('cast', 3, HX)], [400, k.idle()]]);
    function line(g) { var h = M4.handOfPose(c.hero(g)) || { x: HX, y: GY - 30 }, hy, an; if (g < LIFT) return { y0: HZ, y1: HZ, hold: 0 };
      if (g < SW) { var q = eo(clamp((g - LIFT) / (HOLD - LIFT), 0, 1)); hy = lerp(HZ, h.y, q); an = Math.sin(g / 130) * 0.04 * q; return { x: h.x, y: hy, an: an, hold: q }; }
      if (g < LAY) { var q2 = eo(clamp((g - SW) / (HIT - SW), 0, 1)); an = lerp(0, 0.55, q2) - (g > HIT ? (g - HIT) / (LAY - HIT) * 0.25 : 0); return { x: h.x, y: h.y, an: an, hold: 1 }; }
      var q3 = eo(clamp((g - LAY) / (DONE - LAY), 0, 1)); return { x: h.x, y: lerp(h.y, HZ, q3), an: lerp(0.3, 0, q3), hold: 1 - q3 }; }
    ctx.paint(function (X, g, t, layer, ox, oy) { if (layer !== 'bg') return; var L = line(g); if (L.hold === 0 && L.y0 === HZ) return; var p = E.PAL[g >= HIT && g < HIT + 120 ? 'ink' : 'deck'];
      for (var x = 0; x < W; x++) { if (x >= 24 && x <= 36) continue; var y = R(L.y + (x - L.x) * Math.tan(L.an)) + oy; var top = Math.max(-10, Math.min(y, 99 + oy)); X.fillStyle = p.sky3; X.fillRect(x, 60 + oy, 1, 40); X.fillStyle = p.sea; X.fillRect(x, top, 1, 100 + oy - top); if ((x * 7 + Math.floor(g / 90)) % 23 < 5) { X.fillStyle = p.seaL; X.fillRect(x, top + 4 + (x % 9), 1, 1); } }
      var rc = E.PAL.deck; X.fillStyle = rc.rail; X.fillRect(0, 100 + oy, W, 6); X.fillStyle = rc.post; for (var i = 0; i < W + 24; i += 22) X.fillRect(i - 12 + ox, 92 + oy, 3, 10); X.fillStyle = rc.railL; X.fillRect(0, 92 + oy, W, 2); });
    ctx.paint(function (X, g, t, layer) { if (layer !== 'front') return; var L = line(g); if (L.hold <= 0.02 && g < LIFT + 10) return; if (g > DONE) return; for (var x = 0; x < W; x++) { var y = R(L.y + (x - L.x) * Math.tan(L.an)); if (y < -2 || y > H) continue; X.fillStyle = COL.white; X.fillRect(x, y - 1, 1, 1); X.fillStyle = '#5FD4FF'; X.fillRect(x, y, 1, 1); }
      if (L.hold > 0.1) { X.fillStyle = COL.pale; X.fillRect(R(L.x) - 2, R(L.y) - 2, 5, 1); X.fillRect(R(L.x), R(L.y) - 4, 1, 5); } });
    c.word(LIFT + 100, 'LIFT', { x: 60, y: 40, size: 30, col: '#C8F4FF', sh: '#0E3E66', dur: 260 });
    M4.inkBeat(ctx, HIT, 120);
    k.hit(HIT, { dmg: 65536, size: 4, count: 300, countFrom: 1000, kb: 0, stop: 0, shake: 8, dir: 'xy', star: 16, sparks: 16, sparkCols: ['#5FD4FF', COL.white], kill: 1, launch: [420, -300, 12], death: 'star', numDelay: 200 }); B.deathFx(c, f, HIT, 'star');
    for (var i = 0; i < 4; i++) ctx.fx({ type: 'splash', g0: HIT + 40 + i * 40, x: 140 + i * 30, y: 104, h: 26, w: 6, life: 600, seed: 9 + i });
    ctx.key(100, LIFT + 150, HOLD - 50, SW + 40, HIT, HIT + 0.5, HIT + 200, LAY + 100, DONE + 50); ctx.best = HOLD + 120; return ctx.finish(end);
  });

  /* 35 THE MIMIC CHEST */
  M4.make({ id: 'mimic', name: 'THE MIMIC CHEST', rarity: 'calamity', kind: 'treasure-chest hammer', idea: 'GREED made absurd: the hammer is a hungry treasure chest; every hit it spits coins into your counter; the last one it opens wide, swallows the foe whole, burps, and pays out a fountain', port: 'easy: 5 lid states x 16 angles; coins = the counter\'s own pool' }, A.mimic, function (ctx, k) {
    var f = ctx.f, c = ctx.c, H1 = 300, H2 = 560, OPEN = 760, GULP = 980, BURP = GULP + 300;
    var end = k.seq([[H1 - 60, k.idle()], [60, k.pose('downslash', 0, HX)], [200, k.pose('downslash', 4, HX + 8)], [60, k.pose('crouch', 0, HX + 4)], [OPEN - H2, k.pose('flurry_b', 0, HX + 8)], [BURP - OPEN + 200, k.pose('flurry_c', 1, HX + 6)], [600, k.pose('victory', 1, HX)]]);
    M4.wpn(ctx, A.mimic, { ang: K([[0, 62], [H1 - 60, 330, 'ccw'], [H1, 150, 'cw'], [H2 - 60, 300, 'ccw'], [H2, 140, 'cw'], [OPEN, 90], [BURP + 200, 90], [BURP + 500, 10]]), s: function (g) { if (g > H1 && g < H1 + 120) return 0.5; if (g > H2 && g < H2 + 120) return 0.5; if (g > OPEN && g < GULP) return eo(clamp((g - OPEN) / 150, 0, 1)); if (g >= GULP && g < GULP + 60) return 0; if (g > BURP && g < BURP + 150) return 0.7; return 0; } });
    k.hit(H1 + 10, { dmg: 777, size: 3, kb: 4, stop: 70, star: 9, sparkCols: [COL.gold, COL.pale] }); M4.coins(c, H1 + 20, HX + 34, GY - 26, 6, 3, { base: 1000, v: 50 });
    k.hit(H2 + 10, { dmg: 777, size: 3, kb: 4, stop: 70, star: 9, sparkCols: [COL.gold, COL.pale] }); M4.coins(c, H2 + 20, HX + 34, GY - 26, 8, 5, { v: 50 });
    var tipX = function (g) { var st = ctx.wstate(g); return st ? M4.tip(A.mimic, st.x, st.y, st.ang, 21) : { x: HX + 40, y: GY - 34 }; };
    ctx.path(OPEN + 150, GULP + 40, function (g) { var q = ei(clamp((g - OPEN - 150) / (GULP - OPEN - 150), 0, 1)), tp = tipX(g); return { x: lerp(f.x, tp.x + 8, q), y: lerp(GY, tp.y + 30, q), rot: 0 }; });
    ctx.foePose(function (g) { return g > OPEN + 100 && g < GULP ? { anim: 'hurt_air', tick: 0, keep: 1 } : null; });
    M4.inkBeat(ctx, GULP, 140);
    k.hit(GULP, { dmg: 16384, size: 4, count: 300, countFrom: 1000, kb: 0, stop: 0, shake: 6, dir: 'xy', star: 0, sparks: 0, kill: 1, launch: [0, 0, 0], death: 'star', numDelay: 200 }); ctx.path(GULP, 5000, function () { var tp = tipX(GULP); return { x: tp.x + 8, y: tp.y + 30, rot: 0 }; });
    c.word(BURP + 10, 'BURP', { x: 160, y: 40, size: 40, col: COL.gold, sh: COL.redD, dur: 400 });
    M4.coins(c, BURP + 20, HX + 44, GY - 40, 30, 8, { v: 100, up: 220, gap: 14, stagger: 8 });
    ctx.key(100, H1 + 20, H2 + 20, OPEN + 120, OPEN + 300, GULP, GULP + 0.5, BURP + 60, BURP + 400); ctx.best = OPEN + 170; return ctx.finish(end);
  });

  /* 36 THE FRAME */
  M4.make({ id: 'frameblade', name: 'THE FRAME', rarity: 'calamity', kind: 'the screen\'s own border', idea: 'BREAKS THE FRAME: the brass border around the screen is part of the game; he leaps up, tears the top bar off and swings it as a sword down through the foe (the cut notches the bottom bar too); then slots it back with a clunk', port: 'easy and cheap: the border is 4 UI images; the torn bar = 1 image rotated about its end; it really does leave its place in the UI' }, A.framebar, function (ctx, k) {
    var f = ctx.f, c = ctx.c, JUMP = 260, TEAR = 520, DOWN = 760, SW = 980, HIT = SW + 70, BACK = HIT + 520, SLOT = BACK + 260;
    var end = k.seq([[JUMP, k.idle()], [TEAR - JUMP, function (g) { return B.hop(g, JUMP, 520, HX, 40, 96); }], [DOWN - TEAR, function (g) { return B.hop(g, JUMP, 520, HX, 40, 96); }], [SW - DOWN, k.pose('downslash', 0, 40)], [BACK - SW, k.pose('downslash', 4, 46)], [SLOT - BACK, k.pose('victory', 1, 46)], [300, function (g) { return B.hop(g, SLOT, 300, 46, HX, 10); }], [300, k.idle()]]);
    function torn(g) { return g >= TEAR && g < SLOT; }
    ctx.paint(function (X, g, t, layer) { if (layer !== 'top') return; var B2 = '#C98A1C', BL = '#FFE27A', BD = '#8A5A14';
      function bar(x, y, w, h, vert) { X.fillStyle = COL.ink; X.fillRect(x, y, w, h); X.fillStyle = B2; X.fillRect(x + 1, y + 1, w - 2, h - 2); X.fillStyle = BL; if (vert) X.fillRect(x + 1, y + 1, 1, h - 2); else X.fillRect(x + 1, y + 1, w - 2, 1); X.fillStyle = BD; if (vert) X.fillRect(x + w - 2, y + 1, 1, h - 2); else X.fillRect(x + 1, y + h - 2, w - 2, 1); X.fillStyle = COL.gold; for (var i = 6; i < (vert ? h : w) - 4; i += 24) { if (vert) X.fillRect(x + 2, y + i, 1, 1); else X.fillRect(x + i, y + 2, 1, 1); } }
      var sy = g > SLOT && g < SLOT + 160 ? (Math.floor((g - SLOT) / 33) & 1 ? 1 : -1) : 0;
      if (!torn(g)) bar(0, 0 + sy, W, 5); else if (g < TEAR + 120) { var q = (g - TEAR) / 120; bar(R(q * 40), R(q * 10), W, 5); }
      bar(0, 5, 5, H - 10, 1); bar(W - 5, 5, 5, H - 10, 1); bar(0, H - 5, W, 5);
      if (g >= HIT && g < SLOT + 400) { X.fillStyle = '#05030A'; X.fillRect(150, H - 5, 8, 5); X.fillStyle = COL.pale; X.fillRect(150, H - 6, 8, 1); }
      if (torn(g) && g >= TEAR) { X.fillStyle = '#05030A'; X.fillRect(0, 0, W, 2); } });
    M4.wpn(ctx, A.framebar, { smear: false, hide: function (g) { return g < TEAR + 120 || g >= SLOT; }, ang: K([[TEAR + 120, 90], [DOWN, 100], [SW - 40, 30, 'ccw'], [SW, 20], [HIT, 128, 'cw'], [BACK, 125], [SLOT - 100, 90]]) });
    c.word(TEAR + 20, 'RRIP', { x: 80, y: 30, size: 30, col: COL.gold, sh: '#8A5A14', dur: 300 });
    M4.inkBeat(ctx, HIT, 140);
    k.hit(HIT, { dmg: 51200, size: 4, count: 300, countFrom: 1000, kb: 0, stop: 0, shake: 9, dir: 'xy', star: 18, sparks: 16, kill: 1, death: 'split', numDelay: 220 }); f.death.inPlace = true; B.deathFx(c, f, HIT, 'split', { col: COL.gold });
    c.word(SLOT + 20, 'CLUNK', { x: 128, y: 34, size: 34, col: COL.gold, sh: '#8A5A14', dur: 320 });
    ctx.key(100, JUMP + 200, TEAR + 60, TEAR + 200, SW - 30, HIT, HIT + 0.5, HIT + 250, SLOT + 40); ctx.best = HIT - 30; return ctx.finish(end);
  });
})();
