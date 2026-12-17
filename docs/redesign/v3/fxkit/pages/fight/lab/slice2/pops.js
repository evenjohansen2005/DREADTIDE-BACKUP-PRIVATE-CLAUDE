/* POPS (brief 317-F2, 2026-12-17): the small crates between bosses. Loaded by shellbridge.js (index.html belongs to 317-F1).
   Every 2nd cleared wave (never a boss wave) a small wooden crate drops just in front of where the last enemy fell (between the captain and the enemy slots,
   where the next wave does not land), shakes, opens BY ITSELF (no tap, no screen takeover) and its doubloons
   fly to the coin counter (SLICE.addCoins -> the HUD's own flying coins); 1 in 5 also gives 1 IRON (PLAYER.items.iron), shown as an ingot rising with "+1 IRON".
   Drawn on its own canvas at ART resolution (640 x 360) shown at 2 screen px per art px, the fight's grid; flat tones, a #0A0503 outline (the chests' ink).
   [318-C] The whole crate is 1.0 s, gone before the next wave walks onto the spot: fall 0-200 ms, land, shake 260-440, the lid kicks up / tilts / stands open (60 ms steps), coins burst, paid at 480, gone at 1000.
   Also POPS.iron(x, y, n) for the boss's iron (shellbridge.js). Test hooks: POPS.state(), POPS.knobs, POPS.drop(x) (a crate now), POPS.log. THE NUMBERS ARE MINE (NOTES-lever.md). */
