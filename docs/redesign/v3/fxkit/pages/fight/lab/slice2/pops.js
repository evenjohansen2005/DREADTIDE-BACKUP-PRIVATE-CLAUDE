/* POPS (brief 317-F2, 2026-12-17): the small crates between bosses. Loaded by shellbridge.js (index.html belongs to 317-F1).
   Every 2nd cleared wave (never a boss wave) a small wooden crate drops just in front of where the last enemy fell (between the captain and the enemy slots,
   where the next wave does not land), shakes, opens BY ITSELF (no tap, no screen takeover) and its doubloons
   fly to the coin counter (SLICE.addCoins -> the HUD's own flying coins); 1 in 5 also gives 1 IRON (PLAYER.items.iron), shown as an ingot rising with "+1 IRON".
   Drawn on its own canvas at ART resolution (640 x 360) shown at 2 screen px per art px, the fight's grid; flat tones, a #0A0503 outline (the chests' ink).
   The whole crate is 1.2 s (the next wave walks in ~0.5 s after a clear): fall 0-220 ms, land, shake 300-540, the lid pops at 540, coins burst, paid at 580, held, gone at 1200.
   Also POPS.iron(x, y, n) for the boss's iron (shellbridge.js). Test hooks: POPS.state(), POPS.knobs, POPS.drop(x) (a crate now), POPS.log. THE NUMBERS ARE MINE (NOTES-lever.md). */
