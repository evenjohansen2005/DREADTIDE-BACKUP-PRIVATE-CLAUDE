/* THE PLUNDER SLICE (brief 090, 2026-12-15). Loaded ONLY with ?loot=1 (index.html), before slice.js. Without ?loot=1 nothing here exists.
   1. BOSS CHEST: when the Warden dies, a chest drops on the deck (style A SLAM from the chest lab, lab/chest/chest.js: painters copied here, the lab is not edited),
      the light climbs one rung at a time to the true rarity and never past it, the lid opens, the weapon flies out.
   2. THE ITEM: a random m4 weapon of that rarity (no UNCOMMON m4 weapons: a common one with a green band). Rarer than the held weapon: STRAIGHT INTO THE CAPTAIN'S HAND
      (slice.js setWeapon, 086's mechanics: he holds it, the WEAPON card plays its clip); otherwise it flies into the BAG. A stamp for 1.5 s: rarity, name, grade + roll, serial (EPIC+).
   3. ENEMIES DROP WHAT THEY HOLD: 4% per kill (not the boss); the item pops out of the body, glints 0.5 s, arcs to the bag.
   4. THE BAG: a sea bag under DMG/S with a count; a tap opens the last 12 items; a tap on one equips it. Nothing is ever deleted.
   Hooks (slice.js calls them, each wrapped in try): init(api), boss({delay, x}) -> {x, coinAt}, kill({id, tier, x, y}), world(V, g, OX, OY, K), post(V, g), top(V, g).
   Time is the fight's own clock (S.g): pause freezes the reveal too. ALL ODDS ARE PLACEHOLDERS (tools/loot-sim.js variant D). */
