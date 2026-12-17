/* CONCEPT 2: THE CHASE (brief 274). The whole season on ONE sea chart, no scrolling: 29 islets ring a bank of ghost fog, the Ghost Fleet
   waits inside it, and your own boat sails the ring as the XP comes in. You tap the islet itself to dig up its prize. */
(function () {
  'use strict';
  var K = KIT, g, sel = null, PTS = [], NODE = [], shownP = null, BOAT = null, tierUpT = -1e9, FX = 630, FBY = 432;
  (function path() { var L = 92, Rr = 900, T = 150, B = 512, rad = 72, x, y, a, st = 2;
    for (x = 300; x >= L + rad; x -= st) PTS.push([x, B]); for (a = Math.PI / 2; a <= Math.PI; a += st / rad) PTS.push([L + rad + Math.cos(a) * rad, B - rad + Math.sin(a) * rad]);
    for (y = B - rad; y >= T + rad; y -= st) PTS.push([L, y]); for (a = Math.PI; a <= Math.PI * 1.5; a += st / rad) PTS.push([L + rad + Math.cos(a) * rad, T + rad + Math.sin(a) * rad]);
    for (x = L + rad; x <= Rr - rad; x += st) PTS.push([x, T]); for (a = Math.PI * 1.5; a <= Math.PI * 2; a += st / rad) PTS.push([Rr - rad + Math.cos(a) * rad, T + rad + Math.sin(a) * rad]);
    for (y = T + rad; y <= B - rad; y += st) PTS.push([Rr, y]); for (a = 0; a <= Math.PI / 2; a += st / rad) PTS.push([Rr - rad + Math.cos(a) * rad, B - rad + Math.sin(a) * rad]);
    for (x = Rr - rad; x >= 392; x -= st) PTS.push([x, B]);
    for (var i = 1; i <= 29; i++) NODE[i] = Math.round((i - 1) / 28 * (PTS.length - 1)); })();
  function at(p) { /* p = 1..30 (fractions sail between islets) */ if (p >= 30) return [FX, FBY - 40]; if (p > 29) { var u = p - 29, q = PTS[NODE[29]]; return [K.lerp(q[0], FX - 40, u), K.lerp(q[1], FBY - 20, u)]; } var i = Math.floor(p), f = p - i, a = NODE[i], b = NODE[Math.min(29, i + 1)]; return PTS[Math.round(K.lerp(a, b, f))]; }
  function prog() { return Math.min(30, K.tier() + K.xpIn() / K.XPT); }
  function setSel(n) { sel = K.clamp(n, 1, 30); }
  function boat() { if (BOAT) return BOAT; var c = K.mk(22, 22), x = c.getContext('2d'); K.r(x, 10, 1, 2, 14, '#5A3A1E'); K.poly(x, [[12, 2], [20, 12], [12, 12]], '#FFF4D0'); K.r(x, 12, 8, 6, 2, '#19B8A8'); K.poly(x, [[9, 4], [9, 12], [3, 12]], '#FFF4D0'); K.poly(x, [[1, 14], [21, 14], [17, 20], [4, 20]], '#A0662E'); K.r(x, 1, 14, 20, 2, '#FFC83A'); K.r(x, 10, 0, 5, 2, '#FF2E63'); return (BOAT = K.outline(c, '#0A1226')); }

  function sea(t) { for (var b = 0; b < 8; b++) { g.fillStyle = K.mix('#1C7AC0', '#27B4CC', b / 7); g.fillRect(0, b * 73, 1280, 73); }
    for (var i = 0; i < 70; i++) { var x = K.snap(K.hash(i, 1) * 1280 + Math.sin(t / 900 + i) * 6), y = K.snap(K.hash(i, 2) * 584); g.fillStyle = i % 3 ? 'rgba(255,255,255,0.28)' : 'rgba(10,40,90,0.22)'; g.fillRect(x, y, 14, 2); g.fillRect(x + 6, y + 2, 12, 2); }
    /* the fog bank the fleet hides in: flat dark rings, drifting wisps */
    [[330, 150, '#176A8E'], [300, 132, '#12506E'], [262, 112, '#0E3A52'], [214, 90, '#0A2A3E']].forEach(function (q) { g.fillStyle = q[2]; K.ell(g, 500, 322, q[0], q[1]); });
    for (var w = 0; w < 9; w++) { var wx = 250 + ((K.hash(w, 4) * 540 + t / (60 + w * 9)) % 540), wy = 220 + K.hash(w, 5) * 210; g.fillStyle = 'rgba(124,255,178,0.14)'; g.fillRect(K.snap(wx), K.snap(wy), 60 + (w % 3) * 24, 6); g.fillRect(K.snap(wx) + 14, K.snap(wy) + 6, 40, 4); } }
  function route(t) { var p = shownP, upto = p >= 29 ? PTS.length : Math.round(K.lerp(NODE[Math.floor(p)], NODE[Math.min(29, Math.floor(p) + 1)], p - Math.floor(p)));
    for (var i = 0; i < PTS.length; i += 9) { var q = PTS[i], done = i <= upto; g.fillStyle = '#0A1226'; g.fillRect(K.snap(q[0]) - 4, K.snap(q[1]) - 4, 8, 8); g.fillStyle = done ? '#FFD23C' : '#E8FFF9'; g.fillRect(K.snap(q[0]) - 2, K.snap(q[1]) - 2, 4, 4); }
    var a = PTS[NODE[29]]; for (var k = 1; k < 6; k++) { var x = K.lerp(a[0], FX - 60, k / 6), y = K.lerp(a[1], FBY - 30, k / 6); g.fillStyle = '#0A1226'; g.fillRect(K.snap(x) - 4, K.snap(y) - 4, 8, 8); g.fillStyle = K.GHOST; g.fillRect(K.snap(x) - 2, K.snap(y) - 2, 4, 4); } }
  function islets(t) { var dt = K.tier(), order = []; for (var n = 1; n <= 29; n++) order.push(n); order.sort(function (a, b) { return PTS[NODE[a]][1] - PTS[NODE[b]][1]; });
    order.forEach(function (n) { var q = PTS[NODE[n]], x = K.snap(q[0]), y = K.snap(q[1]), rw = K.FREE[n - 1], st = K.stateOf('f', n), col = K.RC[rw.r], ms = n % 5 === 0;
      if (st === 'ready') { K.glow(x, y - 30, 54, '#FFD23C', 0.16); } if (sel === n) { g.fillStyle = '#FFFFFF'; K.ell(g, x, y + 2, ms ? 42 : 38, 16); }
      g.fillStyle = '#0A1226'; K.ell(g, x, y + 2, ms ? 38 : 34, 12); g.fillStyle = ms ? col : '#C89A52'; K.ell(g, x, y + 2, ms ? 36 : 32, 10); g.fillStyle = '#F2D68E'; K.ell(g, x, y, ms ? 34 : 30, 8); g.fillStyle = '#FFF0C0'; g.fillRect(x - 16, y - 4, 12, 2);
      if (st === 'claimed') { g.globalAlpha = 0.4; K.item(rw, x, y - 2, 'S', t); g.globalAlpha = 1; K.tickMark(x + 20, y - 50); }
      else { var by = y - 2 + (st === 'ready' ? K.bobY(n * 0.7, 2) : 0); if (st === 'ready') K.orbit(x, by - 32, 40, 12, 4, '#FFE878', false); K.item(rw, x, by, 'S', t); if (st === 'ready') K.orbit(x, by - 32, 40, 12, 4, '#FFE878', true); }
      g.fillStyle = '#0A1226'; g.fillRect(x + 16, y + 6, 12, 12); g.fillStyle = K.S.premium ? (K.S.claimedP[n] ? '#5A4A7A' : '#FFD23C') : '#B060FF'; g.fillRect(x + 18, y + 8, 8, 8); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + 18, y + 8, 4, 2);
      K.hit(x - 36, y - 70, 72, 92, 'n' + n, function () { if (K.stateOf('f', n) === 'ready') { setSel(n); K.claim('f', n); } else setSel(n); }); });
    for (var m = 1; m <= 29; m++) { var q2 = PTS[NODE[m]], s2 = K.stateOf('f', m); K.sticker('' + m, K.snap(q2[0]) - 22, K.snap(q2[1]) + 12, s2 === 'ready' ? '#EE980E' : m <= dt ? '#2FB84A' : '#2A4A7A', 0, 22); } }
  function fleet(t) { var dt = K.tier(), gc = K.galleon('ghost', 1.2), by = FBY + K.bobY(0, 1), far = K.galleon('ghost', 0.5);
    g.globalAlpha = 0.6; g.drawImage(far, FX + 96, 226 + K.bobY(1, 1), far.width * 2, far.height * 2); g.drawImage(far, FX - 190, 250 + K.bobY(2, 1), far.width * 2, far.height * 2); g.globalAlpha = 1;
    K.glow(FX, by - 110, 170, K.GHOST, 0.09); K.orbit(FX, by - 110, 150, 46, 7, K.GHOST, false, 1400); g.drawImage(gc, FX - gc.width, by - gc.height * 2, gc.width * 2, gc.height * 2); K.orbit(FX, by - 110, 150, 46, 7, K.GHOST, true, 1400);
    K.shine(FX - gc.width, by - gc.height * 2, gc.width * 2, gc.height * 2, 4400, 0, 0.14);
    g.fillStyle = '#0A1226'; K.ell(g, FX, by + 2, 132, 10); g.fillStyle = K.GHOST; K.ell(g, FX, by + 2, 128, 6);
    K.sticker('30', FX - 118, by - 6, dt >= 30 ? '#EE980E' : '#FF2E63', -4, 26); K.hit(FX - 130, by - 230, 260, 240, 'n30', function () { if (K.stateOf('f', 30) === 'ready') { setSel(30); K.claim('f', 30); } else setSel(30); });
    /* the words inside the ring */
    var x = 188; K.txt('SEASON 1  ·  ' + K.SEASON_TXT, x, 206, 22, '#C8FFE0', 'left', { ow: 5 }); K.title('TIER ' + dt, x, 252, 48, '#FFD23C', 'left'); K.xpBar(x, 264, 250, 36);
    K.txt(dt < 30 ? (30 - dt) + ' TIERS TO THE' : 'YOU CAUGHT THE', x, 334, 24, '#FFFFFF', 'left', { ow: 5 }); K.title('GHOST FLEET!', x, 368, 36, '#FF8AA8', 'left');
    K.btn('film', x, 380, 206, 44, 'navy', 'WATCH IT FIRE', { fn: K.film, px: 24 }); K.btn('addtier', 724, 190, 138, 38, 'navy', '+1 TIER (TEST)', { fn: K.addTier, px: 22 });
    K.sticker('MYTHICAL SKILL', FX + 120, by - 20, '#FF2E63', 4, 22); K.sticker('FREE', FX + 150, by - 54, '#1E8AD8', -5, 22); }
  function token(t) { var q = at(shownP), b = boat(), dx = 496 - q[0], dy = 331 - q[1], dl = Math.sqrt(dx * dx + dy * dy) || 1, x = K.snap(q[0] + dx / dl * 62) + 12, y = K.snap(q[1] + dy / dl * 40) + K.bobY(3, 1); for (var i = 1; i <= 3; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.7 - i * 0.18) + ')'; g.fillRect(x - 26 - i * 12 + (K.fast ? 0 : K.snap(Math.sin(t / 200 + i) * 2)), y + 2, 8, 4); }
    g.drawImage(b, x - b.width, y - b.height * 2 + 8, b.width * 2, b.height * 2); }
  function side(t) { var n = sel, rw = K.FREE[n - 1], pr = K.PREM[n - 1], st = K.stateOf('f', n), col = K.RC[rw.r], dt = K.tier(), x = 980, w = 288, cy = 84, ch = 236, hot = st === 'ready', L = K.readyList();
    K.candy(x, cy, w, ch, K.mix(col, '#FFFFFF', hot ? 0.12 : 0), K.RD[rw.r], { shine: hot ? 3400 : 0, dim: st === 'claimed' ? 0.35 : 0 });
    var ih = K.itemH(rw, 'M'), hy = cy + 112 + (hot ? K.bobY(0) : 0); K.orbit(x + w / 2, hy - ih / 2, 96, 24, 5, '#FFFFFF', false); K.item(rw, x + w / 2, hy, 'M', t); K.orbit(x + w / 2, hy - ih / 2, 96, 24, 5, '#FFFFFF', true);
    K.sticker('TIER ' + n, x + 48, cy + 6, n <= dt ? '#2FB84A' : '#2A4A7A', -6, 24); K.sticker('FREE', x + w - 40, cy + 6, '#1E8AD8', 5, 22);
    K.title(rw.name[0] + (hot ? '!' : ''), x + w / 2, cy + 152, 36, '#FFFFFF', 'center', w - 24); K.txt(rw.name[1], x + w / 2, cy + 178, 26, K.mix(col, '#FFFFFF', 0.55), 'center', { ow: 5, maxW: w - 24 }); K.txt(K.what(rw), x + w / 2, cy + 204, 22, '#FFFFFF', 'center', { ow: 5, maxW: w - 20 });
    var by = cy + ch - 20; if (st === 'ready') { var many = L.length > 1; K.btn('claim', x + (many ? 10 : 48), by, many ? 172 : 200, 58, 'gold', 'CLAIM', { fn: function () { K.claim('f', n); }, bob: true, px: 36 }); }
    if (L.length > 1 || (L.length && st !== 'ready')) K.btn('claimall', x + 186, by + 6, 96, 50, 'gold', 'ALL (' + L.length + ')', { fn: K.claimAll, px: 26, phase: 1500 });
    if (st === 'ready') { }
    else if (st === 'claimed') { K.tickMark(x + 28, by + 30); K.txt('CLAIMED', x + 50, by + 40, 28, '#C8FFD8', 'left', { ow: 5 }); }
    else { K.rr(x + 8, by + 8, 172, 46, '#0A1226'); K.rr(x + 10, by + 10, 168, 42, '#16203E'); K.txt((n - dt) + (n - dt === 1 ? ' TIER AWAY' : ' TIERS AWAY'), x + 94, by + 39, 24, '#C8D0DC', 'center', { ow: 0, maxW: 156 }); }
    var ps = K.stateOf('p', n), py = 388; K.rr(x, py, w, 62, '#0A1226'); K.rr(x + 2, py + 2, w - 4, 58, ps === 'claimed' ? '#2A1E44' : '#5A2494'); g.fillStyle = '#A066E0'; g.fillRect(x + 8, py + 4, w - 16, 2);
    K.item(pr, x + 40, py + 60, 'S', t); K.txt('PREMIUM LOOK', x + 80, py + 26, 22, '#E8C8FF', 'left', { ow: 4 }); K.txt(K.oneLine(pr), x + 80, py + 50, 24, '#FFFFFF', 'left', { ow: 5, maxW: 170 });
    if (!K.S.premium) K.lockMark(x + w - 26, py + 30); else if (ps === 'claimed') K.tickMark(x + w - 26, py + 30); else if (ps === 'ready') K.sticker('CLAIM', x + w - 44, py + 12, '#EE980E', 4, 22);
    K.hit(x, py, w, 62, 'twin', function () { if (!K.S.premium) K.openOffer(); else K.claim('p', n); });
    var oy = 474, oh = 102; K.candy(x, oy, w, oh, '#C24AE0', '#4A1E9A', { shine: K.S.premium ? 0 : 3800, phase: 2000 });
    if (!K.captain(x + 50, oy + oh + 2 + K.bobY(2), 2, K.S.premium ? 'victory' : 'idle', CONCEPT.gear)) K.item(K.PREM[4], x + 50, oy + oh - 4, 'S', t);
    if (!K.S.premium) { K.title('PREMIUM LOOKS!', x + 96, oy + 40, 28, '#FFFFFF', 'left', 184); K.sticker(K.premReady() + ' READY NOW', x + w - 82, oy - 10, '#EE980E', 6, 22);
      K.btn('premium', x + w - 162, oy + 44, 152, 54, 'lime', '' + K.PRICE, { robux: true, fn: K.openOffer, px: 34, bob: true, phase: 3 }); K.hit(x, oy, w - 166, oh, 'premcard', K.openOffer); }
    else { K.title('PREMIUM IS YOURS', x + 96, oy + 44, 26, '#FFFFFF', 'left', 190); K.txt('every look unlocks', x + 98, oy + 72, 22, '#FFE8FF', 'left', { ow: 4 }); } }
  function draw(ctx, t) { g = ctx; var p = prog(); if (shownP === null || K.fast) shownP = p; shownP += (p - shownP) * 0.05; if (Math.abs(p - shownP) < 0.004) shownP = p;
    sea(t); route(t); fleet(t); islets(t); token(t); side(t);
    if (t - tierUpT < 1300 && !K.fast) K.title('TIER UP!', 520, 150, 60, '#FFD23C', 'center'); }
  window.CONCEPT = { name: 'THE CHASE', gear: { hat: 'krakencrown', coat: 'privateer', weapon: 'emberfang' },
    open: function (stage, q) { K.start({ stageEl: stage, q: q, draw: draw, stage: 'dig', gear: this.gear, onClaimed: function () { setSel(K.nextUp()[1]); }, onTier: function () { tierUpT = KIT.V.t; setSel(K.nextUp()[1]); },
      key: function (k) { if (k === 'ArrowRight') setSel(sel + 1); if (k === 'ArrowLeft') setSel(sel - 1); } }); setSel(q.sel || K.nextUp()[1]); } };
})();