(function () {
  'use strict';
  var SL = window.SLICE; if (!SL || !SL.on) return;
  /* [318-C] brief 317-F3 (MY VERSION): the crate is re-drawn at twice the art size (40x23 art px = 80x46 screen px, was 20x12), lands ON the kill spot (gapX clamps it to the deck),
     and is gone (end) before the next wave walks onto that spot (~1.5 s after the clear: the next wave spawns ~0.9 s after, then walks in 0.7 s); the lid opens fully in three steps (lidMs each) */
  var KN = { every: 2, ironChance: 0.2, coinBase: 12, coinSea: 4, fall: 200, shakeAt: 260, open: 440, pay: 480, fadeAt: 860, end: 1000, groundY: 249, fallFrom: 60, ironMs: 1500, gapX: [480, 1180], lidMs: 60, bits: 12, burst: 520 };
  var stage = document.getElementById('stage'), fight = document.getElementById('fight'), hud = document.getElementById('hud'); if (!stage || !fight) return;
  var cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; cv.className = 'pops-cv';
  cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:45';
  if (fight.nextSibling) stage.insertBefore(cv, fight.nextSibling); else stage.appendChild(cv);
  var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  var P = window.PLAYER, inGame = !!(P && window.SHELL && SHELL.el);
  var crates = [], ingots = [], LOG = [], cnt = 0, lastKill = null, bossT = -1e9, doneWave = {}, useWC = false, paused = false, stat = { crates: 0, paid: 0, iron: 0 };
  function lg(k, v) { LOG.push([k, v, Math.round(performance.now())]); if (LOG.length > 200) LOG.shift(); }
  function R(v) { return Math.round(v); }

  /* ------------------------------------------------------------ the sprites (art px). O ink, h/l/m/d the wood ramp, b/B the iron band, g/G the brass lock, k the dark inside */
  var PAL = { O: '#0A0503', h: '#E0A860', l: '#C08A4C', m: '#A8733E', d: '#7C4F29', e: '#5A3618', b: '#3C3C58', B: '#8C8CA8', g: '#FFC440', G: '#E07A10', k: '#1A0E06', y: '#FFE27A', W: '#E8ECF8', n: '#5A5A78' };
  function spr(map, x, y, k) { k = k || 1; for (var r = 0; r < map.length; r++) { var row = map[r]; for (var c = 0; c < row.length; c++) { var ch = row[c]; if (ch === '.') continue; g.fillStyle = PAL[ch]; g.fillRect(x + c * k, y + r * k, k, k); } } }
  var INGOT = ['..OOOOOOOOO..', '.OWWWWWWWWWO.', '.OBBBBBBBBBO.', 'OBBBBBBBBBBBO', 'OnnnnnnnnnnnO', 'OOOOOOOOOOOOO'];   /* an iron bar, side view */
  var COIN = ['yyg', 'ygG', 'gGG'];

  /* ------------------------------------------------------------ a crate */
  function drop(sx, why) { var sea = 1; try { sea = SL.state().sea || 1; } catch (e) { }
    var mul = 1; try { if (window.TRAIN && TRAIN.mul) mul = +TRAIN.mul('coins') || 1; } catch (e) { }
    var x = R(Math.max(KN.gapX[0], Math.min(KN.gapX[1], sx || 900)) / 2),   /* [318-C] ON the spot where the last enemy fell */
       coins = Math.max(1, R((KN.coinBase + KN.coinSea * sea) * mul)), iron = Math.random() < KN.ironChance;
    var c = { x: x - 20, age: 0, coins: coins, iron: iron, paid: false, seed: (Math.random() * 1e6) | 0, bits: [] };
    for (var i = 0; i < KN.bits; i++) { var u = i / (KN.bits - 1) - 0.5; c.bits.push({ vx: u * 150 + ((c.seed >> i) % 9) - 4, vy: -120 - ((c.seed >> (i + 3)) % 60) - (1 - Math.abs(u) * 2) * 40, big: i % 3 === 0 }); }
    crates.push(c); stat.crates++; lg('crate', { x: x * 2, coins: coins, iron: iron, why: why }); return c; }
  function payCrate(c) { c.paid = true; var sx = (c.x + 20) * 2, sy = (KN.groundY - 20) * 2;
    try { SL.addCoins(c.coins, sx, sy); } catch (e) { } stat.paid += c.coins;
    if (c.iron) giveIron(1, sx, sy - 20, 'crate'); lg('paid', { coins: c.coins, iron: c.iron }); }
  function giveIron(n, sx, sy, why) { if (inGame) { try { P.items = P.items || {}; P.items.iron = (+P.items.iron || 0) + n; P.changed('items'); } catch (e) { } } stat.iron += n; showIron(n, sx, sy); lg('iron', { n: n, why: why }); }
  function showIron(n, sx, sy) { ingots.push({ x: R(sx / 2) - 6, y: R(sy / 2), age: 0, n: n });
    if (hud) { var t = document.createElement('div'); t.className = 'pops-iron'; t.textContent = '+' + n + ' IRON'; t.style.left = R(sx) + 'px'; t.style.top = R(sy - 40) + 'px'; hud.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, KN.ironMs + 100); } }

  /* [318-C] the crate RE-BAKED at twice the art size (40 x 23 art px = 80 x 46 screen px; ART-DIRECTION R0/R8: one pixel size, a bigger object is re-drawn, never scaled):
     flat tones, a 1 art px #0A0503 outline, three planks with seams, two iron bands with rivets, a brass lock plate */
  var CW = 40, BH = 15, LH = 8;
  function box(x, y, w, h, col) { g.fillStyle = PAL[col] || col; g.fillRect(x, y, w, h); }
  function body(x, y) {
    box(x, y, CW, BH, 'O');
    box(x + 1, y, CW - 2, BH - 1, 'm');
    for (var p = 0; p < 3; p++) { var py = y + 1 + p * 4; box(x + 1, py, CW - 2, 1, p ? 'l' : 'h'); box(x + 1, py + 3, CW - 2, 1, 'e'); box(x + 1, py + 2, CW - 2, 1, 'd'); }
    [5, 32].forEach(function (bx) { box(x + bx, y, 3, BH - 1, 'b'); box(x + bx, y, 1, BH - 1, 'B'); box(x + bx + 1, y + 2, 1, 1, 'B'); box(x + bx + 1, y + 7, 1, 1, 'B'); box(x + bx + 1, y + 11, 1, 1, 'B'); });
    box(x + 1, y + BH - 2, CW - 2, 1, 'e'); }
  function lock(x, y) { box(x + 17, y - 1, 6, 6, 'O'); box(x + 18, y, 4, 4, 'g'); box(x + 18, y, 4, 1, 'y'); box(x + 21, y + 1, 1, 3, 'G'); box(x + 19, y + 2, 2, 2, 'k'); }
  function lidClosed(x, y) {   /* y = the lid's top row; LH rows, its bottom edge sits on the body */
    box(x + 1, y, CW - 2, LH, 'O'); box(x, y + 1, CW, LH - 1, 'O');
    box(x + 2, y + 1, CW - 4, 1, 'h'); box(x + 1, y + 2, CW - 2, 2, 'l'); box(x + 1, y + 4, CW - 2, 2, 'm'); box(x + 1, y + 6, CW - 2, 1, 'd');
    [5, 32].forEach(function (bx) { box(x + bx, y + 1, 3, LH - 2, 'b'); box(x + bx, y + 1, 1, LH - 2, 'B'); box(x + bx + 1, y + 3, 1, 1, 'B'); }); }
  function lidHalf(x, y) {   /* tilted back: its top face seen as a thin strip */
    box(x + 1, y, CW - 2, 4, 'O'); box(x, y + 1, CW, 3, 'O'); box(x + 2, y + 1, CW - 4, 1, 'h'); box(x + 1, y + 2, CW - 2, 1, 'l');
    [5, 32].forEach(function (bx) { box(x + bx, y + 1, 3, 2, 'b'); box(x + bx, y + 1, 1, 2, 'B'); }); }
  function lidOpen(x, y, glint) {   /* fully open: the lid's inside face stands up behind the box; the mouth is full of gold */
    var ty = y - 10; box(x + 1, ty, CW - 2, 11, 'O'); box(x + 2, ty + 1, CW - 4, 9, 'd'); box(x + 2, ty + 1, CW - 4, 1, 'm'); box(x + 2, ty + 9, CW - 4, 1, 'e');
    [5, 32].forEach(function (bx) { box(x + bx, ty + 1, 3, 9, 'n'); box(x + bx, ty + 1, 1, 9, 'b'); });
    box(x, y, CW, 4, 'O'); box(x + 1, y + 1, CW - 2, 3, 'k');   /* the rim and the dark inside */
    for (var i = 0; i < 17; i++) { var cx = x + 2 + i * 2 + (i % 2), hy = (i * 7) % 3; box(cx, y + 1 - hy, 2, 2 + hy, i % 3 ? 'g' : 'G'); box(cx, y + 1 - hy, 1, 1, 'y'); }   /* the heap of doubloons, its top above the rim */
    if (glint) { box(x + 12, y - 4, 1, 3, 'W'); box(x + 11, y - 3, 3, 1, 'W'); box(x + 27, y - 3, 1, 3, 'W'); box(x + 26, y - 2, 3, 1, 'W'); } }
  var COIN2 = ['.yy.', 'yygG', 'ygGG', '.GG.'];
  function drawCrate(c) { var a = c.age, gy = KN.groundY, x = c.x, y, H = BH + LH;
    if (a < KN.fall) { var u = a / KN.fall; y = gy - H - R(KN.fallFrom * (1 - u * u)); }   /* falls under gravity */
    else y = gy - H;
    var land = a - KN.fall, shake = a >= KN.shakeAt && a < KN.open ? (Math.floor((a - KN.shakeAt) / 45) % 2 ? 1 : -1) : 0, alpha = a > KN.fadeAt ? Math.max(0, 1 - Math.floor((a - KN.fadeAt) / 40) / 3) : 1;
    g.globalAlpha = alpha;
    g.fillStyle = 'rgba(10,5,3,0.35)'; g.fillRect(x + 1, gy, CW - 2, 1);   /* shadow (flat) */
    if (land >= 0 && land < 160) { var dp = Math.floor(land / 40); g.fillStyle = '#C8B89A'; g.fillRect(x - 3 - dp, gy - 1 - dp, 2, 1); g.fillRect(x + CW + 1 + dp, gy - 1 - dp, 2, 1); g.fillRect(x - 2 - dp, gy - 2 - dp, 1, 1); g.fillRect(x + CW + 1 + dp, gy - 2 - dp, 1, 1); }   /* landing dust on both sides */
    var bump = land >= 0 && land < 60 ? 1 : 0, shakeUp = shake !== 0 && Math.floor((a - KN.shakeAt) / 90) % 2 ? 1 : 0, by = y + LH + bump;
    if (a < KN.open) { body(x + shake, by); lidClosed(x + shake, y - shakeUp + bump); lock(x + shake, by); }
    else { var o = a - KN.open, L = KN.lidMs;
      if (o < 560) { var rr = 14 + Math.floor(o / 50) * 2; g.fillStyle = 'rgba(255,226,122,0.16)'; g.fillRect(x + CW / 2 - rr, by - R(rr / 2), rr * 2, rr); g.fillStyle = 'rgba(255,226,122,0.26)'; g.fillRect(x + CW / 2 - R(rr / 2), by - R(rr / 4), rr, R(rr / 2)); }   /* the light pool (flat rings) */
      body(x, by);
      if (o < L) { lidClosed(x, y - 5); lock(x, by); }   /* 1: the lid kicks up */
      else if (o < 2 * L) { lidHalf(x, by - 5); lock(x, by); }   /* 2: tilted back */
      else { lidOpen(x, by - 3, Math.floor(o / 120) % 2 === 0); lock(x, by + 1); }   /* 3: fully open, gold inside */
      if (o >= L && o < 300) { var bh = Math.max(2, 18 - Math.floor(o / 30) * 2); g.fillStyle = 'rgba(255,244,216,0.5)'; g.fillRect(x + 3, by - 3 - bh, CW - 6, bh); }   /* the gold light out of the mouth (a flat block that sinks) */
      if (o < KN.burst) c.bits.forEach(function (b) { var t = o / 1000, bx = R(x + CW / 2 + b.vx * t), bb = R(by - 4 + b.vy * t + 380 * t * t); spr(b.big ? COIN2 : COIN, bx - 1, bb); }); }   /* the coins burst out, solid pixels on the art grid */
    g.globalAlpha = 1; }
  function drawIngot(n) { var a = n.age, rise = Math.min(22, R(a / 30)), al = a > KN.ironMs - 300 ? Math.max(0, 1 - Math.floor((a - (KN.ironMs - 300)) / 75) / 4) : 1; g.globalAlpha = al;
    if (a < 300) { var r2 = 3 + Math.floor(a / 50); g.fillStyle = 'rgba(200,208,232,0.3)'; g.fillRect(n.x + 6 - r2, n.y + 2 - rise - r2, r2 * 2, r2 * 2); }
    spr(INGOT, n.x, n.y - rise); g.globalAlpha = 1; }

  /* ------------------------------------------------------------ the loop (real time; stops while the fight is paused or the tab is hidden) */
  var last = 0;
  function frame(now) { var dt = last ? Math.min(100, now - last) : 16; last = now; if (paused || document.hidden) dt = 0;
    g.clearRect(0, 0, 640, 360);
    for (var i = crates.length - 1; i >= 0; i--) { var c = crates[i]; c.age += dt; if (!c.paid && c.age >= KN.pay) payCrate(c); if (c.age >= KN.end) { crates.splice(i, 1); continue; } drawCrate(c); }
    for (i = ingots.length - 1; i >= 0; i--) { var n = ingots[i]; n.age += dt; if (n.age >= KN.ironMs) { ingots.splice(i, 1); continue; } drawIngot(n); }
    requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', function () { last = 0; });

  /* ------------------------------------------------------------ the fight's events */
  SL.on('kill', function (d) { if (d && d.id) lastKill = { x: d.x, y: d.y }; });
  SL.on('boss_dead', function () { bossT = performance.now(); });
  SL.on('pause', function (d) { paused = !!(d && d.on); });
  SL.on('defeat', function () { crates.forEach(function (c) { if (!c.paid) payCrate(c); }); crates = []; });
  function waveDone(n, src) { n = n | 0; if (doneWave[n]) return; doneWave[n] = 1; if (performance.now() - bossT < 200 || (n > 0 && n % 5 === 0)) return;   /* a boss wave pays its own reward */
    cnt++; lg('wave', { n: n, cnt: cnt, src: src }); if (cnt % KN.every === 0) drop(lastKill ? lastKill.x : 900, 'wave ' + n); }
  SL.on('wavecleared', function (d) { useWC = true; waveDone(d && d.n !== undefined ? d.n : (SL.state().wave), 'wavecleared'); });   /* 317-F1's event, when it exists */
  SL.on('cleared', function (d) { if (useWC) return; waveDone(d && d.n, 'cleared'); });
  SL.on('hopback', function () { doneWave = {}; });   /* the same waves again after a defeat: they pop again */

  window.POPS = { knobs: KN, log: LOG, drop: function (sx) { return !!drop(sx, 'test'); }, iron: function (sx, sy, n, why) { giveIron(n || 1, sx, sy, why || 'boss'); },
    showIron: showIron, state: function () { return { crates: crates.length, made: stat.crates, paid: stat.paid, iron: stat.iron, waves: cnt, useWC: useWC }; } };
})();