(function () {
  'use strict';
  if (!/[?&]loot=1(&|$)/.test(location.search)) return;
  var R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ------------------------------------------------ knobs (every loot number in one place; PLACEHOLDERS) */
  var KL = {
    chest: [0, 25, 45, 27, 2.6, 0.22, 0.0035], pityTier: 4, pityAfter: 60,          // the boss chest's table (normalised) and its pity: LEGENDARY on the 60th chest in a row below it
    dropP: 0.04, drop: [70, 25, 5, 0, 0, 0, 0],                                      // enemies (not the boss): 4% per kill
    show: [800, 1000, 1400, 2200, 3200, 4500, 6000], hold: [0, 0, 0, 350, 450, 600, 900], shake: [0, 0, 0, 0, 3, 5, 6],   // ms to the weapon in hand; the still hold from EPIC; shake px from LEGENDARY
    cx: 196, cby: 133,                                                               // the chest's spot (art px of the fight: stage x ~608, its feet 16 px in front of the fighters' line)
    keep: 700, fade: 500, stampMs: 1500, popMs: 300, glintMs: 500, flyMs: 520, bagShow: 12,
    bag: { x: 1196, y: 118, w: 64, h: 64 }                                           // the bag (stage px), under DMG/S
  };
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC', d: '#6A7488' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E7A34' }, { n: 'RARE', c: '#4AA0FF', d: '#1E4E8A' },
    { n: 'EPIC', c: '#B060FF', d: '#4A2080' }, { n: 'LEGENDARY', c: '#FFD23C', d: '#A86A10' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#7A0A28' }, { n: 'CALAMITY', c: '#FFFFFF', d: '#140C1C' }];
  /* weapons by rarity (the chest lab's pool: m4 drawings that are complete as a hand weapon; UNCOMMON = the common ones with a green band) */
  var POOL = [['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['spyglass', 'tideglass', 'compass', 'coral', 'boardaxe'],
    ['fanfold', 'piston', 'lodestone', 'clamshell', 'skysail', 'quill'], ['lighthouse', 'starglass', 'belltoll', 'helm', 'figurehead', 'hourglass'], ['watcher', 'shadowspear', 'aurora', 'starforge'],
    ['mainmast', 'worldanchor', 'whale', 'mimic']];

  function norm(t) { var s = t.reduce(function (a, b) { return a + b; }, 0); return t.map(function (v) { return v / s; }); }
  function pickT(t, x) { var acc = 0; for (var i = 0; i < t.length; i++) { acc += t[i]; if (x < acc) return i; } return t.length - 1; }
  var CHT = norm(KL.chest), DRT = norm(KL.drop);
  function roller() { var dry = 0; return function (rand) { var t = pickT(CHT, rand()), forced = false; if (t >= KL.pityTier) dry = 0; else if (++dry >= KL.pityAfter) { t = KL.pityTier; dry = 0; forced = true; } return { t: t, pity: forced, dry: dry }; }; }
  var liveRoll = roller(), SER = {}, NITEM = 0;
  function gradeOf(roll) { return roll >= 99.9 ? 'X' : roll >= 90 ? 'S' : roll >= 70 ? 'A' : roll >= 45 ? 'B' : roll >= 20 ? 'C' : 'D'; }
  function mkItem(r, src, wid) {
    var pl = POOL[r], id = wid || pl[Math.floor(Math.random() * pl.length)], roll = Math.floor(Math.random() * 1000) / 10;   // uniform 0.0-99.9
    var meta = window.M4 && M4.byId[id];
    return { n: ++NITEM, id: id, r: r, roll: roll, grade: gradeOf(roll), serial: r >= 3 ? (SER[id] = (SER[id] || 0) + 1) : null, src: src, name: meta ? meta.name : id.toUpperCase() };
  }

  /* ------------------------------------------------ state */
  var api = null, items = [], held = null, heldRank = -1, show = null, drops = [], forceR = null, forceId = null, forceDrop = null, ERR = [], WPNS = {}, bagBump = -9999, LOG = [];
  function lg(e, v) { LOG.push({ e: e, v: v }); if (api) api.log(e, v); }
  function adapter(id) { if (!WPNS[id]) { WPNS[id] = window.WPNMAKE ? window.WPNMAKE(id) : null; if (WPNS[id]) WPNS[id].warm(); } return WPNS[id]; }
  function equip(it) {
    var w = adapter(it.id); if (!w || !api) return false;
    w.col = it.r === 1 ? LAD[1].c : it.r === 6 ? '#FFFFFF' : ((M4.RAR[w.rarity] || {}).css || '#FFD23C');   // the card band in the item's rarity colour (UNCOMMON green, CALAMITY white)
    api.setWeapon(w); held = it; heldRank = it.r; lg('loot_equip', it.id + ' ' + LAD[it.r].n); stripDraw(); return true;
  }
  function toBag(it) { items.push(it); bagBump = performance.now(); bagDraw(); stripDraw(); }

  /* ------------------------------------------------ style A timeline (chest lab plan('A')) */
  function plan(r) {
    var T = KL.show[r], H = KL.hold[r], F = clamp(0.14 * T, 260, 600), O = clamp(0.08 * T, 120, 400), p = { T: T, r: r, steps: [], H: H, F: F, O: O };
    var D = clamp(0.18 * T, 280, 700), C = T - D - F - O - H; p.land = D * 0.75; p.lightAt = p.land; p.climb0 = D; p.climb1 = D + C;
    for (var k = 1; k <= r; k++) p.steps.push(D + C * ((k - 1) + 0.55) / r * 0.94);
    p.open = p.climb1 + H; p.fly = p.open + O; p.hand = T; p.stamp = T + 80; return p;
  }
  function level(p, t) { var n = 0; p.steps.forEach(function (s) { if (t >= s) n++; }); return n; }
  function lastStepAt(p, t) { var a = -1e9; p.steps.forEach(function (s) { if (t >= s) a = s; }); return a; }
  function stepAtLevel(p, n) { return n <= 0 ? p.lightAt : p.steps[n - 1]; }

  /* ------------------------------------------------ painters (copied from the chest lab; X = the context, art px) */
  var X = null, INK = '#140C1C', WD = '#4A2E1A', WM = '#6B4428', WL = '#86592C', WH = '#AC7A40', IR = '#4A5468', IL = '#9AA6B8', ID = '#262A36', BR = '#C98A1C', BL = '#FFE27A', BD = '#8A5A14';
  function rect(x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function pool(x, y, r, col, a) { X.fillStyle = rgba(col, a); for (var dy = -4; dy <= 4; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / 20.25)) * r; X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } }
  function rays(cx, gy, col, L, n, len) {
    for (var s = 0; s < len * 0.45; s++) { var hw = 38 + s * 0.6; X.fillStyle = rgba(col, (0.10 + 0.16 * L) * (1 - s / (len * 0.45))); X.fillRect(R(cx - hw), R(gy - s), R(2 * hw), 1); }
    var k = Math.min(5, 2 + Math.ceil(n / 2));
    for (var i = 0; i < k; i++) { var an = k === 1 ? 0 : (-0.75 + 1.5 * i / (k - 1)), a = 0.14 + 0.2 * L; X.fillStyle = rgba(col, a);
      for (var s2 = 0; s2 < len; s2++) { var y = gy - s2, x = cx + Math.sin(an) * (s2 * 1.1 + 20), w = 6 + s2 * 0.22; X.fillRect(R(x - w / 2), R(y), R(w), 1); } }
  }
  function chest(cx, by, o) {   // 70 x 54 art px (140 x 108 on the stage)
    var sq = o.sq || 0, w = 70 + sq * 2, bh = 34 - sq, x0 = R(cx - w / 2 + (o.jx || 0)), bt = by - bh, col = o.col, L = o.L || 0, lid = o.lid || 0;
    cx = x0 + w / 2;
    rect(x0, bt, w, bh, INK); rect(x0 + 1, bt + 1, w - 2, bh - 2, WM);
    for (var y = bt + 1; y < by - 2; y += 8) { rect(x0 + 1, y, w - 2, 1, WL); if (y + 7 < by - 1) rect(x0 + 1, y + 7, w - 2, 1, WD); }
    rect(x0 + 1, by - 3, w - 2, 2, WD);
    [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, bt, 6, bh, INK); rect(bx + 1, bt + 1, 4, bh - 2, IR); rect(bx + 1, bt + 1, 1, bh - 2, IL); rect(bx + 4, bt + 1, 1, bh - 2, ID);
      for (var ry = bt + 4; ry < by - 3; ry += 7) rect(bx + 2, ry, 2, 2, IL); });
    rect(x0, by - 7, 6, 7, INK); rect(x0 + 1, by - 6, 4, 5, IR); rect(x0 + w - 6, by - 7, 6, 7, INK); rect(x0 + w - 5, by - 6, 4, 5, IR);
    if (lid > 0) { rect(x0 + 2, bt - 1, w - 4, 3, col); rect(x0 + 6, bt - 1, w - 12, 1, col !== '#FFFFFF' ? '#FFFFFF' : '#FFF8E8'); }
    if (!o.lockGone) {
      var lx = R(cx - 7), ly = bt - 4; rect(lx, ly, 14, 17, INK); rect(lx + 1, ly + 1, 12, 15, BR); rect(lx + 1, ly + 1, 12, 1, BL); rect(lx + 1, ly + 1, 1, 15, BL); rect(lx + 1, ly + 14, 12, 2, BD);
      var kc = L > 0 ? col : INK; rect(cx - 2, ly + 4, 4, 4, INK); rect(cx - 1, ly + 8, 2, 5, INK); if (L > 0) { rect(cx - 1, ly + 5, 2, 2, kc); rect(cx - 1, ly + 8, 2, 4, kc); if (L > 0.5) rect(cx - 1, ly + 5, 1, 1, '#FFFFFF'); }
    }
    var lt = bt - 20;
    if (lid <= 0) {
      for (var j = 0; j < 20; j++) { var ins = j === 0 ? 4 : j === 1 ? 2 : j === 2 ? 1 : 0; rect(x0 + ins, lt + j, w - 2 * ins, 1, INK); if (j > 0 && j < 19) rect(x0 + ins + 1, lt + j, w - 2 * ins - 2, 1, j < 4 ? WH : j % 6 === 0 ? WD : j % 6 === 1 ? WL : WM); }
      [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, lt + 1, 6, 19, INK); rect(bx + 1, lt + 2, 4, 17, IR); rect(bx + 1, lt + 2, 1, 17, IL); });
      rect(x0 + 1, bt - 3, w - 2, 2, BR); rect(x0 + 1, bt - 3, w - 2, 1, BL);
      if (L > 0) { rect(x0 + 1, bt - 1, w - 2, 1, col); if (L > 0.45) rect(x0 + 14, bt - 1, w - 28, 1, '#FFFFFF'); } else rect(x0 + 1, bt - 1, w - 2, 1, INK);
    } else {
      var pop = R(Math.sin(Math.PI * clamp(lid * 1.6, 0, 1)) * 10);
      if (lid < 0.5) { var h = Math.max(2, R(20 * (1 - 2 * lid))); rect(x0, bt - 2 - h - pop, w, h, INK); rect(x0 + 1, bt - 1 - h - pop, w - 2, h - 2, WL); rect(x0 + 1, bt - 3 - pop, w - 2, 1, BR); }
      else { var hu = Math.max(2, R(14 * (2 * lid - 1))); rect(x0 - 2, bt - 3 - hu - pop, w + 4, hu + 1, INK); rect(x0 - 1, bt - 2 - hu - pop, w + 2, hu - 1, WD);
        [x0 + 7, x0 + w - 13].forEach(function (bx) { rect(bx, bt - 2 - hu - pop, 6, hu - 1, ID); }); rect(x0 - 1, bt - 3 - pop, w + 2, 1, BD); }
    }
  }
  function dust(x, y, age, n, size, seed) {
    if (age < 0 || age > 600) return; var rr = rng(seed), u = age / 600;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 20 + rr() * 40 * size, px = x + side * (30 + sp * eo(u)), py = y - 2 - rr() * 6 * size - 10 * eo(u) * rr(), s = R((3 + rr() * 4 * size) * (1 - u * 0.8));
      if (s < 1) continue; rect(px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); }
  }
  function sparks(x, y, age, n, col, seed, sp) {
    if (age < 0 || age > 500) return; var rr = rng(seed), s = age / 1000;
    for (var i = 0; i < n; i++) { var an = rr() * 6.283, v = (60 + rr() * 120) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 200 * s * s; rect(px, py, 2, 2, i % 3 ? col : '#FFFFFF'); }
  }
  function beam(sh, t, x, by) {
    var p = sh.p, r = sh.r, col = LAD[r].c, a = t - p.open, after = t - p.hand, fade = after > 0 ? 1 - clamp(after / 700, 0, 1) : 1, grow = eo(a / Math.max(120, p.O));
    if (fade <= 0) return; var top = r >= 4 ? -130 : by - 34 - (60 + 30 * r) * grow, bw = (18 + 7 * r) * grow;
    for (var y = R(top); y < by - 34; y++) { var q = (by - 34 - y) / Math.max(1, by - 34 - top), w = bw * (0.7 + 0.9 * q);
      X.fillStyle = rgba(col, 0.28 * fade); X.fillRect(R(x - w), y, R(2 * w), 1); X.fillStyle = rgba(col, 0.5 * fade); X.fillRect(R(x - w * 0.55), y, R(w * 1.1), 1); X.fillStyle = rgba('#FFFFFF', 0.75 * fade); X.fillRect(R(x - w * 0.18), y, R(Math.max(1, w * 0.36)), 1); }
    pool(x, KL.cby, 60 + 14 * r, col, 0.35 * fade);
  }

  /* ------------------------------------------------ the boss chest */
  function settle(sh) {   // the item arrives (in his hand or in the bag): once
    if (sh.done) return; sh.done = true;
    if (sh.into === 'hand') { items.push(sh.item); equip(sh.item); bagDraw(); } else toBag(sh.item);
    lg('loot_arrive', sh.item.id + ' ' + LAD[sh.item.r].n + ' ' + sh.into);
  }
  function bossChest(o) {
    if (show && !show.done) settle(show);
    var rl = forceR !== null ? { t: forceR, pity: false } : liveRoll(Math.random), r = rl.t, it = mkItem(r, 'chest', forceId); forceR = null; forceId = null;
    var p = plan(r), into = r > heldRank ? 'hand' : 'bag';
    adapter(it.id);   // warm its grips, sprites and 64 angles during the reveal
    show = { t0: api.g() + o.delay, p: p, r: r, item: it, into: into, seed: (it.n * 7919) % 100000, def: window.M4ART[it.id], fl: {}, pity: rl.pity };
    lg('loot_chest', LAD[r].n + ' ' + it.id + ' ' + into + (rl.pity ? ' PITY' : ''));
    return { x: KL.cx, coinAt: o.delay + p.open + 60 };
  }
  function bagArt(OX, OY, K) { return { x: (KL.bag.x + KL.bag.w / 2 - OX) / K, y: (KL.bag.y + KL.bag.h / 2 - OY) / K }; }
  function handArt() { return { x: api.heroX() + 8, y: 126 - 32 }; }
  function drawShow(V, g, OX, OY, K) {
    var sh = show, p = sh.p, r = sh.r, t = g - sh.t0; if (t < 0) return;
    var endT = p.hand + KL.keep + KL.fade; if (t > p.stamp + KL.stampMs + 220 && t > endT) { if (!sh.done) settle(sh); show = null; return; }
    if (t >= p.hand && !sh.done) settle(sh);
    var n = level(p, t), col = LAD[n].c, lit = t >= p.lightAt, since = t - lastStepAt(p, t), flare = lit ? Math.exp(-Math.max(0, since) / 180) : 0;
    var L = lit ? clamp(0.3 + 0.7 * n / 6 + 0.25 * flare, 0, 1) : 0, inHold = t >= p.climb1 && t < p.open && p.H > 0, opening = t >= p.open, after = t - p.hand;
    var gone = t > p.hand + KL.keep ? clamp((t - p.hand - KL.keep) / KL.fade, 0, 1) : 0;
    /* the shake: landing, each rung, the opening (LEGENDARY and up) */
    var m = KL.shake[r]; if (m) { if (t >= p.land && !sh.fl.land) { sh.fl.land = 1; api.shake(m, 220); } if (n > 0 && sh.fl['s' + n] === undefined) { sh.fl['s' + n] = 1; api.shake(R(m * 0.6), 160); } if (opening && !sh.fl.open) { sh.fl.open = 1; api.shake(m + 1, 500); } }
    /* the scene reacts to the current rung (screen space): darker as the light grows, gold at LEGENDARY, red at MYTHICAL */
    V.setTransform(1, 0, 0, 1, 0, 0);
    var dimK = lit && r >= 3 ? 0.10 + 0.28 * n / 6 + (inHold ? 0.12 : 0) : 0; if (opening) dimK *= 1 - eo((t - p.open) / 700) * 0.5; if (after > 0) dimK *= 1 - eo(after / 900);
    if (dimK > 0.004) { V.fillStyle = 'rgba(12,6,24,' + dimK.toFixed(3) + ')'; V.fillRect(0, 0, 1280, 720); }
    if (n >= 4 && !(n >= 6)) { var tc = n >= 5 ? '#FF2E63' : '#FFB020', tk = eo((t - stepAtLevel(p, n >= 5 ? 5 : 4)) / 500) * (n >= 5 ? 0.45 : 0.5); if (after > 0) tk *= 1 - eo(after / 1200);
      if (tk > 0.004) { V.globalCompositeOperation = 'color'; V.fillStyle = rgba(tc, tk); V.fillRect(0, 0, 1280, 720); V.globalCompositeOperation = 'source-over'; } }
    /* the chest, its light, the weapon (art px of the fight) */
    X = V; V.setTransform(K, 0, 0, K, OX, OY);
    var cx = KL.cx, cy = KL.cby, fall = p.land;
    if (t < fall) { var u = t / fall; cy = lerp(-150, KL.cby, u * u); }
    var bounce = t >= p.land && t < p.land + 160 ? R(Math.sin(Math.PI * (t - p.land) / 160) * [1, 1, 1, 2, 2, 3, 3][r]) : 0; cy += bounce;
    V.globalAlpha = 1 - gone;
    if (lit && !opening) { pool(cx, KL.cby, 34 + 40 * L, col, 0.22 + 0.3 * L); rays(cx, cy - 34, col, L, 5 + n, R(18 + 70 * L * L + 20 * flare + (n >= 6 ? 120 * eo((t - stepAtLevel(p, 6)) / Math.max(1, p.open - stepAtLevel(p, 6))) : 0))); }
    if (opening) beam(sh, t, cx, cy);
    if (t >= p.land - 1 || t < fall) {
      /* its shadow on the deck while it falls, then the chest */
      if (t < fall) { var su = clamp(t / fall, 0, 1); X.fillStyle = 'rgba(20,12,28,' + (0.15 + 0.3 * su).toFixed(2) + ')'; var sw2 = 10 + 26 * su; X.fillRect(R(cx - sw2), KL.cby - 1, R(2 * sw2), 3); }
      var lid = opening ? clamp((t - p.open) / Math.max(120, p.O * 0.8), 0, 1) : 0, jx = 0, sq = 0;
      if (t >= p.land && t < p.land + 120 && !opening) sq = R(Math.sin(Math.PI * (t - p.land) / 120) * (2 + r * 0.6));
      if (!inHold && !opening && t > p.climb0 && t < p.climb1 && n > 0) { var wob = (0.4 + n / 6) * (0.5 + flare); jx = R((hash(Math.floor(t / 50), 9) - 0.5) * 2 * wob); cy -= R(flare * (2 + n * 0.7)); }
      if (t >= fall) { X.fillStyle = 'rgba(20,12,28,0.45)'; X.fillRect(R(cx - 38), KL.cby - 1, 76, 3); }
      chest(cx, cy, { col: col, L: L, lid: lid, sq: sq, jx: jx, lockGone: opening });
      if (lit && !opening) { rect(cx - 35 - 18 * L, cy - 35, 70 + 36 * L, 1, rgba(col, 0.55 * L)); if (flare > 0.3) rect(cx - 35 - 34 * flare, cy - 35, 70 + 68 * flare, 1, rgba('#FFFFFF', 0.6 * flare)); }
    }
    dust(cx, KL.cby, t - p.land, 6 + r * 3, 0.6 + r * 0.25, sh.seed);
    p.steps.forEach(function (s, k) { sparks(cx, cy - 35, t - s, 6 + k * 2, LAD[k + 1].c, sh.seed + k * 31); });
    if (opening) { var oa = t - p.open; sparks(cx, cy - 40, oa, 16 + r * 6, LAD[r].c, sh.seed + 7, 1 + r * 0.25); if (oa < 140) rect(cx - 60 - r * 20, cy - 37, 120 + r * 40, 3, rgba('#FFFFFF', 0.8 * (1 - oa / 140))); }
    V.globalAlpha = 1;
    /* the weapon: out of the chest in a spinning arc, into his hand (rarer than what he holds) or into the bag */
    if (sh.def && t >= p.fly && t < p.hand) {
      var to = sh.into === 'hand' ? handArt() : bagArt(OX, OY, K), u2 = (t - p.fly) / (p.hand - p.fly), q = eo(u2), arcH = sh.into === 'hand' ? 40 + r * 10 : 70 + r * 10;
      var wx = lerp(cx, to.x, q), wy = lerp(cy - 50, to.y, q) - Math.sin(Math.PI * u2) * arcH, ang = 60 + (1 - q) * 720;
      for (var k2 = 1; k2 <= 3; k2++) { var u3 = Math.max(0, u2 - k2 * 0.05), q3 = eo(u3); rect(lerp(cx, to.x, q3) - 1, lerp(cy - 50, to.y, q3) - Math.sin(Math.PI * u3) * arcH - 1, 3, 3, rgba(LAD[r].c, 0.7 - k2 * 0.18)); }
      M4.drawW(V, sh.def, wx, wy, ang, 0, 0);
    }
    /* in his hand: sparks; MYTHICAL+: a ring at his feet */
    var a = t - p.hand;
    if (a >= 0 && a < 700) { var hp = sh.into === 'hand' ? handArt() : bagArt(OX, OY, K); sparks(hp.x, hp.y, a, 10 + r * 3, LAD[r].c, sh.seed + 55, 0.8);
      if (sh.into === 'hand' && r >= 5) { var rr = eo(a / 700) * (r >= 6 ? 150 : 100), al = 1 - a / 700; X.fillStyle = rgba(r >= 6 ? '#FFFFFF' : LAD[5].c, 0.9 * al);
        for (var qq = 0; qq < 160; qq++) { var an = qq / 160 * 6.283; X.fillRect(R(api.heroX() + Math.cos(an) * rr), R(126 + Math.sin(an) * rr * 0.28), 2, 2); } } }
    V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;
  }

  /* CALAMITY: paper and ink (white on black), on a half-size copy of the stage */
  var IK = document.createElement('canvas'); IK.width = 640; IK.height = 360; var IKX = IK.getContext('2d', { willReadFrequently: true }); IKX.imageSmoothingEnabled = false;
  var IK2 = document.createElement('canvas'); IK2.width = 640; IK2.height = 360; var IK2X = IK2.getContext('2d');
  function inkify(V, k) {
    IKX.drawImage(V.canvas, 0, 0, 1280, 720, 0, 0, 640, 360); var im = IKX.getImageData(0, 0, 640, 360), d = im.data, AW = 640, AH = 360, lum = new Float32Array(AW * AH), i;
    for (i = 0; i < AW * AH; i++) lum[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) { i = y * AW + x; var l = lum[i], e = 0;
      if (x < AW - 1 && Math.abs(l - lum[i + 1]) > 26) e = 1; if (y < AH - 1 && Math.abs(l - lum[i + AW]) > 26) e = 1; if (l > 225) e = 1;
      var j = i * 4; d[j] = e ? 244 : 8; d[j + 1] = e ? 238 : 6; d[j + 2] = e ? 226 : 14; d[j + 3] = 255; }
    IK2X.putImageData(im, 0, 0); V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.globalAlpha = k; V.drawImage(IK2, 0, 0, 640, 360, 0, 0, 1280, 720); V.globalAlpha = 1;
  }

  /* ------------------------------------------------ the stamp (stage px, 1.5 s after the weapon arrives) */
  var BIG = {};
  function bigDef(id, len) { var key = id + '|' + len; if (BIG[key]) return BIG[key]; var def = window.M4ART[id]; if (!def) return null; var b = {}; for (var q in def) b[q] = def[q]; b.id = def.id + '_pl' + len; b.k = clamp(len / def.len, 0.4, 4.2); return (BIG[key] = b); }
  function txt(V, s, x, y, px, col, al) { V.font = px + "px 'Jersey 25', monospace"; V.textAlign = al || 'center'; V.textBaseline = 'middle'; V.fillStyle = '#05030A'; V.fillText(s, x + 2, y + 3); V.fillStyle = col; V.fillText(s, x, y); }
  function stamp(V, sh, g) {   // over the captain who just got it, left of the path the chest's coins fly to the counter
    var p = sh.p, a = g - sh.t0 - p.stamp; if (a < 0 || a > KL.stampMs + 200) return; var it = sh.item, band = LAD[it.r], cal = it.r === 6;
    var pop = a < 160 ? 1 + 0.18 * (1 - eo(a / 160)) : 1, al = a > KL.stampMs ? 1 - (a - KL.stampMs) / 200 : 1, w = 420, h = 196, cxs = 410, y0 = 178;
    V.save(); V.globalAlpha = clamp(al, 0, 1); V.translate(cxs, y0 + h / 2); V.scale(pop, pop); V.translate(-w / 2, -h / 2);
    V.fillStyle = '#05030A'; V.fillRect(-5, -5, w + 10, h + 10); V.fillStyle = cal ? '#06040C' : '#161230'; V.fillRect(0, 0, w, h);
    V.fillStyle = band.c; V.fillRect(0, 0, w, 5); V.fillRect(0, h - 5, w, 5); V.fillRect(0, 0, 5, h); V.fillRect(w - 5, 0, 5, h); V.fillRect(5, 5, w - 10, 34);
    V.textBaseline = 'middle'; V.fillStyle = '#140C1C'; V.font = "32px 'Jersey 25', monospace"; V.textAlign = 'left'; V.fillText(band.n, 16, 23);
    V.font = "22px 'Jersey 25', monospace"; V.textAlign = 'right'; V.fillStyle = cal ? '#5A5468' : rgba('#140C1C', 0.7); V.fillText('sample numbers', w - 14, 23);
    var def = window.M4ART[it.id], bd = def && bigDef(it.id, 60);
    if (bd) { var AN = 62, rs = M4.raster(bd, AN, 0, 0, false), L2 = def.len * bd.k * 2, sa = Math.sin(AN * Math.PI / 180), ca = Math.cos(AN * Math.PI / 180), gx = w / 2 - L2 * sa / 2, gy = 76 + L2 * ca / 2;
      V.fillStyle = rgba(band.c, 0.2); V.fillRect(26, 74, w - 52, 5); V.imageSmoothingEnabled = false;
      V.drawImage(rs.c, 0, 0, rs.c.width, rs.c.height, R(gx - rs.ox * 2), R(gy - rs.oy * 2), rs.c.width * 2, rs.c.height * 2); }
    txt(V, it.name, w / 2, 132, it.name.length > 16 ? 32 : 38, cal ? '#FFFFFF' : '#FFE9B0');
    if (it.serial) { txt(V, it.grade + ' ' + it.roll.toFixed(1), w / 2 - 14, 170, 30, band.c, 'right'); txt(V, '#' + it.serial, w / 2 + 14, 170, 30, '#C9C2DE', 'left'); }
    else txt(V, it.grade + ' ' + it.roll.toFixed(1), w / 2, 170, 30, band.c);
    V.restore(); V.globalAlpha = 1; V.textAlign = 'left';
  }

  /* ------------------------------------------------ enemies drop what they hold */
  function kill(o) {
    if (!api) return; var hit = forceDrop !== null || Math.random() < KL.dropP; if (!hit) return;
    var r = forceDrop !== null ? forceDrop : pickT(DRT, Math.random()); forceDrop = null;
    var it = mkItem(r, 'drop'); drops.push({ it: it, x: o.x, y: o.y, t0: api.g(), def: window.M4ART[it.id], seed: it.n * 131 }); lg('loot_drop', LAD[r].n + ' ' + it.id + ' from ' + o.id);
  }
  function drawDrops(V, g) {
    drops = drops.filter(function (d) {
      var a = g - d.t0, P1 = KL.popMs, P2 = P1 + KL.glintMs, P3 = P2 + KL.flyMs; if (a >= P3) { toBag(d.it); return false; } if (a < 0) return true;
      var col = LAD[d.it.r].c, x, y, sc = 3, ang;
      var ax = d.x + 26, ay = d.y - 74;   // the top of the pop
      if (a < P1) { var u = a / P1; x = lerp(d.x, ax, u); y = lerp(d.y, ay, eo(u)); ang = 60 + 540 * u; }
      else if (a < P2) { x = ax; y = ay + Math.sin((a - P1) / 90) * 3; ang = 60; }
      else { var u2 = (a - P2) / KL.flyMs, q = u2 * u2, bx = KL.bag.x + KL.bag.w / 2, by = KL.bag.y + KL.bag.h / 2; x = lerp(ax, bx, q); y = lerp(ay, by, q) - Math.sin(Math.PI * u2) * 60; ang = 60 + 360 * q; sc = 3 - 2 * u2;
        for (var k = 1; k <= 4; k++) { var u3 = Math.max(0, u2 - k * 0.06), q3 = u3 * u3; V.fillStyle = rgba(col, 0.75 - k * 0.15); V.fillRect(R(lerp(ax, bx, q3) - 3), R(lerp(ay, by, q3) - Math.sin(Math.PI * u3) * 60 - 3), 6, 6); } }
      if (a < P2 + 120) { var hk = a < P1 ? a / P1 : a < P2 ? 1 : 1 - (a - P2) / 120, hr = R(30 + 6 * Math.sin(a / 80));   // a pool of the item's own light behind it while it hangs in the air
        for (var dy = -hr; dy <= hr; dy += 3) { var hw = R(Math.sqrt(hr * hr - dy * dy)); V.fillStyle = rgba(col, 0.26 * hk); V.fillRect(R(x - hw + 8), R(y + dy - 8), 2 * hw, 3); V.fillStyle = rgba(col, 0.34 * hk); if (Math.abs(dy) < hr * 0.5) V.fillRect(R(x - hw * 0.5 + 8), R(y + dy - 8), hw, 3); } }
      if (d.def) { V.setTransform(Math.max(1, R(sc)), 0, 0, Math.max(1, R(sc)), R(x), R(y)); M4.drawW(V, d.def, 0, 0, ang, 0, 0); V.setTransform(1, 0, 0, 1, 0, 0); }
      if (a >= P1 - 60 && a < P2 + 80) { var ga = (a - P1 + 60) / (KL.glintMs + 140), L = R(30 * Math.sin(Math.PI * clamp(ga, 0, 1))), gx = R(x + 22), gy = R(y - 22);   // the glint: a 4-point star in the item's rarity colour
        V.fillStyle = '#FFFFFF'; V.fillRect(gx - L, gy - 2, 2 * L, 4); V.fillRect(gx - 2, gy - L, 4, 2 * L); V.fillStyle = col; V.fillRect(gx - R(L / 2), gy - R(L / 2), 3, 3); V.fillRect(gx + R(L / 2) - 2, gy + R(L / 2) - 2, 3, 3); V.fillRect(gx + R(L / 2) - 2, gy - R(L / 2), 3, 3); V.fillRect(gx - R(L / 2), gy + R(L / 2) - 2, 3, 3); }
      return true;
    });
  }

  /* ------------------------------------------------ the bag (DOM, stage px) */
  var bagEl = null, bagCv = null, cntEl = null, stripEl = null, open = false;
  function bagPaint(g, glow) {   // a sea bag, 32 x 32 art px at 2x: canvas cloth, a rope tie, a brass ring
    g.clearRect(0, 0, 32, 32); function r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    if (glow) for (var gy = 3; gy < 31; gy++) { var gh = Math.sqrt(Math.max(0, 196 - (gy - 17) * (gy - 17))); r(R(16 - gh), gy, R(2 * gh), 1, 'rgba(255,210,60,0.3)'); }   // a round gold glow when something lands
    var rows = [[13, 6], [12, 8], [10, 12], [8, 16], [7, 18], [6, 20], [6, 20], [5, 22], [5, 22], [5, 22], [5, 22], [5, 22], [5, 22], [5, 22], [6, 20], [6, 20], [7, 18], [8, 16]];
    rows.forEach(function (q, i) { var y = 11 + i; r(q[0], y, q[1], 1, '#140C1C'); r(q[0] + 1, y, q[1] - 2, 1, i < 3 ? '#E8DCC0' : i > 13 ? '#8A7A5A' : '#C8B890'); if (i > 2 && i < 15) r(q[0] + 2, y, 2, 1, '#E8DCC0'); if (i > 3 && i < 16) r(q[0] + q[1] - 4, y, 2, 1, '#8A7A5A'); });
    r(9, 20, 14, 1, '#8A7A5A'); r(12, 24, 8, 1, '#8A7A5A');
    r(12, 4, 8, 8, '#140C1C'); r(13, 5, 6, 6, '#C8B890'); r(14, 4, 4, 2, '#E8DCC0');   // the gathered neck
    r(10, 10, 12, 3, '#140C1C'); r(11, 11, 10, 1, '#C9A87C'); r(20, 12, 3, 6, '#140C1C'); r(21, 12, 1, 5, '#C9A87C');   // the rope tie
    r(22, 17, 4, 4, '#140C1C'); r(23, 18, 2, 2, '#E8B840');
  }
  function bagDraw() { if (!bagEl) return; bagPaint(bagCv.getContext('2d'), performance.now() - bagBump < 900); cntEl.textContent = items.length; bagEl.classList.toggle('has', items.length > 0);
    if (performance.now() - bagBump < 50) { bagEl.classList.remove('bump'); void bagEl.offsetWidth; bagEl.classList.add('bump'); setTimeout(bagDraw, 950); } }
  var ICON = {};
  function iconOf(it) {   // the weapon drawn small (64 x 64), its rim in the rarity colour
    var key = it.id + '|' + it.r; if (ICON[key]) return ICON[key]; var c = document.createElement('canvas'); c.width = 64; c.height = 64; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    var def = window.M4ART[it.id]; if (def) { var bd = bigDef(it.id, 60), rs = M4.raster(bd, 45, 0, 0, false), L = def.len * bd.k * 0.707, gx = R(32 - L / 2), gy = R(32 + L / 2); g.drawImage(rs.c, gx - rs.ox, gy - rs.oy); }
    return (ICON[key] = c);
  }
  function stripDraw() {
    if (!stripEl) return; stripEl.innerHTML = ''; var last = items.slice(-KL.bagShow).reverse();
    last.forEach(function (it) { var s = document.createElement('div'); s.className = 'pl-slot' + (held && held.n === it.n ? ' on' : ''); s.style.setProperty('--rc', LAD[it.r].c); s.style.setProperty('--rd', LAD[it.r].d);
      var cv = iconOf(it), c2 = document.createElement('canvas'); c2.width = 64; c2.height = 64; c2.getContext('2d').drawImage(cv, 0, 0); s.appendChild(c2);
      var gr = document.createElement('div'); gr.className = 'pl-gr'; gr.textContent = it.grade; s.appendChild(gr);
      s.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (equip(it)) { s.classList.add('pick'); } });
      stripEl.appendChild(s); });
    stripEl.classList.toggle('open', open && last.length > 0);
  }
  function buildBag() {
    var st = document.getElementById('stage'); if (!st) return;
    bagEl = document.createElement('div'); bagEl.id = 'pl-bag'; bagEl.style.left = KL.bag.x + 'px'; bagEl.style.top = KL.bag.y + 'px';
    bagCv = document.createElement('canvas'); bagCv.width = 32; bagCv.height = 32; bagEl.appendChild(bagCv);
    cntEl = document.createElement('div'); cntEl.className = 'pl-n'; bagEl.appendChild(cntEl);
    stripEl = document.createElement('div'); stripEl.id = 'pl-strip';
    bagEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); open = !open; stripDraw(); });
    st.appendChild(bagEl); st.appendChild(stripEl); bagDraw(); stripDraw();
  }

  /* ------------------------------------------------ hooks for slice.js */
  function lootRoll(n) {   // n chests with the live table and a fresh pity counter: counts vs the table, pity fires, the longest run below LEGENDARY
    n = n || 10000; var ro = roller(), c = [0, 0, 0, 0, 0, 0, 0], pity = 0, run = 0, longest = 0, rr = Math.random;
    for (var i = 0; i < n; i++) { var x = ro(rr); c[x.t]++; if (x.pity) pity++; if (x.t >= KL.pityTier) run = 0; else { run++; if (run > longest) longest = run; } }
    return { n: n, counts: c, got: c.map(function (v) { return R(v / n * 100000) / 1000; }), table: CHT.map(function (v) { return R(v * 100000) / 1000; }), pityFires: pity, longestDry: longest, pityAfter: KL.pityAfter };
  }
  window.PLUNDER = {
    KL: KL, LAD: LAD, POOL: POOL,
    init: function (a) { api = a; buildBag(); if (window.SLICE && SLICE.test) SLICE.test.lootRoll = lootRoll; lg('loot_on', 1); },
    boss: bossChest, kill: kill,
    world: function (V, g, OX, OY, K) { if (show) drawShow(V, g, OX, OY, K); },
    post: function (V, g) { if (!show) return; var sh = show, p = sh.p, t = g - sh.t0; if (sh.r < 6 || t < 0) return; var i0 = stepAtLevel(p, 6); if (t < i0) return; var k = t < p.fly ? 1 : 1 - eo((t - p.fly) / 500); if (k > 0.01) inkify(V, k); },
    top: function (V, g) { if (show) stamp(V, show, g); drawDrops(V, g); },
    test: {
      lootRoll: lootRoll,
      force: function (r, id) { forceR = r; forceId = id || null; return true; },          // the next boss chest is this rarity (and weapon)
      forceDrop: function (r) { forceDrop = r === undefined ? 0 : r; return true; },          // the next kill drops this rarity
      state: function () { return { items: items.map(function (i) { return { n: i.n, id: i.id, r: LAD[i.r].n, grade: i.grade, roll: i.roll, serial: i.serial, src: i.src }; }), held: held ? held.id : null, heldRank: heldRank, show: show ? { r: LAD[show.r].n, id: show.item.id, into: show.into, t: R(api.g() - show.t0), hand: show.p.hand } : null, drops: drops.length, open: open, log: LOG.slice(-30) }; },
      equip: function (n) { var it = items.filter(function (i) { return i.n === n; })[0]; return it ? equip(it) : false; },
      openBag: function (b) { open = b === undefined ? !open : !!b; stripDraw(); return open; },
      errors: function () { return ERR.slice(); }
    }
  };
})();
