/* P3 ENEMY ATTACKS: the items. Each item is one idea about an enemy hitting the captain, live: the captain auto-fights back (40-60 every 0.6 s),
   enemies have HP bars and die, waves refill. Item = { id, name, look ('safe'|'wild'), idea, cost, setup(w), spawn(w, wave), hooks... } */
(function () {
  'use strict';
  var K3 = window.P3K, E = window.DJ, COL = E.COL, R = Math.round, clamp = E.clamp, lerp = E.lerp, eo = E.eo, GY = K3.GY, W = K3.W, melee = K3.melee;
  var L = [];
  function reg(it) { L.push(it); }

  /* attack factories ---------------------------------------------------------------------------------------- */
  function swordAtk(dmg, wind, o) { o = o || {}; return { wind: wind, lunge: 16, hitAt: 60, strikeMs: 170, rec: 300, cd: o.cd || 1600, interruptible: !!o.inter, shiver: 1,
    onWind: function (w, f) { f.glint = w.t + wind - 160; }, strike: melee(dmg, { col: o.col }) }; }
  // a glint on the blade 160 ms before the hit (the readable "now")
  function glintFx(w, X, f) { if (f.st === 'wind' && f.glint && w.t > f.glint && w.t < f.glint + 120) { var x = R(f.x - 14), y = R(f.y - f.top + 6), a = w.t - f.glint, L2 = a < 60 ? 5 : 3; X.fillStyle = COL.ink; X.fillRect(x - L2 - 1, y - 1, 2 * L2 + 3, 3); X.fillRect(x - 1, y - L2 - 1, 3, 2 * L2 + 3); X.fillStyle = COL.white; X.fillRect(x - L2, y, 2 * L2 + 1, 1); X.fillRect(x, y - L2, 1, 2 * L2 + 1); } }
  function excl(X, x, y, col, big) { x = R(x); y = R(y); var s = big ? 2 : 1; X.fillStyle = COL.ink; X.fillRect(x - 1 - s, y - 1, 3 + 2 * s, 9 * s / 1 + 2); X.fillStyle = col || COL.red; X.fillRect(x - s, y, 1 + 2 * s, 5 * s); X.fillRect(x - s, y + 6 * s, 1 + 2 * s, 2 * s); }
  function chevron(X, x, y, col) { X.fillStyle = COL.ink; for (var i = 0; i < 5; i++) { X.fillRect(R(x + i) - 1, y - i - 1, 3, 3); X.fillRect(R(x + i) - 1, y + i - 1, 3, 3); } X.fillStyle = col; for (i = 0; i < 5; i++) { X.fillRect(R(x + i), y - i, 1, 1); X.fillRect(R(x + i), y + i, 1, 1); } }

  /* =================================================================================================== 1 CUTLASS */
  reg({ id: 'cutlass', name: 'CUTLASS SLASH', look: 'safe', seed: 11,
    idea: 'The baseline melee hit: a 0.5 s wind-up (raised blade, shiver, a white glint 160 ms before), a red crescent on the captain, LIGHT feedback (flinch 180 ms, 2 px push, red 25).',
    cost: 'low: one glint sprite, one crescent sprite, the hit pose',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_quarter', x: 112, hp: 220, atk: swordAtk(25, 500), cd0: 500 }); w.addFoe({ id: 'm1_brawler', x: 140, hp: 220, atk: swordAtk(25, 500), cd0: 1300 }); },
    drawOnFoe: glintFx });

  /* =================================================================================================== 2 CLUB */
  reg({ id: 'club', name: 'CLUB CRUSHER (ELITE)', look: 'safe', seed: 12,
    idea: 'An elite with guard: 0.8 s wind-up, the club rises, a dark club SHADOW grows on the captain\'s head; the blow is HEAVY (stagger, 6 px push, dust ring, 2 px shake, 40 ms stop, red edge).',
    cost: 'low: shadow sprite scaled, dust sheet, edge band',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_hatch', x: 114, hp: 900, tier: 'elite', guard: 150, cd0: 900, atk: { wind: 800, lunge: 14, hitAt: 70, strikeMs: 200, rec: 450, cd: 2100, shiver: 1,
      strike: function (w2, f) { w2.hurtHero(60, { from: f.x }); w2.ring(w2.hero.x - 6, GY, 4, 22, 320, COL.dust); w2.dust(w2.hero.x - 6, GY, 10); } } }); },
    drawOnFoe: function (w, X, f) { if (f.st !== 'wind') return; var u = clamp((w.t - f.sa) / f.sd, 0, 1), hr = w.hero, x = hr.x - 6, y = hr.y - K3.topOf(hr.h) - 4, rw = R(3 + 7 * u); X.fillStyle = 'rgba(10,6,20,0.55)'; X.fillRect(R(x - rw), y - 1, rw * 2, 3); if (u > 0.7) excl(X, f.x - 6, f.y - f.top - 16, COL.red); } });

  /* =================================================================================================== 3 THROWN */
  function knife(w, f, dmg, arc, dur) { var hr = w.hero; w.shoot({ x0: f.x - 12, y0: f.y - 26, x1: hr.x - 4, y1: hr.y - 22, dur: dur || 520, arc: arc || 26, spin: 1,
    draw: function (X, p, u, w2, x, y) { var an = u * 14; X.fillStyle = COL.ink; E.pline(X, x - Math.cos(an) * 5, y - Math.sin(an) * 5, x + Math.cos(an) * 5, y + Math.sin(an) * 5, 3); X.fillStyle = '#D8E0EA'; E.pline(X, x, y, x + Math.cos(an) * 5, y + Math.sin(an) * 5, 1); X.fillStyle = COL.woodL; E.pline(X, x, y, x - Math.cos(an) * 4, y - Math.sin(an) * 4, 1);
      X.fillStyle = 'rgba(10,6,20,0.5)'; var sw = R(2 + 6 * u); X.fillRect(R(lerp(p.x0, p.x1, u)) - sw, GY, sw * 2, 2); },
    hit: function (w2) { w2.hurtHero(dmg, { from: f.x }); w2.burst(w2.hero.x - 4, w2.hero.y - 22, [COL.pale, '#D8E0EA'], 5); } }); }
  reg({ id: 'thrown', name: 'KNIVES FROM THE BACK', look: 'safe', seed: 13,
    idea: 'Ranged foes behind a front blocker: the thrower cocks back 0.6 s, the knife spins on an arc, its SHADOW slides along the deck to his feet so you see where it lands. 20 dmg each.',
    cost: 'low: knife sprite x2 angles, shadow',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_brawler', x: 110, hp: 220, atk: swordAtk(25, 500), cd0: 1400 });
      [150, 178].forEach(function (x, i) { w.addFoe({ id: i ? 'm1_grunt' : 'm1_powder', x: x, hp: 160, cd0: 400 + i * 700, atk: { wind: 600, strikeMs: 160, rec: 300, cd: 1900, strike: function (w2, f) { knife(w2, f, 20); } } }); }); } });

  /* =================================================================================================== 4 SHOT */
  reg({ id: 'shot', name: 'SIGHTLINE SHOT', look: 'safe', seed: 14,
    idea: 'The gunner aims 1.0 s: a red dotted SIGHT LINE crawls from the muzzle to the captain\'s chest and blinks faster; BANG, tracer, 45. If the captain\'s hit lands during the aim, the line snaps: STOPPED.',
    cost: 'low: dot sprites along a line, muzzle flash, tracer',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_kelp', x: 112, hp: 220, atk: swordAtk(25, 500), cd0: 1800 });
      w.addFoe({ id: 'm1_gunner', x: 176, hp: 180, cd0: 300, atk: { wind: 1000, strikeMs: 140, rec: 500, cd: 2200, interruptible: true, interruptAny: true,
        strike: function (w2, f) { var hr = w2.hero; w2.fx.push({ kind: 'draw', t0: w2.t, life: 110, fn: function (X, a) { X.fillStyle = COL.gold; E.pline(X, f.x - 18, f.y - 28, hr.x - 2, hr.y - 22, a < 50 ? 2 : 1); X.fillStyle = COL.pale; E.disc(X, f.x - 20, f.y - 28, a < 50 ? 5 : 3, 1); } }); w2.hurtHero(45, { from: f.x }); w2.burst(hr.x - 2, hr.y - 22, [COL.gold, COL.pale, COL.orange], 7); } } }); },
    drawOnFoe: function (w, X, f) { if (f.st !== 'wind' || f.id !== 'm1_gunner') return; var hr = w.hero, u = clamp((w.t - f.sa) / f.sd, 0, 1), x0 = f.x - 18, y0 = f.y - 28, x1 = hr.x - 2, y1 = hr.y - 22, n = 26, shown = R(n * eo(Math.min(1, u * 1.6))), per = u > 0.75 ? 60 : u > 0.5 ? 120 : 1e9;
      if (Math.floor(w.t / per) & 1) return; for (var i = 0; i <= shown; i++) { if (i % 2) continue; var x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = COL.red; X.fillRect(R(x), R(y), 1, 1); }
      if (shown >= n) { X.fillStyle = COL.red; E.ring(X, x1, y1, 4, 1, 1, 1); X.fillRect(R(x1) - 6, R(y1), 13, 1); X.fillRect(R(x1), R(y1) - 6, 1, 13); } } });

  /* =================================================================================================== 5 CHARGE */
  reg({ id: 'charge', name: 'BULL CHARGE', look: 'safe', seed: 15,
    idea: 'The longest wind-up (1.2 s): the hulk backs off, paws the deck (dust), red CHEVRONS run along the deck toward the captain; the rush knocks him back 26 px; he slides, then WALKS BACK to his spot. The charger is dizzy after: OPEN, free hits.',
    cost: 'low: chevron sprite, dust; the walk-back is a tween',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_barnacle', x: 126, hp: 700, tier: 'elite', cd0: 700, atk: { wind: 1200, strikeMs: 260, hitAt: 150, rec: 200, cd: 2600, shiver: 1,
      windTick: function (w2, f, a) { f.x = f.home + R(10 * eo(Math.min(1, a / 400))); if ((a % 300) < 17) w2.dust(f.x - 2, GY, 3, 1); },
      strike: function (w2, f) { w2.hurtHero(80, { from: f.x, kb: 26 }); w2.dust(w2.hero.x - 6, GY, 12, -1); w2.later(260, function () { if (!f.dead) { f.stunT = w2.t + 1300; w2.say('OPEN', f.x, f.y - f.top - 16, COL.gold, 46); w2.ev('special', 'open'); } }); } } });
      w.addFoe({ id: 'm1_tin', x: 172, hp: 220, cd0: 2000, atk: swordAtk(25, 500) }); },
    tick: function (w) { w.foes.forEach(function (f) { if (f.id === 'm1_barnacle' && f.st === 'strike') { var a = w.t - f.sa; f.x = lerp(f.home + 10, w.hero.x + 20, eo(clamp(a / 150, 0, 1))); if (a > 150 && a % 50 < 17) w.dust(f.x, GY, 2, 1); } if (f.id === 'm1_barnacle' && f.st === 'recover') f.x = lerp(f.x, f.home, 0.06); }); },
    drawBack: function (w, X) { w.foes.forEach(function (f) { if (f.id !== 'm1_barnacle' || f.st !== 'wind') return; var u = (w.t - f.sa) / f.sd, n = 5, x0 = w.hero.x + 8, x1 = f.x - 22; for (var i = 0; i < n; i++) { var lit = (u * 2.5 * n - i) % n; if (lit < 0 || lit > 2.2) continue; chevron(X, lerp(x0, x1, i / (n - 1)), GY + 1, u > 0.7 ? COL.red : '#FF8070'); } }); } });

  /* =================================================================================================== 6 BOMB */
  reg({ id: 'bomb', name: 'FUSE BOMB', look: 'safe', seed: 16, merge: 0,
    idea: 'A bomb ROLLS to his feet with a burning fuse and a 3-2-1 above it. BOOM: 120 to the captain (HEAVY: soot-black for 1 s, coughing smoke) AND to any enemy beside him: the blast kills its own fodder.',
    cost: 'low: bomb 2 frames, digit sprites, blast sheet; the soot tint needs a pre-made dark copy of the hero frames (COMMON 12)',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'urchin', x: 104, hp: 60, tier: 'fodder', cd0: 1200, atk: swordAtk(8, 300) }); w.addFoe({ id: 'm1_cuckoo', x: 124, hp: 60, tier: 'fodder', cd0: 1700, atk: swordAtk(8, 300) });
      w.addFoe({ id: 'm1_powder', x: 180, hp: 200, cd0: 400, atk: { wind: 500, strikeMs: 140, rec: 400, cd: 4200, strike: function (w2, f) { var hr = w2.hero, b = { x: f.x - 14, t0: w2.t, at: hr.x + 20 }; w2.bombs = w2.bombs || []; w2.bombs.push(b); } } }); },
    tick: function (w) { (w.bombs || []).forEach(function (b) { var a = w.t - b.t0; if (a < 700) b.x = lerp(b.x, b.at, 0.06); if (a > 2100 && !b.done) { b.done = true; var hr = w.hero; w.hurtHero(120, { from: b.x, soot: 1000, tier: 'heavy', kb: 8 }); w.burst(b.x, GY - 4, [COL.fire, COL.orange, COL.gold, COL.smoke], 22, 140); w.boom(b.x, GY - 8, 13); w.ring(b.x, GY - 2, 4, 30, 380, COL.fire);
      w.foes.forEach(function (f) { if (!f.dead && Math.abs(f.x - b.x) < 34) w.hurtFoe(f, 120, { col: COL.fire, sh: COL.redD }); }); w.fx.push({ kind: 'draw', t0: w.t, life: 1000, fn: function (X, a2) { X.fillStyle = COL.smokeL; for (var i = 0; i < 3; i++) { var yy = hr.y - 30 - ((a2 / 8 + i * 12) % 30); X.fillRect(R(hr.x - 6 + Math.sin(a2 / 120 + i) * 3), R(yy), 3, 2); } } }); } }); w.bombs = (w.bombs || []).filter(function (b) { return !b.done; }); },
    drawFront: function (w, X) { (w.bombs || []).forEach(function (b) { var a = w.t - b.t0, x = R(b.x), y = GY - 4, left = 3 - Math.floor((a - 600) / 500); X.fillStyle = COL.ink; E.disc(X, x, y, 5, 1); X.fillStyle = '#2E2A36'; E.disc(X, x, y, 4, 1); X.fillStyle = '#5A5068'; X.fillRect(x - 2, y - 3, 2, 2);
      var fl = clamp(1 - a / 2100, 0, 1); X.fillStyle = COL.dust; X.fillRect(x + 1, y - 5 - R(4 * fl), 1, R(4 * fl) + 1); X.fillStyle = (Math.floor(a / 60) & 1) ? COL.gold : COL.white; X.fillRect(x, y - 6 - R(4 * fl), 3, 2);
      if (a > 600 && left >= 1 && left <= 3) E.digits(X, String(left), x + 4, y - 34, 3, left === 1 ? COL.red : COL.gold, left === 1 ? COL.redD : COL.orange, true); }); } });

  /* =================================================================================================== 7 GRAB */
  reg({ id: 'grab', name: 'NET AND DRAG', look: 'wild', seed: 17, merge: 600,
    idea: 'A GRAB: the netter throws, the net wraps the captain, he cannot swing; 4 squeezes of 12 count up as ONE number (x4); he breaks out with a spin cut (FREE) that crits the netter. The danger is lost time, not just HP.',
    cost: 'medium: net overlay 2 frames, rope line, struggle wiggle',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_netter', x: 140, hp: 320, cd0: 600, atk: { wind: 700, strikeMs: 200, rec: 300, cd: 3600, shiver: 1,
      strike: function (w2, f) { var hr = w2.hero; w2.shoot({ x0: f.x - 14, y0: f.y - 34, x1: hr.x - 6, y1: hr.y - 30, dur: 260, arc: 10, draw: function (X, p, u, w3, x, y) { X.fillStyle = '#C9A87C'; for (var i = -4; i <= 4; i += 2) { E.pline(X, x - 8, y + i, x + 8, y + i, 1); E.pline(X, x + i, y - 6, x + i, y + 6, 1); } },
        hit: function (w3) { hr.st = 'grab'; hr.sa = w3.t; hr.grabbed = f; hr.swing = null; w3.say('GRABBED', hr.x, hr.y - 54, COL.red, 40); w3.ev('special', 'grab'); for (var i = 0; i < 4; i++) w3.later(250 + i * 260, function () { if (hr.st === 'grab') w3.hurtHero(12, { from: f.x, noFlinch: true, merge: 600, tier: 'light' }); }); w3.later(1300, function () { if (hr.st !== 'grab') return; hr.st = 'idle'; hr.grabbed = null; w3.say('FREE', hr.x, hr.y - 54, COL.cyanL, 50); w3.burst(hr.x - 6, hr.y - 20, ['#C9A87C', COL.cyanL], 12); if (!f.dead) w3.hurtFoe(f, 110, { crit: true }); }); } }); } } }); },
    drawFront: function (w, X) { var hr = w.hero; if (hr.st !== 'grab') return; var f = hr.grabbed, x = R(hr.x - 6), y = hr.y - 40; X.fillStyle = COL.ink; for (var i = 0; i < 6; i++) { E.pline(X, x - 10, y + i * 7, x + 10, y + i * 7 + 2, 1); } X.fillStyle = '#C9A87C'; for (i = -8; i <= 8; i += 4) E.pline(X, x + i, y - 2, x + i + 2, y + 38, 1); for (i = 0; i < 6; i++) E.pline(X, x - 10, y + i * 7 + 1, x + 10, y + i * 7 + 3, 1);
      if (f && !f.dead) { X.fillStyle = COL.dustD; E.pline(X, x + 8, y + 10, f.x - 14, f.y - 30, 1); }
      var u = clamp((w.t - hr.sa) / 1300, 0, 1); K3.bar(X, x - 10, y - 6, 20, 2, u, 1, u, COL.cyanL, COL.cyanD); } });

  /* =================================================================================================== 8 BOSS SLAM */
  reg({ id: 'slam', name: 'BOSS SLAM', look: 'safe', seed: 18, gap: 1500,
    idea: 'The boss telegraph: 1.5 s, a RED ZONE fills the deck under the captain from the edges in, the screen dims; SLAM: 120 ms stop, 5 px shake, cracks, 250 (CRUSH): he is thrown, lies, gets up (1.3 s). Between slams, a 40 swipe.',
    cost: 'medium: zone stripes, crack decal, dim layer, the knock-down poses',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'brasswick', boss: true, x: 176, hp: 6000, tier: 'boss', enter: 'here', cd0: 900, atk: {
      pick: function (w2, f) { f.seq++; return f.seq % 2 ? SLAM : SWIPE; } } }); },
    drawBack: function (w, X) { w.foes.forEach(function (f) { if (f.st !== 'wind' || f.cur !== SLAM) return; var u = clamp((w.t - f.sa) / f.sd, 0, 1), x0 = w.hero.x - 32, x1 = w.hero.x + 22, hw = (x1 - x0) / 2, cx = x0 + hw, fill = R(hw * eo(u));
      X.fillStyle = u > 0.8 && (Math.floor(w.t / 60) & 1) ? '#FF8070' : '#E8402C'; X.fillRect(R(x0), GY - 4, R(x1 - x0), 1); X.fillRect(R(x0), GY + 3, R(x1 - x0), 1); X.fillRect(R(x0), GY - 4, 1, 8); X.fillRect(R(x1), GY - 4, 1, 8);
      X.fillStyle = '#B8302A'; X.fillRect(R(x0), GY - 3, fill, 6); X.fillRect(R(x1) - fill, GY - 3, fill, 6); }); },
    drawTop: function (w, X) { var f = w.foes.filter(function (q) { return q.tier === 'boss'; })[0]; if (!f) return; var x = 58, y = 24, bw = 140; K3.bar(X, x, y, bw, 5, f.hp, f.max, f.ghost, '#E8402C', '#7A1622'); X.fillStyle = COL.ink; for (var i = 1; i < 4; i++) X.fillRect(x + R(bw * i / 4), y, 1, 5);
      if (f.st === 'wind' && f.cur === SLAM) { var u = (w.t - f.sa) / f.sd; X.fillStyle = 'rgba(6,4,14,' + (0.28 * Math.min(1, u * 2)).toFixed(2) + ')'; X.fillRect(0, 30, W, 114 - 18); } },
    drawHud: function (w, D) { var f = w.foes.filter(function (q) { return q.tier === 'boss'; })[0]; if (f) K3.word(D, 'BRASSWICK', 640, 82, 44, COL.gold); } });
  var SWIPE = { wind: 600, strikeMs: 200, rec: 400, cd: 1400, shiver: 1, strike: function (w, f) { w.slashFx(w.hero.x + 2, w.hero.y - 26, -1, COL.red, true); w.hurtHero(40, { from: f.x }); } };
  var SLAM = { wind: 1500, strikeMs: 300, hitAt: 40, rec: 700, cd: 1600, strike: function (w, f) { var hr = w.hero, x = hr.x - 6;
    if (Math.abs(hr.x - hr.base) < 40) w.hurtHero(250, { from: f.x, kbV: -70, word: null }); w.ring(x, GY + 2, 6, 44, 420, COL.dust); w.dust(x, GY, 20); w.burst(x, GY, [COL.red, COL.orange, COL.pale], 12, 160);
    w.mark({ end: w.t + 1600, draw: function (X, a) { if (a > 1300 && (Math.floor(a / 50) & 1)) return; X.fillStyle = COL.ink; E.pline(X, x - 24, GY + 4, x - 8, GY + 8, 1); E.pline(X, x - 8, GY + 8, x + 6, GY + 3, 1); E.pline(X, x + 6, GY + 3, x + 22, GY + 9, 1); E.pline(X, x - 8, GY + 8, x - 12, GY + 14, 1); E.pline(X, x + 6, GY + 3, x + 10, GY + 13, 1); } }); } };

  /* =================================================================================================== 9 VOLLEY */
  reg({ id: 'volley', name: 'ARROW RAIN', look: 'wild', seed: 19, merge: 500,
    idea: 'Four shooters aim up together; 12 red pips land on the deck around him one by one (where the rain will fall); the rain: every arrow in his pips hits for 7, all counted as ONE number with x9; the rest stick in the deck.',
    cost: 'medium: 12 arrow sprites, pip sprite; the count-up number',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { [118, 150, 182, 212].forEach(function (x, i) { w.addFoe({ id: i & 1 ? 'm1_grunt' : 'm1_gunner', x: x, hp: 140, cd0: 1e9 }); }); w.volleyAt = w.t + 900; },
    tick: function (w) { var al = w.alive(); if (!al.length) return; if (w.volleyAt && w.t >= w.volleyAt) { w.volleyAt = null; w.vol = { t0: w.t, pips: [] }; for (var i = 0; i < 12; i++) w.vol.pips.push({ x: w.hero.x - 6 + (w.rnd() - 0.5) * 50, at: 120 + i * 70 }); al.forEach(function (f) { f.st = 'wind'; f.sa = w.t; f.sd = 1300; f.cur = { wind: 1300, cd: 1e9, strike: function () { } }; }); }
      var v = w.vol; if (!v) return; var a = w.t - v.t0; v.pips.forEach(function (p, i) { if (!p.hit && a > 1300 + i * 40) { p.hit = true; if (Math.abs(p.x - (w.hero.x - 6)) < 10) w.hurtHero(7, { from: 200, merge: 500, noFlinch: i % 3 !== 0, tier: 'light' }); else w.dust(p.x, GY, 2); } });
      if (a > 2600) { w.vol = null; w.volleyAt = w.t + 2600; } },
    drawFront: function (w, X) { var v = w.vol; if (!v) return; var a = w.t - v.t0; v.pips.forEach(function (p, i) { var x = R(p.x); if (a > p.at && a < 1300 + i * 40) { X.fillStyle = COL.ink; X.fillRect(x - 2, GY + 3, 5, 3); X.fillStyle = (Math.floor(a / 80) & 1) ? '#FF8070' : COL.red; X.fillRect(x - 1, GY + 4, 3, 1); }
      var fa = a - (1300 + i * 40) + 180; if (fa > 0 && fa < 180) { var y = lerp(20, GY - 4, fa / 180), xx = x + (180 - fa) * 0.12; X.fillStyle = COL.ink; E.pline(X, xx + 3, y - 9, xx, y, 3); X.fillStyle = '#D8C8A0'; E.pline(X, xx + 3, y - 9, xx, y, 1); X.fillStyle = COL.red; X.fillRect(R(xx + 2), R(y - 9), 2, 2); }
      if (fa >= 180 && a < 2500) { X.fillStyle = COL.ink; X.fillRect(x, GY - 6, 1, 6); X.fillStyle = '#D8C8A0'; X.fillRect(x + 1, GY - 6, 1, 5); X.fillStyle = COL.red; X.fillRect(x, GY - 8, 2, 2); } }); } });

  /* =================================================================================================== 10 LADDER */
  reg({ id: 'ladder', name: 'THE FEEDBACK LADDER', look: 'safe', seed: 20, passive: true, noWaveHeal: true,
    idea: 'One rule for every hit, by size: 8 CHIP (tiny, no flinch) . 25 LIGHT (flinch) . 60 HEAVY (stagger, shake 2, red edge, plate) . 250 CRUSH (knock-down, shake 5, 120 ms stop, dark-red frame). The same brawler hits four ways in a cycle.',
    cost: 'none: it is the rule the other items use (one function, hurtHero)',
    setup: function (w) { var it = this; var f = w.addFoe({ id: 'm1_brawler', x: 106, hp: 9999, enter: 'here', cd0: 600, atk: { pick: function (w2, f2) { var d = [8, 25, 60, 250][f2.seq++ % 4]; return { wind: d >= 250 ? 1000 : 500, lunge: 6, strikeMs: 180, rec: 300, cd: 900, d: d, strike: function (w3, f3) { w3.slashFx(w3.hero.x + 2, w3.hero.y - 22, -1, COL.red, d >= 60); w3.hurtHero(d, { from: f3.x, label: d }); w3.lastTier = K3.tierOf(d); w3.lastTierT = w3.t; } }; } } }); },
    spawn: function () { },
    drawHud: function (w, D) { if (!w.lastTier || w.t - w.lastTierT > 1100) return; var c = { chip: '#C9D6F0', light: '#FF8070', heavy: '#E8402C', crush: '#FF2E63' }[w.lastTier]; K3.word(D, w.lastTier.toUpperCase(), 640, 140, 64, c); } });

  /* =================================================================================================== 11 HORDE */
  reg({ id: 'horde', name: 'TEN NIBBLERS', look: 'wild', seed: 21, merge: 450,
    idea: 'Ten fodder (60 HP, 8 dmg) in two rows. Each bite is CHIP, so no flinch spam (one flinch per 260 ms at most); all bites inside 0.45 s add into ONE red number by his head with x6. The crowd is danger by sum, not by any one hit.',
    cost: 'low: the merge rule; 10 small bars',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { var ids = ['urchin', 'm1_tin', 'm1_grunt', 'm1_kelp', 'm1_cuckoo']; for (var i = 0; i < 10; i++) w.addFoe({ id: ids[i % 5], x: 100 + i * 12, y: i & 1 ? GY + 7 : GY - 1, hp: 60, tier: 'fodder', speed: 90 + i * 6, cd0: 300 + i * 170, atk: { wind: 300, lunge: 200, strikeMs: 140, hitAt: 70, rec: 200, cd: 1300,
      strike: function (w2, f) { if (Math.abs(f.x - w2.hero.x) < 40) { w2.hurtHero(8, { from: f.x, merge: 450 }); } } } }); },
    target: function (w) { var a = w.alive().filter(function (f) { return f.st !== 'walk'; }); a.sort(function (p, q) { return p.x - q.x; }); return a[0] || null; } });

  /* =================================================================================================== 12 SWING TIMERS */
  reg({ id: 'atb', name: 'SWING TIMERS', look: 'wild', seed: 22,
    idea: 'Every enemy carries a small ORANGE timer under its HP bar that fills; full = it strikes. The next one to hit gets a red !. You can read the order of the next three blows like a turn queue; the captain\'s own blue timer fills too.',
    cost: 'low: one more 1 px bar per figure',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { [110, 140, 170].forEach(function (x, i) { w.addFoe({ id: ['m1_quarter', 'm1_dancer', 'm1_hatch'][i], x: x, hp: [220, 220, 500][i], tier: i === 2 ? 'elite' : 'regular', cd0: 800 + i * 900, atk: swordAtk([25, 25, 50][i], 400, { cd: [1700, 2300, 3100][i] }) }); w.foes[w.foes.length - 1].cdMax = [1700, 2300, 3100][i]; }); },
    drawFoeHud: function (w, X, f, by) { if (f.st === 'walk') return; var bw = f.tier === 'elite' ? 26 : 18, max = f.cdMax || 1700, u = f.st === 'idle' ? 1 - clamp(f.cd / max, 0, 1) : 1; X.fillStyle = COL.ink; X.fillRect(R(f.x - 6 - bw / 2) - 1, by + 3, bw + 2, 3); X.fillStyle = f.st === 'idle' ? COL.orange : COL.white; X.fillRect(R(f.x - 6 - bw / 2), by + 4, R(bw * u), 1);
      var nx = w.alive().filter(function (q) { return q.st === 'idle'; }).sort(function (p, q) { return p.cd - q.cd; })[0]; if (nx === f || f.st === 'wind') excl(X, f.x - 6, by - 12, COL.red, f.st === 'wind'); },
    drawHeroHud: function (w, X, y) { var hr = w.hero, u = 1 - clamp(hr.atkCd / K3.KN.heroEvery, 0, 1); X.fillStyle = COL.ink; X.fillRect(R(hr.x - 17) - 1, y + 3, 24, 3); X.fillStyle = COL.cyan; X.fillRect(R(hr.x - 17), y + 4, R(22 * u), 1); } });

  /* =================================================================================================== 13 FLANK */
  reg({ id: 'flank', name: 'BEHIND YOU', look: 'wild', seed: 23,
    idea: 'A thief VAULTS over the captain and stabs from behind: a red arrow + ! at the LEFT screen edge 0.6 s before he lands; 35 from behind, the number pops on his back side; he turns round (flip) and fights him there, then turns back.',
    cost: 'low: edge arrow sprite, a flip of the hero',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_brawler', x: 112, hp: 220, atk: swordAtk(25, 500), cd0: 1200 });
      var th = w.addFoe({ id: 'm1_swinger', x: 160, hp: 200, cd0: 600, tag: 'thief', atk: { wind: 900, strikeMs: 500, hitAt: 420, rec: 400, cd: 2400,
        onWind: function (w2, f) { f.from = f.x; },
        strike: function (w2, f) { w2.hurtHero(35, { from: w2.hero.x - 30, tier: 'heavy', word: null }); w2.hero.flip = true; } } }); },
    tick: function (w) { w.foes.forEach(function (f) { if (f.tag !== 'thief' || f.dead) return; if (f.st === 'strike') { var a = clamp((w.t - f.sa) / 420, 0, 1), tx = w.hero.base - 24; f.x = lerp(f.from, tx, a); f.y = GY - R(Math.sin(a * Math.PI) * 40); f.flip = a < 0.5; if (a >= 1) { f.home = tx; f.y = GY; f.flip = false; } } }); },
    target: function (w) { var th = w.alive().filter(function (f) { return f.tag === 'thief' && f.home < w.hero.x; })[0]; return th || w.front(); },
    onKill: function (w, f) { if (f.tag === 'thief') w.hero.flip = false; },
    drawHud: function (w, D) { w.foes.forEach(function (f) { if (f.tag === 'thief' && !f.dead && f.st === 'wind' && w.t - f.sa > 300 && (Math.floor(w.t / 100) & 1)) { D.fillStyle = COL.ink; D.fillRect(10, 300, 70, 120); D.fillStyle = COL.red; D.beginPath(); D.moveTo(18, 360); D.lineTo(58, 316); D.lineTo(58, 404); D.fill(); K3.word(D, '!', 68, 360, 90, COL.red); } }); } });

  /* =================================================================================================== 14 ANCHOR */
  reg({ id: 'anchor', name: 'ANCHOR HOOK', look: 'wild', seed: 24,
    idea: 'Position as damage: the widow throws her anchor (a shadow marks where), 50 on landing, then the chain YANKS the captain 30 px forward into two brawlers who get free hits; he fights his way out and walks back.',
    cost: 'medium: anchor sprite, chain links (10-20 labels), the pull tween',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_brawler', x: 128, hp: 220, atk: swordAtk(25, 450), cd0: 2400 }); w.addFoe({ id: 'm1_kelp', x: 146, hp: 220, atk: swordAtk(25, 450), cd0: 3000 });
      w.addFoe({ id: 'm1_anchor', x: 196, hp: 300, cd0: 500, tag: 'anchor', atk: { wind: 800, strikeMs: 140, rec: 1400, cd: 3600,
        strike: function (w2, f) { var hr = w2.hero; w2.shoot({ x0: f.x - 14, y0: f.y - 30, x1: hr.x - 4, y1: hr.y - 14, dur: 420, arc: 30, f: f, draw: anchorDraw, hit: function (w3) { w3.hurtHero(50, { from: f.x }); w3.dust(hr.x - 4, GY, 8); w3.pull = { t0: w3.t + 150, f: f }; w3.ev('special', 'pull'); } }); } } }); },
    tick: function (w) { var p = w.pull, hr = w.hero; if (!p) return; var a = w.t - p.t0; if (a > 0 && a < 260) { hr.ox = lerp(0, 30, eo(a / 260)); hr.st = 'stagger'; hr.sa = w.t; hr.sd = 100; } if (a >= 260) { w.pull = null; w.alive().forEach(function (f) { if (f.tag !== 'anchor' && f.st === 'idle') f.cd = Math.min(f.cd, 150); }); } },
    drawFront: function (w, X) { var p = w.pull; if (!p || p.f.dead) return; var hr = w.hero; X.fillStyle = '#9AA6B8'; for (var i = 0; i < 12; i++) { var q = i / 11; X.fillRect(R(lerp(hr.x - 2, p.f.x - 14, q)), R(lerp(hr.y - 18, p.f.y - 30, q)), 2, 1); } } });
  function anchorDraw(X, p, u, w, x, y) { x = R(x); y = R(y); X.fillStyle = '#9AA6B8'; for (var i = 0; i < 10; i++) { var q = i / 10; X.fillRect(R(lerp(p.x0, x, q)), R(lerp(p.y0, y, q) - Math.sin(q * Math.PI) * 6), 1, 1); }
    X.fillStyle = COL.ink; X.fillRect(x - 1, y - 6, 3, 12); X.fillRect(x - 6, y + 3, 13, 3); X.fillStyle = '#5A6070'; X.fillRect(x, y - 5, 1, 10); X.fillRect(x - 5, y + 4, 11, 1); X.fillRect(x - 3, y - 4, 7, 1); X.fillStyle = 'rgba(10,6,20,0.5)'; X.fillRect(R(lerp(p.x0, p.x1, u)) - 5, GY, 10, 2); }

  /* =================================================================================================== 15 CANNON */
  reg({ id: 'cannon', name: 'THEIR SHIP FIRES', look: 'wild', seed: 25, gap: 700,
    idea: 'The world attacks: the enemy ship on the horizon flashes, a red X blinks on the deck where the ball will land (on the captain), the ball grows as it falls; BOOM 150 to everyone in the blast, their own boarders too (friendly fire kills them and pays).',
    cost: 'medium: ship sprite, ball at 3 sizes, X decal, blast sheet',
    setup: function (w) { this.spawn(w); w.cannonAt = 600; },
    spawn: function (w) { [112, 130, 150].forEach(function (x, i) { w.addFoe({ id: ['m1_brawler', 'm1_powder', 'urchin'][i], x: x, hp: i === 2 ? 60 : 220, tier: i === 2 ? 'fodder' : 'regular', atk: swordAtk(i === 2 ? 8 : 25, 500), cd0: 900 + i * 500 }); }); },
    tick: function (w) { if (w.t >= w.cannonAt && !w.ball) { w.ball = { t0: w.t, x: w.hero.x + 14 }; w.cannonAt = w.t + 4200; }
      var b = w.ball; if (b && w.t - b.t0 > 1500 && !b.done) { b.done = true; var hr = w.hero; if (Math.abs(hr.x - 6 - b.x) < 28) w.hurtHero(150, { from: b.x + 10 }); w.boom(b.x, GY - 10, 16); w.foes.forEach(function (f) { if (!f.dead && Math.abs(f.x - 6 - b.x) < 30) w.hurtFoe(f, 150, { col: COL.fire, sh: COL.redD, kb: 8 }); }); w.burst(b.x, GY - 4, [COL.fire, COL.orange, COL.pale, COL.smoke], 26, 160); w.ring(b.x, GY - 2, 6, 40, 420, COL.fire); w.shake(4, 260); }
      if (b && w.t - b.t0 > 1800) w.ball = null; },
    drawBack: function (w, X) { var sx = 205, sy = 86, fl = w.ball && w.t - w.ball.t0 < 120; X.fillStyle = '#0C0E2A'; for (var i = -16; i <= 16; i++) { var hh = Math.abs(i) > 12 ? 7 - (Math.abs(i) - 12) : 7; X.fillRect(sx + i, sy - hh, 1, hh); } X.fillRect(sx - 1, sy - 30, 2, 24); X.fillStyle = '#2A2E5A'; X.fillRect(sx + 2, sy - 27, 8, 14); X.fillRect(sx - 9, sy - 24, 7, 11); X.fillStyle = COL.red; X.fillRect(sx, sy - 32, 5, 2);
      if (fl) { X.fillStyle = COL.pale; E.disc(X, sx - 14, sy - 4, 4, 1); X.fillStyle = COL.smokeL; E.disc(X, sx - 18, sy - 8, 3, 1); } },
    drawFront: function (w, X) { var b = w.ball; if (!b) return; var a = w.t - b.t0, x = R(b.x);
      if (a < 1500) { var bl = a > 1000 ? 60 : 140; if (Math.floor(a / bl) & 1) { X.fillStyle = COL.ink; E.pline(X, x - 8, GY - 4, x + 8, GY + 2, 4); E.pline(X, x + 8, GY - 4, x - 8, GY + 2, 4); X.fillStyle = COL.red; E.pline(X, x - 7, GY - 3, x + 7, GY + 1, 2); E.pline(X, x + 7, GY - 3, x - 7, GY + 1, 2); }
        var u = a / 1500, bx = lerp(190, x, u), by = lerp(70, GY - 4, u) - Math.sin(u * Math.PI) * 60, r = R(1 + 4 * u); X.fillStyle = COL.ink; E.disc(X, bx, by, r + 1, 1); X.fillStyle = '#2E2A36'; E.disc(X, bx, by, r, 1); X.fillStyle = COL.fire; X.fillRect(R(bx) - 1, R(by) - 1, 1, 1);
        X.fillStyle = 'rgba(10,6,20,0.5)'; var sw = R(2 + 8 * u); X.fillRect(x - sw, GY, sw * 2, 2); } } });

  /* =================================================================================================== 16 STRING */
  reg({ id: 'string', name: 'THREE-HIT STRING', look: 'safe', seed: 26, merge: 500,
    idea: 'A fencer\'s combo: one 0.6 s wind-up, then 12-12-30 at 150 ms; the three numbers are ONE number counting up (x3) and only the last hit pushes him back. Teaches: the combo is one event, not three.',
    cost: 'low: count-up number',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_dancer', x: 114, hp: 260, cd0: 600, atk: { wind: 600, lunge: 14, strikeMs: 480, hitAt: 40, rec: 400, cd: 2000, shiver: 1,
      strike: function (w2, f) { [0, 150, 300].forEach(function (d, i) { w2.later(d, function () { if (f.dead) return; w2.slashFx(w2.hero.x + 2, w2.hero.y - 18 - i * 6, i & 1 ? 1 : -1, i === 2 ? COL.orange : COL.red, i === 2); w2.hurtHero(i === 2 ? 30 : 12, { from: f.x, merge: 500, noFlinch: i < 2, kb: i === 2 ? 8 : 1, tier: i === 2 ? 'light' : 'chip' }); }); }); } } });
      w.addFoe({ id: 'm1_kelp', x: 150, hp: 220, cd0: 2600, atk: swordAtk(25, 500) }); },
    drawOnFoe: glintFx });

  /* =================================================================================================== 17 SHOCK */
  reg({ id: 'shock', name: 'EEL LASH', look: 'wild', seed: 27,
    idea: 'Reach + element: the eel\'s whip lies out to the captain; SPARKS crawl up it for 0.9 s (the fuse you watch); jolt: yellow zig-zags over him (never a white body), a YELLOW number (element colour), stunned 0.6 s with circling stars.',
    cost: 'medium: whip as 12 segment labels, spark sprite, zig-zag 2 frames, stars',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { w.addFoe({ id: 'm1_eel', x: 150, hp: 260, cd0: 500, tag: 'eel', atk: { wind: 900, strikeMs: 200, rec: 500, cd: 2400,
      strike: function (w2, f) { var hr = w2.hero; w2.hurtHero(45, { from: f.x, col: COL.gold, sh: COL.orange, stun: 600 }); w2.fx.push({ kind: 'draw', t0: w2.t, life: 320, fn: function (X, a) { var x = hr.x - 6, r = E.rng(Math.floor(a / 50) + 3); X.fillStyle = (Math.floor(a / 50) & 1) ? COL.gold : COL.pale; for (var k = 0; k < 4; k++) { var x0 = x - 10 + r() * 20, y0 = hr.y - 44; for (var s = 0; s < 5; s++) { var x1 = x0 + (r() - 0.5) * 10, y1 = y0 + 9; E.pline(X, x0, y0, x1, y1, 1); x0 = x1; y0 = y1; } } } }); } } });
      w.addFoe({ id: 'm1_grunt', x: 116, hp: 220, cd0: 1600, atk: swordAtk(25, 500) }); },
    drawFront: function (w, X) { w.foes.forEach(function (f) { if (f.tag !== 'eel' || f.dead || (f.st !== 'wind' && f.st !== 'strike')) return; var hr = w.hero, x0 = f.x - 16, y0 = f.y - 26, x1 = hr.x + 2, y1 = hr.y - 14, n = 14, u = f.st === 'wind' ? (w.t - f.sa) / f.sd : 1;
      for (var i = 0; i <= n; i++) { var q = i / n, x = lerp(x0, x1, q), y = lerp(y0, y1, q) + Math.sin(q * 9 + w.t / 90) * 2; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = '#2E6A5A'; X.fillRect(R(x), R(y), 1, 1); }
      for (i = 0; i < 3; i++) { var qq = 1 - ((u * 1.4 + i * 0.12) % 1), xs = lerp(x0, x1, qq), ys = lerp(y0, y1, qq) + Math.sin(qq * 9 + w.t / 90) * 2; X.fillStyle = COL.gold; X.fillRect(R(xs) - 1, R(ys) - 2, 3, 3); X.fillStyle = COL.pale; X.fillRect(R(xs), R(ys) - 1, 1, 1); } }); } });

  /* =================================================================================================== 18 INTENT */
  reg({ id: 'intent', name: 'INTENT NUMBERS', look: 'wild', seed: 28,
    idea: 'Every enemy SHOWS what it is about to deal: a red number over its head while it winds up (25, 60), and the captain\'s bars show the predicted loss as a blinking dark chunk before it lands. Danger is read as maths, like a card game.',
    cost: 'low: one number per foe + a preview chunk on two bars',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { [[110, 'm1_brawler', 25, 600], [136, 'm1_hatch', 60, 900], [170, 'm1_gunner', 45, 1000]].forEach(function (q, i) { var f = w.addFoe({ id: q[1], x: q[0], hp: i === 1 ? 600 : 220, tier: i === 1 ? 'elite' : 'regular', cd0: 600 + i * 800, atk: swordAtk(q[2], q[3], { cd: 2200 + i * 400 }) }); f.intent = q[2]; if (i === 2) { f.atk.lunge = 0; } }); },
    drawFoeHud: function (w, X, f, by) { if (f.st !== 'wind') return; var u = (w.t - f.sa) / f.sd; E.digits(X, String(f.intent), f.x - 6, by - 14, u > 0.7 ? 3 : 2, COL.red, COL.redD, true); },
    drawHeroHud: function (w, X, y) { var inc = 0; w.alive().forEach(function (f) { if (f.st === 'wind') inc += f.intent || 0; }); if (!inc || (Math.floor(w.t / 120) & 1)) return; var hr = w.hero, a = clamp((hr.hp - inc) / hr.max, 0, 1), b = hr.hp / hr.max; X.fillStyle = '#7A1622'; X.fillRect(R(hr.x - 17 + 22 * a), y, Math.max(1, R(22 * (b - a))), 2); X.fillRect(R(5 + 50 * a), 132, Math.max(1, R(50 * (b - a))), 6); E.digits(X, String(inc), 98, 132, 1, '#FF8070', null, false); } });

  /* =================================================================================================== 19 RED WIND-UP (enemy crit) */
  reg({ id: 'redwind', name: 'RED WIND-UP (ENEMY CRIT)', look: 'wild', seed: 29,
    idea: 'Enemy crits are READ, not rolled in secret: one swing in three winds up 1.2 s instead of 0.5, the foe pulses red and a double !! hangs over it; it lands for 2x (50) on a red burst plate with the word CRIT. The captain\'s hits during that wind-up can stop it.',
    cost: 'low: a red tint copy of the foe frame (pre-made), !! sprite, burst plate',
    setup: function (w) { this.spawn(w); },
    spawn: function (w) { [112, 146].forEach(function (x, i) { w.addFoe({ id: i ? 'm1_dancer' : 'm1_quarter', x: x, hp: 240, cd0: 500 + i * 900, atk: { pick: function (w2, f) { var c = (f.seq++ % 3) === 2; return c ? { wind: 1200, lunge: 16, strikeMs: 170, rec: 400, cd: 1700, shiver: 1, crit: 1, interruptible: true, onInterrupt: function () { }, strike: function (w3, f3) { w3.slashFx(w3.hero.x + 2, w3.hero.y - 22, -1, '#FF2E63', true); w3.hurtHero(50, { from: f3.x, plate: 'burst', word: 'CRIT', wordCol: '#FF2E63', wordSize: 50, tier: 'heavy' }); } } : swordAtk(25, 500); } } }); }); },
    hurtHook: null,
    drawOnFoe: function (w, X, f) { if (f.st === 'wind' && f.cur && f.cur.crit) { var rr = E.rng(Math.floor(w.t / 90)); for (var m = 0; m < 6; m++) { X.fillStyle = m & 1 ? '#FF2E63' : '#FF8070'; X.fillRect(R(f.x - 22 + rr() * 30), R(f.y - 4 - rr() * f.top), 2, 2); } X.fillStyle = '#FF2E63'; X.fillRect(R(f.x - 22), f.y, 30, 1); excl(X, f.x - 10, f.y - f.top - 18, '#FF2E63', true); excl(X, f.x - 2, f.y - f.top - 18, '#FF2E63', true); } } });

  window.P3ITEMS = L;
})();