(function () {
  'use strict';
  var SL = window.SLICE; if (!SL || !SL.on) return;
  var KN = { every: 2, ironChance: 0.2, coinBase: 12, coinSea: 4, fall: 220, shakeAt: 300, open: 540, pay: 580, fadeAt: 1050, end: 1200, groundY: 249, fallFrom: 46, ironMs: 1500, inFront: 150, gapX: [560, 700] };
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
  var LID = [
    '..OOOOOOOOOOOOOOOO..',
    '.OhhhhhhhhhhhhhhhhO.',
    'OlllBllllllllllllBlO',
    'OmmmbmmmmmmmmmmmmbmO',
    'OOOOOOOOOggOOOOOOOOO'];
  var BODY = [
    'OlllBllllgGlllllBllO',
    'OmmmbmmmmGGmmmmmbmmO',
    'OmmmbmmmmmmmmmmmbmmO',
    'OdddbdddddddddddbddO',
    'OdddbdddddddddddbddO',
    'OeeebeeeeeeeeeeebeeO',
    'OOOOOOOOOOOOOOOOOOOO'];
  var OPEN = [   /* the lid thrown back: seen edge-on behind the box, and the dark inside with a glint */
    '..OOOOO.............',
    '.OhlllO.............',
    '.OlmmmO.............',
    '.OmmmdO.............',
    '.OmmddO.............',
    'OOOOOOOOOOOOOOOOOOOO',
    'OkkkkkkkykkkkkykkkkO'];
  function spr(map, x, y) { for (var r = 0; r < map.length; r++) { var row = map[r]; for (var c = 0; c < row.length; c++) { var ch = row[c]; if (ch === '.') continue; g.fillStyle = PAL[ch]; g.fillRect(x + c, y + r, 1, 1); } } }
  var INGOT = ['..OOOOOOOOO..', '.OWWWWWWWWWO.', '.OBBBBBBBBBO.', 'OBBBBBBBBBBBO', 'OnnnnnnnnnnnO', 'OOOOOOOOOOOOO'];   /* an iron bar, side view */
  var COIN = ['yyg', 'ygG', 'gGG'];

  /* ------------------------------------------------------------ a crate */
  function drop(sx, why) { var sea = 1; try { sea = SL.state().sea || 1; } catch (e) { }
    var mul = 1; try { if (window.TRAIN && TRAIN.mul) mul = +TRAIN.mul('coins') || 1; } catch (e) { }
    var x = R(Math.max(KN.gapX[0], Math.min(KN.gapX[1], (sx || 900) - KN.inFront)) / 2),   /* just in front of where the last enemy fell: the next wave lands on the slot itself */
       coins = Math.max(1, R((KN.coinBase + KN.coinSea * sea) * mul)), iron = Math.random() < KN.ironChance;
    var c = { x: x - 10, age: 0, coins: coins, iron: iron, paid: false, seed: (Math.random() * 1e6) | 0, bits: [] };
    for (var i = 0; i < 9; i++) c.bits.push({ vx: (i - 4) * 14 + ((c.seed >> i) % 7) - 3, vy: -70 - ((c.seed >> (i + 3)) % 50) });
    crates.push(c); stat.crates++; lg('crate', { x: x * 2, coins: coins, iron: iron, why: why }); return c; }
  function payCrate(c) { c.paid = true; var sx = (c.x + 10) * 2, sy = (KN.groundY - 10) * 2;
    try { SL.addCoins(c.coins, sx, sy); } catch (e) { } stat.paid += c.coins;
    if (c.iron) giveIron(1, sx, sy - 20, 'crate'); lg('paid', { coins: c.coins, iron: c.iron }); }
  function giveIron(n, sx, sy, why) { if (inGame) { try { P.items = P.items || {}; P.items.iron = (+P.items.iron || 0) + n; P.changed('items'); } catch (e) { } } stat.iron += n; showIron(n, sx, sy); lg('iron', { n: n, why: why }); }
  function showIron(n, sx, sy) { ingots.push({ x: R(sx / 2) - 6, y: R(sy / 2), age: 0, n: n });
    if (hud) { var t = document.createElement('div'); t.className = 'pops-iron'; t.textContent = '+' + n + ' IRON'; t.style.left = R(sx) + 'px'; t.style.top = R(sy - 40) + 'px'; hud.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, KN.ironMs + 100); } }

  function drawCrate(c) { var a = c.age, gy = KN.groundY, x = c.x, y, top;
    if (a < KN.fall) { var u = a / KN.fall; y = gy - 12 - R(KN.fallFrom * (1 - u * u)); }   /* falls under gravity */
    else y = gy - 12;
    var land = a - KN.fall, shake = a >= KN.shakeAt && a < KN.open ? (Math.floor((a - KN.shakeAt) / 50) % 2 ? 1 : -1) : 0, alpha = a > KN.fadeAt ? Math.max(0, 1 - Math.floor((a - KN.fadeAt) / 50) / 3) : 1;
    g.globalAlpha = alpha;
    /* shadow (flat) */
    g.fillStyle = 'rgba(10,5,3,0.35)'; g.fillRect(x + 1, gy, 18, 1);
    if (land >= 0 && land < 120) { var dp = Math.floor(land / 40); g.fillStyle = '#C8B89A'; g.fillRect(x - 2 - dp, gy - 1 - dp, 2, 1); g.fillRect(x + 20 + dp, gy - 1 - dp, 2, 1); g.fillRect(x - 1 - dp, gy - 2, 1, 1); g.fillRect(x + 20 + dp, gy - 2, 1, 1); }
    var bump = land >= 0 && land < 60 ? 1 : 0, shakeUp = shake !== 0 && Math.floor((a - KN.shakeAt) / 100) % 2 ? 1 : 0;
    if (a < KN.open) { spr(BODY, x + shake, y + 5 + bump); spr(LID, x + shake, y - shakeUp + bump); }
    else { var o = a - KN.open;
      /* the light pool (flat rings) */
      if (o < 500) { var rr = 6 + Math.floor(o / 60); g.fillStyle = 'rgba(255,226,122,0.18)'; g.fillRect(x + 10 - rr, y + 4 - R(rr / 2), rr * 2, rr); g.fillStyle = 'rgba(255,226,122,0.28)'; g.fillRect(x + 10 - R(rr / 2), y + 4 - R(rr / 4), rr, R(rr / 2)); }
      var lift = o < 80 ? -4 : o < 160 ? -2 : 0; spr(BODY, x, y + 5); spr(OPEN, x, y - 2 + lift);
      /* the coins burst out (solid pixels on the grid) */
      if (o < 420) c.bits.forEach(function (b) { var t = o / 1000, bx = R(x + 9 + b.vx * t), by = R(y + 4 + b.vy * t + 260 * t * t); spr(COIN, bx, by); }); }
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
