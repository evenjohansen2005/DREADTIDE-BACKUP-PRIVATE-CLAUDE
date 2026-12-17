/* THE BATTLE PASS, SEASON 1: THE GHOST FLEET (pages/pass, brief 284b final, 2026-12-17).
   Based on the concept RAISE THE FLEET (lab/c274/raise): the prize IS the progress bar. The ghost flagship lies sunk; the ghost-light climbs her
   one notch per tier. From THE CHASE: the SEASON MAP tab (all 30 tiers on one sea chart). From LOOT WALL: the candy claim cards.
   Tabs: REWARDS · QUESTS (quests give pass XP; his 275: quests are a tab here, not a page) · SEASON MAP.
   Premium carries POWER (his Q3, DECISIONS 2026-12-17 02:44). The engine and the 60 rewards are in kit.js.
   ?alt=1 = the one alternative take on the main screen (ship on top, a row of five cards).  ?tab=quests|map  ?dev=1 shows the test button. */
(function () {
  'use strict';
  var K = KIT, g, tab = 'rewards', alt = false, sel = 6, shownP = null, tierUpT = -1e9, SX = 770, SB = 572, SH = 440, SHIPS = {}, chap = 1, chapT = -1e9, qset = 'daily', QUESTS = null;
  function prog() { return Math.min(30, K.tier() + K.xpIn() / K.XPT); }
  function setSel(n) { sel = K.clamp(n, 1, 30); chap = Math.floor((sel - 1) / 5); }
  function setChap(c) { c = K.clamp(c, 0, 5); if (c !== chap) { chap = c; chapT = KIT.V.t; } }
  function gy(p) { return SB - (p - 1) / 29 * SH; }
  function tint(c, col) { var o = K.mk(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return o; }
  function shipSet(s) { if (SHIPS[s]) return SHIPS[s]; var lit = K.galleon('ghost', s); return (SHIPS[s] = { lit: lit, sil: tint(lit, '#0A2230'), br: tint(lit, '#7CFFB2') }); }

  /* ================= the sea the fleet lies in ================= */
  function scene(t, water) { var sky = ['#241640', '#35204F', '#55305F', '#8A4270'], wl = water || 96; for (var i = 0; i < 4; i++) { g.fillStyle = sky[i]; g.fillRect(0, i * wl / 4, 1280, wl / 4 + 1); }
    for (var s = 0; s < 22; s++) { g.fillStyle = s % 3 ? '#B8A8E0' : '#FFFFFF'; g.fillRect(K.snap(K.hash(s, 1) * 1280), K.snap(K.hash(s, 2) * (wl - 30)), 2, 2); }
    for (var b = 0; b < 8; b++) { g.fillStyle = K.mix('#14506E', '#040C1A', b / 7); g.fillRect(0, wl + b * 62, 1280, 62); }
    g.fillStyle = '#E8FFF9'; for (var x = 0; x < 1280; x += 24) g.fillRect(x + K.snap(Math.sin(t / 700 + x) * 4), wl - 2 + (x / 24 % 2) * 2, 14, 2); g.fillStyle = '#2E86A0'; g.fillRect(0, wl, 1280, 4);
    g.fillStyle = '#081420'; g.fillRect(0, 562, 1280, 22); g.fillStyle = '#0E2030'; for (var m = 0; m < 9; m++) K.ell(g, 60 + m * 160, 566, 90, 10); }
  /* the flagship: dark above the ghost-light line, alive below it. o: cx, bottom, s (art scale), yL (line), x1 (where the line ends) */
  function ship(t, o) { var Q = shipSet(o.s), w = Q.lit.width * 2, h = Q.lit.height * 2, x0 = K.snap(o.cx - w / 2), y0 = o.bottom - h + K.bobY(0, 1), yL = K.snap(o.yL);
    g.save(); g.beginPath(); g.rect(0, 100, 1280, 462); g.clip(); K.glow(o.cx, yL + 30, 240, K.GHOST, 0.06); g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, 1280, yL); g.clip(); g.drawImage(Q.sil, x0, y0, w, h); g.globalAlpha = 0.32; g.drawImage(Q.lit, x0, y0, w, h); g.restore();
    g.save(); g.beginPath(); g.rect(0, yL, 1280, 600); g.clip(); g.drawImage(Q.lit, x0, y0, w, h); g.globalAlpha = 0.26; g.drawImage(Q.br, x0, y0, w, h); g.globalAlpha = 1; K.shine(x0, yL, w, o.bottom - yL, 4200, 0, 0.18); g.restore();
    g.fillStyle = '#0A1226'; g.fillRect(x0 - 20, yL - 4, o.x1 - x0 + 20, 8); g.fillStyle = K.GHOST; g.fillRect(x0 - 18, yL - 2, o.x1 - x0 + 16, 4); g.fillStyle = '#E8FFF9'; g.fillRect(x0 - 18, yL - 2, o.x1 - x0 + 16, 2);
    for (var i = 0; i < 9; i++) { var ph = ((t / 900 + K.hash(i, 6)) % 1); K.spark(x0 + K.hash(i, 5) * w, yL - ph * 40, ph < 0.5 ? 2 : 1, K.GHOST); }
    for (var b = 0; b < 14; b++) { var by = o.bottom - ((t / (16 + b % 4 * 4) + K.hash(b, 8) * 400) % (o.bottom - yL + 20)); g.fillStyle = 'rgba(160,255,220,0.5)'; g.fillRect(K.snap(x0 + K.hash(b, 9) * w), K.snap(by), 4, 4); }
    K.hit(x0 + 40, y0 + 30, w - 80, h - 40, 'ship', function () { K.film('fleet'); }); }

  /* ================= FIX ROUND 284c: SHE RISES. The waterline is fixed; the flagship comes up out of the sea tier by tier. What is above the water is lit and
     alive (her story light: rim, portholes, lanterns, torn sails); what is still under it is a dark shape. Tier 7 of 30 = her mast tops are out. One sprite, 4 px per art px. ================= */
  var WL = 350, SILS = {};
  /* how far she is out of the sea: an even climb to tier 29, and the last tier is the breach (the hull comes clear) */
  function rf(p) { return p <= 29 ? (p - 1) / 28 * 0.8 : 0.8 + Math.min(1, p - 29) * 0.2; }
  function dusk(t) { var sky = ['#1A1238', '#241640', '#30204E', '#44285A', '#5E3066', '#7E3C6E', '#A04E74']; for (var i = 0; i < 7; i++) { g.fillStyle = sky[i]; g.fillRect(0, i * 50, 1280, 50); }
    for (var s = 0; s < 40; s++) { g.fillStyle = s % 3 ? '#B8A8E0' : '#FFFFFF'; g.fillRect(K.snap(K.hash(s, 1) * 1280), K.snap(K.hash(s, 2) * 250), 2, 2); }
    K.ell2(900, 130, 44, 44, '#0A1226'); K.ell2(900, 130, 40, 40, '#FFF0C8'); K.ell2(888, 120, 10, 10, '#E8D4A0'); K.ell2(912, 146, 6, 6, '#E8D4A0');
    for (var b = 0; b < 6; b++) { g.fillStyle = K.mix('#17566E', '#050E1C', b / 5); g.fillRect(0, WL + b * 40, 1280, 40); }
    g.fillStyle = '#F6D6B0'; for (var m = 0; m < 9; m++) g.fillRect(852 + m * 8 + (m % 2) * 4, WL + 6 + m * 6, 96 - m * 8, 2);   /* the moon on the water */ }
  function foam(t, x0, x1) { g.fillStyle = '#2E86A0'; g.fillRect(0, WL, 1280, 4); g.fillStyle = '#E8FFF9'; for (var x = 0; x < 1280; x += 24) g.fillRect(x + K.snap(Math.sin(t / 700 + x) * 4), WL - 2 + (x / 24 % 2) * 2, 14, 2);
    if (x1 > x0) for (var f = x0; f < x1; f += 16) g.fillRect(K.snap(f + Math.sin(t / 300 + f) * 4), WL - 4 - ((f / 16) % 2) * 2, 10, 4); }
  function riseShip(t, cx, frac, id) { var sp = K.ghostShip(2), w = sp.width * 2, h = sp.height * 2,   /* 316: drawn with 2x the art pixels at the page's 2 px (was 1x at 4 px: a mixel once she is seen) */ draft = 44, x0 = K.snap(cx - w / 2), top = WL + draft - h + Math.round((1 - frac) * (h - draft + 8) / 4) * 4 + (frac > 0.02 ? K.bobY(0, 1) : 0);
    var sil = SILS.a || (SILS.a = tint(sp, '#0B2C3A')), out = WL - top;
    if (out > 0) { K.glow(cx, WL - Math.min(out, 240) / 2, 150 + out * 0.5, K.GHOST, 0.05); }
    g.save(); g.beginPath(); g.rect(0, WL, 1280, 300); g.clip(); g.drawImage(sil, x0, top, w, h); g.globalAlpha = 0.62; g.drawImage(sp, x0, top, w, h); g.globalAlpha = 1; g.restore();   /* 316: 0.3 -> 0.62, she reads under the water */
    g.save(); g.beginPath(); g.rect(0, 0, 1280, WL); g.clip(); g.drawImage(sp, x0, top, w, h); g.restore();
    foam(t, out > 8 ? x0 + 60 : 0, out > 8 ? x0 + w - 60 : 0);
    if (out > 8) for (var i = 0; i < 6; i++) { var ph = ((t / 1100 + K.hash(i, 6)) % 1); K.spark(x0 + 80 + K.hash(i, 5) * (w - 160), WL - 10 - ph * Math.min(out, 120), ph < 0.5 ? 2 : 1, K.GHOST); }
    for (var b = 0; b < 12; b++) { var by = 584 - ((t / (16 + b % 4 * 4) + K.hash(b, 8) * 400) % 230); g.fillStyle = 'rgba(160,255,220,0.5)'; g.fillRect(K.snap(x0 + K.hash(b, 9) * w), K.snap(by), 4, 4); }
    K.hit(x0 + 60, Math.max(60, top), w - 120, Math.min(h, 584 - Math.max(60, top)), id || 'ship', function () { K.film('fleet'); }); }

  /* ================= the top strip: three tabs, the tier, the XP ================= */
  function bar(t) { var dt = K.tier(), L = K.readyList().length, qn = questsReady();
    [['rewards', 'REWARDS', 16, 172, L], ['quests', 'QUESTS', 194, 158, qn], ['map', 'SEASON MAP', 358, 206, 0]].forEach(function (q) { var on = tab === q[0]; K.btn('tab_' + q[0], q[2], on ? 6 : 8, q[3], 46, on ? 'gold' : 'navy', q[1], { fn: function () { tab = q[0]; }, px: 26, shine: false }); if (q[4] && !on) K.sticker('' + q[4], q[2] + q[3] - 12, 12, '#F0364A', 0, 22); });
    K.rr(588, 8, 124, 44, '#0A1226'); K.rr(590, 10, 120, 40, '#24346A'); g.fillStyle = '#3A4C9A'; g.fillRect(594, 12, 112, 4); K.txt('TIER ' + dt, 650, 40, 24, '#FFE268', 'center', {});   /* 316: a label, not a gold button (the eye went to it first) */ K.xpBar(720, 10, 224, 40);
    K.sticker('SEASON 1 ' + K.SEASON_TXT, 1108, 30, '#F0364A');
    if (t - tierUpT < 1300 && !K.fast) K.title('TIER UP!', tab === 'quests' ? 980 : 678, tab === 'map' ? 130 : 250, 48, K.GHOST, 'center'); }

  /* ================= WALL's candy claim card: the prize bigger than its card, one line of what it is, one button ================= */
  function prizeCard(track, n, x, y, w, h, t) { var rw = K.rwOf(track, n), st = K.stateOf(track, n), col = K.RC[rw.r], dt = K.tier(), hot = st === 'ready', P = track === 'p', id = (P ? 'pc' : 'fc');
    K.candy(x, y, w, h, P && st === 'locked' ? '#8A44D0' : K.mix(col, '#FFFFFF', hot ? 0.12 : 0), P && st === 'locked' ? '#3A1670' : K.RD[rw.r], { shine: hot ? 3400 : 0, phase: P ? 1700 : 300, dim: st === 'claimed' ? 0.4 : 0 });
    var ih = K.itemH(rw, 'M'), hx = x + 88, hy = y + 112 + (hot ? K.bobY(P ? 2 : 0) : 0); if (st === 'claimed') g.globalAlpha = 0.6; K.orbit(hx, hy - ih / 2, 84, 22, hot ? 5 : 0, '#FFFFFF', false); K.item(rw, hx, hy + (rw.k === 'chest' ? 6 : 0), 'M', t); K.orbit(hx, hy - ih / 2, 84, 22, hot ? 5 : 0, '#FFFFFF', true); g.globalAlpha = 1;
    K.sticker(P ? 'PREMIUM' : 'FREE', x + w - (P ? 64 : 46), y + 2, P ? '#7A3AB8' : '#1E8AD8', 5, 22);
    K.title(rw.name[0] + (hot && !rw.name[1] ? '!' : ''), x + 176, y + 46, 36, '#FFFFFF', 'left', w - 236); K.txt(rw.name[1] + (hot && rw.name[1] ? '!' : ''), x + 178, y + 72, 26, K.mix(col, '#FFFFFF', 0.55), 'left', { ow: 5, maxW: w - 190 });
    if (rw.oddsNote) K.txt('ODDS SHOWN WHEN USED', x + 16, y + h - 12, 22, '#FFE878', 'left', { ow: 5, maxW: w - 30 }); else K.txt(K.what(rw).toUpperCase(), x + 16, y + h - 12, 22, '#FFFFFF', 'left', { ow: 5, maxW: w - 30 });   /* 289: a BOUGHT luck or reroll cell */
    var bx = x + 176, by = y + 82;
    if (st === 'ready') { var many = K.readyList().length > 1;   /* 316: one gold NEXT: with 2+ ready, CLAIM ALL is gold and this CLAIM is navy */
      K.btn(id + '_claim', bx, by, 190, 54, many ? 'navy' : 'gold', 'CLAIM', { fn: function () { K.claim(track, n, { x: hx, y: hy - ih / 2 }); }, bob: !many, px: 34, phase: P ? 2 : 0 }); }
    else if (st === 'claimed') { K.tickMark(bx + 16, by + 26); K.txt('CLAIMED', bx + 40, by + 36, 28, '#C8FFD8', 'left', { ow: 5 }); }
    else if (st === 'locked') { K.btn(id + '_unlock', bx, by, 190, 54, 'plum', 'PREMIUM', { fn: K.openOffer, px: 28, shine: false }); K.lockMark(bx + 190, by + 8); }
    else { K.rr(bx, by + 4, 190, 44, '#0A1226'); K.rr(bx + 2, by + 6, 186, 40, '#16203E'); K.txt((n - dt) + (n - dt === 1 ? ' TIER AWAY' : ' TIERS AWAY'), bx + 95, by + 35, 24, '#C8D0DC', 'center', { ow: 0, maxW: 170 }); if (P && !K.S.premium) K.lockMark(bx + 190, by + 8); }
    if (rw.k === 'skill' || rw.k === 'fleet') K.hit(x, y, 170, h, id + '_film', function () { K.film(rw.k === 'fleet' ? 'fleet' : rw.id); }); }
  function premiumPill(x, y, w, h) { var L = K.readyList();
    if (!K.S.premium) { var pr = K.premReady(), wait = L.length > 0, sx = wait ? 88 : 0, sy = wait ? 8 : 0;   /* 316: while a CLAIM waits, PREMIUM steps down (smaller, still)  */
      K.btn('premium', x + sx, y + sy, w - sx * 2, h - sy * 2, 'lime', 'PREMIUM ' + K.PRICE, { robux: true, fn: K.openOffer, px: wait ? 28 : 36, bob: !wait, phase: 3 });
      if (!alt && pr > 0) K.txt(pr === 1 ? '1 MORE PRIZE WITH PREMIUM' : pr + ' MORE PRIZES WITH PREMIUM', x + w / 2, y - 6 + sy, 24, wait ? '#C8D0DC' : '#FFE878', 'center', {}); }
    else if (L.length) { KIT.V.allFrom = { x: x + w / 2, y: y - 20 }; K.btn('claimall', x, y, w, h, 'gold', 'CLAIM ALL (' + L.length + ')', { fn: K.claimAll, px: 34, bob: true }); }
    else { K.rr(x, y + 8, w, h - 16, '#0A1226'); K.rr(x + 2, y + 10, w - 4, h - 20, '#16203E'); K.txt('ALL CLAIMED. KEEP SAILING.', x + w / 2, y + h / 2 + 8, 24, '#C8FFD8', 'center', { ow: 0 }); } }

  /* ================= REWARDS (the main screen) ================= */
  var SHORT = { regular: 'REGULAR', gold: 'GOLD', diamond: 'DIAMOND', ruby: 'RUBY', deepsea: 'DEEP-SEA', kraken: "KRAKEN'S" };
  function shortName(rw) { if (rw.short) return rw.short; return rw.k === 'skill' ? 'SKILL' : rw.k === 'fleet' ? 'FLEET' : rw.k === 'reroll' ? rw.c.toUpperCase() + ' x' + rw.n : (rw.k === 'gems' || rw.k === 'beli' || rw.k === 'mat' || rw.k === 'pearl') ? rw.name[0] + ' ' + rw.name[1] : rw.name[0]; }
  function ly(n) { return 562 - (n - 1) / 29 * 448; }
  /* THE LADDER: the six milestone tiers. One tile = its number, the free prize, the premium prize, both names. One marker when something waits: a gold frame and a gold "!" */
  function ladder(t) { var gx = 976, dt = K.tier(), yb = K.snap(ly(shownP));
    g.fillStyle = '#0A1226'; g.fillRect(gx - 6, ly(30) - 6, 12, 460); g.fillStyle = '#3A4A66'; g.fillRect(gx - 4, ly(30) - 4, 8, 456); g.fillStyle = K.GHOST; g.fillRect(gx - 4, yb, 8, 562 - yb + 4);
    for (var n = 1; n <= 30; n++) { var y = K.snap(ly(n)); g.fillStyle = '#0A1226'; g.fillRect(gx - 10, y - 4, 20, 8); g.fillStyle = n <= dt ? '#E8FFF9' : '#6A7A96'; g.fillRect(gx - 8, y - 2, 16, 4); }
    [30, 25, 20, 15, 10, 5].forEach(function (n) { var fr = K.FREE[n - 1], pr = K.PREM[n - 1], y = K.snap(ly(n)), sf = K.stateOf('f', n), sp = K.stateOf('p', n), x = 996, w = 272, hh = 72, yy = y - 36, on = sel === n, wait = sf === 'ready' || sp === 'ready';
      g.fillStyle = '#0A1226'; g.fillRect(gx + 4, y - 4, x - gx, 8); g.fillStyle = n <= dt ? K.GHOST : '#6A7A96'; g.fillRect(gx + 4, y - 2, x - gx, 4);
      K.rr(x, yy, w, hh, wait ? '#FFD23C' : on ? '#FFFFFF' : '#0A1226'); K.rr(x + 4, yy + 4, w - 8, hh - 8, '#101A3C'); g.fillStyle = K.mix(K.RC[fr.r], '#0C1430', 0.7); g.fillRect(x + 36, yy + 4, 64, hh - 8); g.fillStyle = K.mix(K.RC[pr.r], '#2A0E4E', 0.66); g.fillRect(x + 100, yy + 4, 64, hh - 8);
      g.fillStyle = n <= dt ? '#2FB84A' : '#3A4A66'; g.fillRect(x + 4, yy + 4, 32, hh - 8); K.txt('' + n, x + 20, yy + (wait ? 34 : 46), 24, '#FFFFFF', 'center', {});
      g.save(); g.beginPath(); g.rect(x + 36, yy + 4, 64, hh - 8); g.clip(); if (sf === 'claimed') g.globalAlpha = 0.45; K.item(fr, x + 68, yy + hh - 4, 'S', t); g.restore(); g.save(); g.beginPath(); g.rect(x + 100, yy + 4, 64, hh - 8); g.clip(); g.globalAlpha = sp === 'claimed' ? 0.45 : 1; K.item(pr, x + 132, yy + (pr.k === 'fleet' ? hh - 14 : hh - 4), 'S', t); g.globalAlpha = 1; g.restore();
      K.txt(shortName(fr), x + 170, yy + 30, 24, sf === 'claimed' ? '#6A7A96' : '#BFE0FF', 'left', { ow: 0 }); K.txt(shortName(pr), x + 170, yy + 58, 24, sp === 'claimed' ? '#6A7A96' : '#E6C2FF', 'left', { ow: 0 });
      if (wait) { K.rr(x + 8, yy + 38, 24, 26, '#0A1226'); K.rr(x + 10, yy + 40, 20, 22, '#FFC02A'); g.fillStyle = '#0A1226'; g.fillRect(x + 18, yy + 44, 4, 8); g.fillRect(x + 18, yy + 54, 4, 4); }
      K.hit(x, yy, w, hh, 'ms' + n, function () { setSel(n); }); });
    /* where you are: a gold bubble on the LEFT of the rail (it never covers a tile) */
    K.rr(gx - 56, yb - 20, 44, 40, '#0A1226'); K.rr(gx - 54, yb - 18, 40, 36, '#FFC02A'); g.fillStyle = '#FFE268'; g.fillRect(gx - 50, yb - 16, 32, 6); g.fillStyle = '#0A1226'; g.fillRect(gx - 12, yb - 4, 8, 8); K.txt('' + dt, gx - 34, yb + 10, 24, '#FFFFFF', 'center', { ink: '#8A4A06' }); }
  function browse(t, x, y, w) { var dt = K.tier(); K.btn('prev', x, y, 50, 46, 'navy', '<', { fn: function () { setSel(sel - 1); }, px: 30 }); K.btn('next', x + w - 50, y, 50, 46, 'navy', '>', { fn: function () { setSel(sel + 1); }, px: 30 });
    K.rr(x + 58, y + 2, w - 116, 42, '#0A1226'); K.rr(x + 60, y + 4, w - 120, 38, sel <= dt ? '#1E5A3A' : '#24346A'); g.fillStyle = 'rgba(255,255,255,0.14)';   /* 316: the tier strip was bright green, the eye's first stop; it is a label, not the NEXT */ g.fillRect(x + 64, y + 6, w - 128, 4);
    K.txt('TIER ' + sel + (sel === dt ? '  ·  YOU ARE HERE' : sel < dt ? '  ·  REACHED' : ''), x + w / 2, y + 33, 26, '#FFFFFF', 'center', { ow: 5, maxW: w - 130 }); }
  function rewards(t) { var dt = K.tier(), leftN = 30 - dt, frac = rf(shownP), L = K.readyList();
    dusk(t); var far = K.ghostShip(0.68), fs = SILS.b || (SILS.b = tint(far, '#0A2634')); g.drawImage(fs, 444, 470, far.width * 2, far.height * 2); g.drawImage(fs, 790, 492, far.width * 2, far.height * 2);
    riseShip(t, 678, frac); ladder(t);
    /* 316: the line sits in the sky above the waterline and points at her: the ghost ship under the water is the WOW, not covered by words */
    K.title(leftN > 0 ? leftN + ' TIERS UNTIL SHE RISES' : 'SHE HAS RISEN, CAPTAIN', 678, 290, 48, '#FFFFFF', 'center'); K.txt(leftN > 0 ? 'THE GHOST FLEET (MYTHICAL SKILL) UNDER THE SEA' : 'GHOST FLEET, MYTHICAL SKILL', 678, 324, 24, '#FF8AA8', 'center', {});
    var two = L.length > 1 && !K.S.premium; K.btn('film', two ? 450 : 568, 528, 220, 46, 'navy', 'WATCH HER FIRE', { fn: function () { K.film('fleet'); }, px: 24 });
    if (two) { KIT.V.allFrom = { x: 104, y: 220 }; K.btn('claimall', 686, 528, 220, 46, 'gold', 'CLAIM ALL (' + L.length + ')', { fn: K.claimAll, px: 24, phase: 1500, bob: true }); }
    if (K.dev) K.btn('addtier', 568, 540, 220, 38, 'navy', '+1 TIER (TEST)', { fn: K.addTier, px: 22 });
    browse(t, 16, 62, 404); prizeCard('f', sel, 16, 130, 404, 164, t); prizeCard('p', sel, 16, 322, 404, 164, t); premiumPill(16, 518, 404, 58); }

  /* ================= THE ALTERNATIVE TAKE (?alt=1): the ship on top, five tiers as a row of cards ================= */
  function altRewards(t) { var dt = K.tier(), Q = shipSet(1.25), hh = Q.lit.height * 2, bot = 318, top = bot - hh, yL = bot - 8 - (shownP - 1) / 29 * (hh - 16), L = K.readyList();
    scene(t, 84); g.fillStyle = '#040C1A'; g.fillRect(0, 320, 1280, 264); for (var b = 0; b < 4; b++) { g.fillStyle = K.mix('#0E2238', '#0A1430', b / 3); g.fillRect(0, 320 + b * 66, 1280, 66); }
    ship(t, { cx: 640, bottom: bot, s: 1.25, yL: yL, x1: 800 }); K.rr(800, K.snap(yL) - 18, 52, 36, '#0A1226'); K.rr(802, K.snap(yL) - 16, 48, 32, '#FFC02A'); K.txt('' + dt, 826, K.snap(yL) + 10, 28, '#FFFFFF', 'center', { ow: 5, ink: '#8A4A06' });
    K.title((30 - dt) + ' TIERS', 250, 120, 44, '#FFFFFF', 'center'); K.title('UNTIL SHE RISES', 250, 160, 34, '#FFFFFF', 'center'); K.txt('GHOST FLEET  ·  MYTHICAL SKILL', 250, 190, 24, '#FF8AA8', 'center', { ow: 5 }); K.txt('PREMIUM TIER 30', 250, 214, 24, '#FF8AA8', 'center', { ow: 5 });
    K.btn('film', 143, 226, 214, 46, 'navy', 'WATCH HER FIRE', { fn: function () { K.film('fleet'); }, px: 24 }); premiumPill(880, 150, 380, 66);
    if (!K.S.premium && L.length > 1) { KIT.V.allFrom = { x: 1070, y: 240 }; K.btn('claimall', 960, 232, 220, 46, 'gold', 'CLAIM ALL (' + L.length + ')', { fn: K.claimAll, px: 26 }); }
    if (K.dev) K.btn('addtier', 16, 62, 156, 40, 'navy', '+1 TIER (TEST)', { fn: K.addTier, px: 22 });
    K.btn('prev', 16, 282, 50, 44, 'navy', '<', { fn: function () { setChap(chap - 1); }, px: 30 }); K.btn('next', 1214, 282, 50, 44, 'navy', '>', { fn: function () { setChap(chap + 1); }, px: 30 }); K.txt('TIERS ' + (chap * 5 + 1) + '-' + (chap * 5 + 5), 78, 314, 26, '#FFFFFF', 'left', { ow: 5 });
    for (var i = 0; i < 5; i++) { var n = chap * 5 + i + 1, rw = K.FREE[n - 1], pr = K.PREM[n - 1], st = K.stateOf('f', n), ps = K.stateOf('p', n), col = K.RC[rw.r], hot = st === 'ready', e = t - chapT - i * 45, k = K.fast || e > 190 ? 1 : e < 0 ? 0 : e < 110 ? 0.9 : 1.04;
      var x0 = 20 + i * 250, y0 = 356, w0 = 240, h0 = 220; if (k === 0) continue; var w = K.snap(w0 * k), h = K.snap(h0 * k), x = K.snap(x0 + (w0 - w) / 2), y = K.snap(y0 + (h0 - h) / 2);
      K.candy(x, y, w, h, K.mix(col, '#FFFFFF', hot ? 0.14 : 0.02), K.RD[rw.r], { shine: hot ? 3200 : 0, phase: i * 500, dim: st === 'claimed' ? 0.42 : 0 }); if (k !== 1) continue;
      var cx = x + 70, hy = y + 74 + (hot ? K.bobY(i) : 0); if (st === 'claimed') g.globalAlpha = 0.55; K.item(rw, cx, hy + (rw.k === 'chest' ? 6 : 0), 'M', t); g.globalAlpha = 1; K.sticker('TIER ' + n, x + 46, y - 22, hot ? '#EE980E' : n <= dt ? '#2FB84A' : '#2A3A7A', -6, 22);
      K.txt(rw.name[0], x + 140, y + 36, 24, '#FFFFFF', 'left', { ow: 5, maxW: 94 }); K.txt(rw.name[1], x + 140, y + 60, 22, K.mix(col, '#FFFFFF', 0.55), 'left', { ow: 4, maxW: 94 });
      if (hot) K.btn('c' + n, x + 30, y + 90, 180, 50, 'gold', 'CLAIM', { fn: (function (nn, xx, yy) { return function () { K.claim('f', nn, { x: xx, y: yy }); }; })(n, cx, hy - 60), bob: true, px: 30, phase: i * 700 });
      else if (st === 'claimed') { K.tickMark(x + 70, y + 114); K.txt('CLAIMED', x + 92, y + 124, 26, '#C8FFD8', 'left', { ow: 5 }); } else { K.rr(x + 30, y + 94, 180, 40, '#0A1226'); K.rr(x + 32, y + 96, 176, 36, '#16203E'); K.txt((n - dt) + (n - dt === 1 ? ' TIER AWAY' : ' TIERS AWAY'), x + 120, y + 123, 24, '#E8ECF4', 'center', { ow: 0 }); }
      var ty = y + 150; K.rr(x + 6, ty, w - 12, 62, '#0A1226'); K.rr(x + 8, ty + 2, w - 16, 58, ps === 'claimed' ? '#2A1E44' : ps === 'ready' ? '#8A44D0' : '#5A2494'); g.fillStyle = '#A066E0'; g.fillRect(x + 14, ty + 4, w - 28, 2);
      K.item(pr, x + 42, ty + 60, 'S', t); K.txt(pr.name[0], x + 80, ty + 28, 22, '#FFFFFF', 'left', { ow: 4, maxW: 118 }); K.txt(pr.name[1], x + 80, ty + 50, 22, '#E8C8FF', 'left', { ow: 4, maxW: 118 });
      if (!K.S.premium) K.lockMark(x + w - 26, ty + 30); else if (ps === 'claimed') K.tickMark(x + w - 26, ty + 30); else if (ps === 'ready') K.sticker('CLAIM', x + w - 44, ty + 6, '#EE980E', 4, 22);
      K.hit(x + 6, ty, w - 12, 62, 'p' + n, (function (nn, xx, yy) { return function () { if (!K.S.premium) K.openOffer(); else K.claim('p', nn, { x: xx, y: yy }); }; })(n, x + 42, ty + 20)); } }

  /* ================= QUESTS: they give pass XP, nothing else ================= */
  /* 289 + 286: the quests and their XP (and the daily quests' gems) come from REWARDS286.pass.quests: 3 DAILY, 5 WEEKLY. A claimed quest is kept in PLAYER.pass.qgot
     for its day or week. Progress is MOCK except HAUL TODAY'S CHEST / HAUL THE DAILY 5 TIMES, which read the real daily (PLAYER.daily). */
  var QMOCK = { chests: 18, rotating: 20, chests150: 64, newsea: 0, fish50: 37, roll3: 3 };   /* MOCK progress (the fight and fishing do not count quests yet) */
  function qday() { return Math.floor(Date.now() / 864e5); } function qweek() { return Math.floor((qday() + 3) / 7); }
  function quests0() { var P = window.PLAYER || {}, RWQ = window.REWARDS286 && REWARDS286.pass.quests, D = P.daily || {}, today = D.last && Math.floor(D.last / 864e5) === qday();
    if (!RWQ) return { daily: [], weekly: [] };
    function need(lb) { var m = /(\d+)/.exec(lb); return m ? +m[1] : 1; }
    function mk(q, per) { var lb = q.label, go = q.go; if (/^ONE OF: /.test(lb)) { var ch = lb.replace(/^ONE OF: /, '').split(' / '), k = qday() % ch.length; lb = ch[k]; go = /FISH/.test(lb) ? 'fishing' : 'fight'; }
      var n = need(lb), have = q.id === 'haul' ? (today ? 1 : 0) : q.id === 'haul5' ? Math.min(5, (D.streak || 0) % 7 + (today ? 0 : 0)) : Math.min(n, QMOCK[q.id] !== undefined ? QMOCK[q.id] : 0);
      if (q.id === 'haul') n = 1; return { id: q.id, per: per, label: lb, need: n, have: have, xp: q.xp, gems: q.gems || 0, go: go.split('|')[0], got: false }; }
    return { daily: RWQ.daily.map(function (q) { return mk(q, 'd'); }), weekly: RWQ.weekly.map(function (q) { return mk(q, 'w'); }) }; }
  function qKey(q) { return q.per + ':' + q.id; } function qPer(q) { return q.per === 'd' ? qday() : qweek(); }
  function qGot(q) { var G = K.S && K.S.qgot; return !!(G && G[qKey(q)] === qPer(q)); }
  function qClaim(q, x, y) { K.S.qgot = K.S.qgot || {}; K.S.qgot[qKey(q)] = qPer(q); q.got = true; K.addXp(q.xp, 832, 190); if (q.gems && window.SHELL && SHELL.coins) { try { SHELL.coins(x, y, q.gems, 'gems'); } catch (e) { } } }
  function questsReady() { var n = 0; ['daily', 'weekly'].forEach(function (k) { QUESTS[k].forEach(function (q) { q.got = qGot(q); if (q.have >= q.need && !q.got) n++; }); }); return n; }
  function quests(t) { var dt = K.tier(); dusk(t); riseShip(t, 980, rf(shownP));
    K.title('QUESTS RAISE HER', 980, 442, 48, '#FFFFFF', 'center'); K.txt('every quest pays pass XP', 980, 474, 24, '#C8FFE0', 'center', {});
    [['daily', 'DAILY', 16, QUESTS.daily.length + ' NEW EVERY DAY'], ['weekly', 'WEEKLY', 172, QUESTS.weekly.length + ' NEW EVERY MONDAY']].forEach(function (q) { var on = qset === q[0]; K.btn('q_' + q[0], q[2], 62, 150, 44, on ? 'gold' : 'navy', q[1], { fn: function () { qset = q[0]; }, px: 24, shine: false }); if (on) K.txt(q[3], 340, 92, 24, '#C8D0DC', 'left', { ow: 5 }); });
    QUESTS[qset].forEach(function (q, i) { q.got = qGot(q); var x = 16, y = 116 + i * 92, w = 660, h = 82, done = q.have >= q.need, id = 'quest' + i;
      K.rr(x, y, w, h, '#0A1226'); K.rr(x + 2, y + 2, w - 4, h - 4, q.got ? '#101832' : done ? '#22407A' : '#16224A'); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 8, y + 4, w - 16, 2);
      K.rr(x + 10, y + 12, 92, 58, '#0A1226'); K.rr(x + 12, y + 14, 88, 54, q.got ? '#1E4A34' : '#1E8A5A'); K.txt('+' + q.xp, x + 56, y + 42, 28, '#FFFFFF', 'center', { ow: 5 }); K.txt('XP', x + 56, y + 62, 22, K.GHOST, 'center', { ow: 4 });
      K.txt(q.label, x + 116, y + 36, 28, q.got ? '#8A96B4' : '#FFFFFF', 'left', { ow: 5, maxW: 370 });
      var bw = 264, f = K.snap((bw - 8) * Math.min(1, q.have / q.need)); K.rr(x + 116, y + 46, bw, 26, '#0A1226'); g.fillStyle = '#0E1630'; g.fillRect(x + 120, y + 50, bw - 8, 18); g.fillStyle = done ? '#FFD23C' : '#4AA0FF'; g.fillRect(x + 120, y + 50, f, 18); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x + 120, y + 50, f, 4);
      K.txt(Math.min(q.have, q.need) + ' / ' + q.need, x + 116 + bw + 12, y + 68, 24, '#FFFFFF', 'left', { ow: 5 });
      if (q.got) { K.tickMark(x + w - 110, y + 40); K.txt('DONE', x + w - 88, y + 50, 26, '#C8FFD8', 'left', { ow: 5 }); }
      else if (done) K.btn(id, x + w - 170, y + 14, 156, 54, 'gold', 'CLAIM', { fn: function () { qClaim(q, x + w - 90, y + 40); K.burst(x + 56, y + 40, K.GHOST, 24, 0.5); }, bob: true, px: 30, phase: i * 600 });
      else K.btn(id, x + w - 170, y + 16, 156, 50, 'navy', 'GO', { fn: function () { try { if (window.SHELL && SHELL.go) SHELL.go(q.go); } catch (e) { } }, px: 28 }); });
    var nx = Math.min(30, dt + 1); if (dt < 30) K.txt('NEXT: TIER ' + nx + '  ' + K.oneLine(K.FREE[nx - 1]), 980, 520, 24, '#FFE878', 'center', {}); }

  /* ================= SEASON MAP (from THE CHASE): all 30 tiers on one sea chart, your boat on the ring ================= */
  var PTS = [], NODE = [], BOAT = null, FX = 630, FBY = 446;
  (function path() { var L = 92, Rr = 900, T = 164, B = 520, rad = 72, x, y, a, st = 2;
    for (x = 300; x >= L + rad; x -= st) PTS.push([x, B]); for (a = Math.PI / 2; a <= Math.PI; a += st / rad) PTS.push([L + rad + Math.cos(a) * rad, B - rad + Math.sin(a) * rad]);
    for (y = B - rad; y >= T + rad; y -= st) PTS.push([L, y]); for (a = Math.PI; a <= Math.PI * 1.5; a += st / rad) PTS.push([L + rad + Math.cos(a) * rad, T + rad + Math.sin(a) * rad]);
    for (x = L + rad; x <= Rr - rad; x += st) PTS.push([x, T]); for (a = Math.PI * 1.5; a <= Math.PI * 2; a += st / rad) PTS.push([Rr - rad + Math.cos(a) * rad, T + rad + Math.sin(a) * rad]);
    for (y = T + rad; y <= B - rad; y += st) PTS.push([Rr, y]); for (a = 0; a <= Math.PI / 2; a += st / rad) PTS.push([Rr - rad + Math.cos(a) * rad, B - rad + Math.sin(a) * rad]);
    for (x = Rr - rad; x >= 392; x -= st) PTS.push([x, B]); for (var i = 1; i <= 29; i++) NODE[i] = Math.round((i - 1) / 28 * (PTS.length - 1)); })();
  function at(p) { if (p >= 30) return [FX, FBY - 40]; if (p > 29) { var u = p - 29, q = PTS[NODE[29]]; return [K.lerp(q[0], FX - 40, u), K.lerp(q[1], FBY - 20, u)]; } var i = Math.floor(p), f = p - i; return PTS[Math.round(K.lerp(NODE[i], NODE[Math.min(29, i + 1)], f))]; }
  function boat() { if (BOAT) return BOAT; var c = K.mk(22, 22), x = c.getContext('2d'); K.r(x, 10, 1, 2, 14, '#5A3A1E'); K.poly(x, [[12, 2], [20, 12], [12, 12]], '#FFF4D0'); K.r(x, 12, 8, 6, 2, '#19B8A8'); K.poly(x, [[9, 4], [9, 12], [3, 12]], '#FFF4D0'); K.poly(x, [[1, 14], [21, 14], [17, 20], [4, 20]], '#A0662E'); K.r(x, 1, 14, 20, 2, '#FFC83A'); K.r(x, 10, 0, 5, 2, '#FF2E63'); return (BOAT = K.outline(c, '#0A1226')); }
  function map(t) { var dt = K.tier(), p = shownP, b, i;
    for (b = 0; b < 8; b++) { g.fillStyle = K.mix('#1C7AC0', '#27B4CC', b / 7); g.fillRect(0, b * 73, 1280, 73); }
    for (i = 0; i < 70; i++) { var wx = K.snap(K.hash(i, 1) * 1280 + Math.sin(t / 900 + i) * 6), wy = K.snap(K.hash(i, 2) * 584); g.fillStyle = i % 3 ? 'rgba(255,255,255,0.28)' : 'rgba(10,40,90,0.22)'; g.fillRect(wx, wy, 14, 2); g.fillRect(wx + 6, wy + 2, 12, 2); }
    [[330, 150, '#176A8E'], [300, 132, '#12506E'], [262, 112, '#0E3A52'], [214, 90, '#0A2A3E']].forEach(function (q) { g.fillStyle = q[2]; K.ell(g, 500, 340, q[0], q[1]); });
    var upto = p >= 29 ? PTS.length : Math.round(K.lerp(NODE[Math.floor(p)], NODE[Math.min(29, Math.floor(p) + 1)], p - Math.floor(p)));
    for (i = 0; i < PTS.length; i += 9) { var q = PTS[i]; g.fillStyle = '#0A1226'; g.fillRect(K.snap(q[0]) - 4, K.snap(q[1]) - 4, 8, 8); g.fillStyle = i <= upto ? '#FFD23C' : '#E8FFF9'; g.fillRect(K.snap(q[0]) - 2, K.snap(q[1]) - 2, 4, 4); }
    /* the fleet in the fog */
    var gc = K.ghostShip(1), by = FBY + K.bobY(0, 1), far = K.ghostShip(0.5); g.globalAlpha = 0.6; g.drawImage(far, FX + 96, 240 + K.bobY(1, 1), far.width * 2, far.height * 2); g.drawImage(far, FX - 190, 264 + K.bobY(2, 1), far.width * 2, far.height * 2); g.globalAlpha = 1;
    K.glow(FX, by - 90, 170, K.GHOST, 0.09); K.orbit(FX, by - 90, 150, 46, 7, K.GHOST, false, 1400); g.drawImage(gc, K.snap(FX - gc.width), by - gc.height * 2 + 8, gc.width * 2, gc.height * 2); K.orbit(FX, by - 90, 150, 46, 7, K.GHOST, true, 1400);
    g.fillStyle = '#0A1226'; K.ell(g, FX, by + 2, 132, 10); g.fillStyle = K.GHOST; K.ell(g, FX, by + 2, 128, 6); K.sticker('30', FX - 118, by - 6, '#FF2E63', -4, 26); K.sticker('PREMIUM', FX + 128, by - 22, '#7A3AB8', 4, 22); K.hit(FX - 130, by - 230, 260, 240, 'n30', function () { setSel(30); });
    K.txt(dt < 30 ? (30 - dt) + ' TIERS TO THE' : 'YOU CAUGHT THE', 188, 258, 24, '#FFFFFF', 'left', { ow: 5 }); K.title('GHOST FLEET!', 188, 296, 38, '#FF8AA8', 'left'); K.txt('MYTHICAL SKILL', 190, 324, 24, '#FFFFFF', 'left', { ow: 5 }); K.btn('film', 188, 340, 206, 44, 'navy', 'WATCH IT FIRE', { fn: function () { K.film('fleet'); }, px: 24 });
    var order = []; for (var n = 1; n <= 29; n++) order.push(n); order.sort(function (a, c) { return PTS[NODE[a]][1] - PTS[NODE[c]][1]; });
    order.forEach(function (n) { var q = PTS[NODE[n]], x = K.snap(q[0]), y = K.snap(q[1]), rw = K.FREE[n - 1], st = K.stateOf('f', n), col = K.RC[rw.r], ms = n % 5 === 0;
      if (st === 'ready') K.glow(x, y - 30, 54, '#FFD23C', 0.16); if (sel === n) { g.fillStyle = '#FFFFFF'; K.ell(g, x, y + 2, ms ? 42 : 38, 16); }
      g.fillStyle = '#0A1226'; K.ell(g, x, y + 2, ms ? 38 : 34, 12); g.fillStyle = ms ? col : '#C89A52'; K.ell(g, x, y + 2, ms ? 36 : 32, 10); g.fillStyle = '#F2D68E'; K.ell(g, x, y, ms ? 34 : 30, 8);
      if (st === 'claimed') { /* a claimed islet is empty: a green flag stands where the prize was */ g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 40, 6, 40); g.fillRect(x + 1, y - 42, 28, 22); g.fillStyle = '#5A3A1E'; g.fillRect(x - 1, y - 38, 2, 38); g.fillStyle = '#2FB84A'; g.fillRect(x + 3, y - 40, 24, 18); g.fillStyle = '#FFFFFF'; g.fillRect(x + 9, y - 30, 4, 4); g.fillRect(x + 13, y - 26, 4, 4); g.fillRect(x + 17, y - 34, 4, 8); }
      else { var iy = y - 2 + (st === 'ready' ? K.bobY(n * 0.7, 2) : 0); if (st === 'ready') K.orbit(x, iy - 32, 40, 12, 4, '#FFE878', false); K.item(rw, x, iy, 'S', t); if (st === 'ready') K.orbit(x, iy - 32, 40, 12, 4, '#FFE878', true); }
      K.hit(x - 36, y - 70, 72, 92, 'n' + n, function () { setSel(n); if (K.stateOf('f', n) === 'ready') K.claim('f', n, { x: x, y: y - 40 }); }); });
    for (var m = 1; m <= 29; m++) { var q2 = PTS[NODE[m]], s2 = K.stateOf('f', m); K.sticker('' + m, K.snap(q2[0]) - 22, K.snap(q2[1]) + 12, s2 === 'ready' ? '#EE980E' : m <= dt ? '#2FB84A' : '#2A4A7A', 0, 22); }
    var bq = at(p), bt = boat(), dx = 496 - bq[0], dy = 340 - bq[1], dl = Math.sqrt(dx * dx + dy * dy) || 1, bx = K.snap(bq[0] + dx / dl * 62) + 12, byy = K.snap(bq[1] + dy / dl * 40) + K.bobY(3, 1); g.drawImage(bt, bx - bt.width, byy - bt.height * 2 + 8, bt.width * 2, bt.height * 2);
    if (K.dev) K.btn('addtier', 724, 204, 156, 40, 'navy', '+1 TIER (TEST)', { fn: K.addTier, px: 22 });
    browse(t, 968, 62, 296); prizeCardSmall('f', sel, 968, 130, 296, 164, t); prizeCardSmall('p', sel, 968, 322, 296, 164, t); premiumPill(968, 508, 296, 66); }
  /* the same candy card, narrow (the map's side column) */
  function prizeCardSmall(track, n, x, y, w, h, t) { var rw = K.rwOf(track, n), st = K.stateOf(track, n), col = K.RC[rw.r], dt = K.tier(), hot = st === 'ready', P = track === 'p', id = P ? 'pc' : 'fc';
    K.candy(x, y, w, h, P && st === 'locked' ? '#8A44D0' : K.mix(col, '#FFFFFF', hot ? 0.12 : 0), P && st === 'locked' ? '#3A1670' : K.RD[rw.r], { shine: hot ? 3400 : 0, phase: P ? 1700 : 300, dim: st === 'claimed' ? 0.4 : 0 });
    var hx = x + 74, hy = y + 96 + (hot ? K.bobY(P ? 2 : 0) : 0); if (st === 'claimed') g.globalAlpha = 0.6; K.item(rw, hx, hy + (rw.k === 'chest' ? 6 : 0), 'M', t); g.globalAlpha = 1; K.sticker(P ? 'PREMIUM' : 'FREE', x + w - (P ? 64 : 46), y + 2, P ? '#7A3AB8' : '#1E8AD8', 5, 22);
    K.txt(rw.name[0], x + 146, y + 52, 26, '#FFFFFF', 'left', { ow: 5, maxW: w - 156 }); K.txt(rw.name[1], x + 146, y + 78, 22, K.mix(col, '#FFFFFF', 0.55), 'left', { ow: 4, maxW: w - 156 });
    var bx = x + 12, by = y + 104, bw = w - 24;
    if (st === 'ready') K.btn(id + '_claim', bx, by, bw, 52, 'gold', 'CLAIM', { fn: function () { K.claim(track, n, { x: hx, y: hy - 60 }); }, bob: true, px: 32 });
    else if (st === 'claimed') { K.tickMark(bx + 70, by + 26); K.txt('CLAIMED', bx + 94, by + 36, 28, '#C8FFD8', 'left', { ow: 5 }); }
    else if (st === 'locked') { K.btn(id + '_unlock', bx, by, bw, 52, 'plum', 'PREMIUM', { fn: K.openOffer, px: 28, shine: false }); K.lockMark(bx + bw - 22, by + 24); }
    else { K.rr(bx, by + 4, bw, 44, '#0A1226'); K.rr(bx + 2, by + 6, bw - 4, 40, '#16203E'); K.txt((n - dt) + (n - dt === 1 ? ' TIER AWAY' : ' TIERS AWAY'), bx + bw / 2, by + 35, 24, '#C8D0DC', 'center', { ow: 0 }); } }

  function draw(ctx, t) { g = ctx; var p = prog(); if (shownP === null || K.fast) shownP = p; shownP += (p - shownP) * 0.06; if (Math.abs(p - shownP) < 0.004) shownP = p;
    if (tab === 'quests') quests(t); else if (tab === 'map') map(t); else if (alt) altRewards(t); else rewards(t); bar(t); }
  window.PAGE_PASS = { name: 'BATTLE PASS', gear: { hat: 'tricorn', coat: 'peacoat', weapon: 'sunfang' },
    open: function (stage, q) { q = q || {}; QUESTS = quests0(); alt = !!q.alt; tab = q.tabName || 'rewards';
      K.start({ stageEl: stage, q: q, draw: draw, stage: 'deep', gear: this.gear, title: 'BATTLE PASS',
        onClaimed: function () { if (!KIT.V.queue.length && !K.readyList().some(function (r) { return r[1] === sel; })) setSel(K.nextUp()[1]); }, onTier: function (n) { tierUpT = KIT.V.t; K.burst(678, 350, K.GHOST, 50, 0.7); setSel(K.nextUp()[1]); },
        key: function (k) { if (k === 'ArrowRight') setSel(sel + 1); if (k === 'ArrowLeft') setSel(sel - 1); } });
      setSel(q.sel || K.nextUp()[1]); chapT = -1e9; },
    test: { tab: function (s) { tab = s; }, state: function () { var s = K.test.state(); s.tab = tab; s.sel = sel; s.alt = alt; s.questsReady = questsReady(); return s; } } };
})();
