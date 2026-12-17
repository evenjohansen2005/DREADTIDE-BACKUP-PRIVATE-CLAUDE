/* CONCEPT 1: RAISE THE FLEET (brief 274). The prize IS the progress bar: the ghost flagship lies sunk in the dark; every tier the ghost-light
   climbs one notch up her hull, and at tier 30 she is whole and yours. No reward track: a depth gauge with the six milestone prizes, and one
   card you flip through. Claims are winched up out of the deep on a chain. */
(function () {
  'use strict';
  var K = KIT, g, sel = null, shownP = null, tierUpT = -1e9, SX = 770, SB = 566, SH = 450, LIT = null, SIL = null, BR = null, FAR = null;
  function gy(p) { return SB - (p - 1) / 29 * SH; }
  function tint(c, col) { var o = K.mk(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return o; }
  function prog() { return Math.min(30, K.tier() + K.xpIn() / K.XPT); }
  function setSel(n) { sel = K.clamp(n, 1, 30); }

  function scene(t) {
    var sky = ['#241640', '#35204F', '#55305F', '#8A4270']; for (var i = 0; i < 4; i++) { g.fillStyle = sky[i]; g.fillRect(0, i * 24, 1280, 24); }
    for (var s = 0; s < 22; s++) { g.fillStyle = s % 3 ? '#B8A8E0' : '#FFFFFF'; g.fillRect(K.snap(K.hash(s, 1) * 1280), K.snap(K.hash(s, 2) * 64), 2, 2); }
    K.disc(g, 1160, 40, 24, '#0A1226'); K.disc(g, 1160, 40, 22, '#FFF0C8'); K.disc(g, 1152, 34, 6, '#E8D4A0');
    for (var b = 0; b < 8; b++) { g.fillStyle = K.mix('#14506E', '#040C1A', b / 7); g.fillRect(0, 96 + b * 62, 1280, 62); }
    g.fillStyle = '#E8FFF9'; for (var x = 0; x < 1280; x += 24) g.fillRect(x + K.snap(Math.sin(t / 700 + x) * 4), 94 + (x / 24 % 2) * 2, 14, 2); g.fillStyle = '#2E86A0'; g.fillRect(0, 96, 1280, 4);
    g.fillStyle = '#081420'; g.fillRect(0, 556, 1280, 28); g.fillStyle = '#0E2030'; for (var m = 0; m < 9; m++) K.ell(g, 60 + m * 160, 560, 90, 10);
  }
  function ship(t) {
    if (!LIT) { LIT = K.galleon('ghost', 2.35); SIL = tint(LIT, '#0A2230'); BR = tint(LIT, '#7CFFB2'); var f = K.galleon('ghost', 0.9); FAR = tint(f, '#0A2430'); FAR.lit = f; }
    var p = shownP, yL = K.snap(gy(p)), x0 = SX - LIT.width, y0 = SB - LIT.height * 2 + K.bobY(0, 1), w = LIT.width * 2, h = LIT.height * 2;
    /* the rest of the fleet waits behind her */
    [[468, 420, 0.9], [1010, 330, 0.7]].forEach(function (q, i) { g.globalAlpha = 0.9; g.drawImage(FAR, q[0], q[1] + K.bobY(i + 2, 1), FAR.width * 2, FAR.height * 2); g.globalAlpha = 0.16; g.drawImage(FAR.lit, q[0], q[1] + K.bobY(i + 2, 1), FAR.width * 2, FAR.height * 2); g.globalAlpha = 1; });
    g.save(); g.beginPath(); g.rect(0, 100, 1280, 456); g.clip(); K.glow(SX, yL + 30, 260, K.GHOST, 0.06); g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, 1280, yL); g.clip(); g.drawImage(SIL, x0, y0, w, h); g.globalAlpha = 0.2; g.drawImage(LIT, x0, y0, w, h); g.restore();
    g.save(); g.beginPath(); g.rect(0, yL, 1280, 600); g.clip(); g.drawImage(LIT, x0, y0, w, h); g.globalAlpha = 0.34; g.drawImage(BR, x0, y0, w, h); g.globalAlpha = 1; K.shine(x0, yL, w, SB - yL, 4200, 0, 0.16); g.restore();
    /* the ghost-light line across her hull, out to the gauge */
    g.fillStyle = '#0A1226'; g.fillRect(x0 - 20, yL - 4, 1036 - x0 + 20, 8); g.fillStyle = K.GHOST; g.fillRect(x0 - 18, yL - 2, 1036 - x0 + 16, 4); g.fillStyle = '#E8FFF9'; g.fillRect(x0 - 18, yL - 2, 1036 - x0 + 16, 2);
    for (var i = 0; i < 9; i++) { var sx = x0 + K.hash(i, 5) * w, ph = ((t / 900 + K.hash(i, 6)) % 1); K.spark(sx, yL - ph * 40, ph < 0.5 ? 2 : 1, K.GHOST); }
    for (var b = 0; b < 14; b++) { var by = SB - ((t / (16 + b % 4 * 4) + K.hash(b, 8) * 400) % (SB - yL + 20)); g.fillStyle = 'rgba(160,255,220,0.5)'; g.fillRect(K.snap(x0 + K.hash(b, 9) * w), K.snap(by), 4, 4); }
  }
  function gauge(t) {
    var gx = 1040, dt = K.tier();
    g.fillStyle = '#0A1226'; g.fillRect(gx - 5, gy(30) - 6, 10, SH + 12); g.fillStyle = '#3A4A66'; g.fillRect(gx - 3, gy(30) - 4, 6, SH + 8); g.fillStyle = K.GHOST; var yl = K.snap(gy(shownP)); g.fillRect(gx - 3, yl, 6, SB - yl + 4);
    for (var n = 1; n <= 30; n++) { var y = K.snap(gy(n)); g.fillStyle = '#0A1226'; g.fillRect(gx - 9, y - 3, 18, 6); g.fillStyle = n <= dt ? '#E8FFF9' : '#6A7A96'; g.fillRect(gx - 7, y - 1, 14, 2); }
    [30, 25, 20, 15, 10, 5].forEach(function (n) { var rw = K.FREE[n - 1], y = K.snap(gy(n)), st = K.stateOf('f', n), id = 'ms' + n, x = 1058, w = 210, hh = n === 30 ? 84 : 72, yy = n === 30 ? y - 54 : y - 36, col = K.RC[rw.r];
      if (n === 30) K.candy(x, yy, w, hh, '#FF5A8A', '#5A0E3A', { shine: 3800, phase: 900 }); else { K.rr(x, yy, w, hh, '#0A1226'); K.rr(x + 2, yy + 2, w - 4, hh - 4, sel === n ? K.mix(col, '#101A3A', 0.55) : K.mix(col, '#0C1430', 0.8)); g.fillStyle = col; g.fillRect(x + 6, yy + 4, w - 12, 4); }
      g.fillStyle = '#0A1226'; g.fillRect(gx + 6, y - 3, x - gx - 4, 6); g.fillStyle = n <= dt ? K.GHOST : '#6A7A96'; g.fillRect(gx + 8, y - 1, x - gx - 6, 2);
      K.item(rw, x + 46, yy + hh - 4 + (st === 'ready' ? K.bobY(n) : 0), 'S', t); K.txt(rw.name[0], x + 88, yy + hh / 2 - 2, 24, '#FFFFFF', 'left', { ow: 5, maxW: 112 }); K.txt(rw.name[1], x + 88, yy + hh / 2 + 22, 22, n === 30 ? '#FFE0EC' : col, 'left', { ow: 4, maxW: 112 });
      K.sticker('' + n, x + 6, yy + 6, n <= dt ? '#2FB84A' : '#3A4A66', -3, 22); if (st === 'claimed') K.tickMark(x + w - 18, yy + 16); if (st === 'ready') K.sticker('CLAIM', x + w - 40, yy + 8, '#EE980E', 4, 22);
      K.hit(x, yy, w, hh, id, function () { setSel(n); }); });
    /* the lantern on the gauge: where you are */
    var ly = K.snap(gy(shownP)); K.glow(gx, ly, 36, K.GHOST, 0.2); K.rr(gx - 26, ly - 18, 52, 36, '#0A1226'); K.rr(gx - 24, ly - 16, 48, 32, '#FFC02A'); g.fillStyle = '#FFE268'; g.fillRect(gx - 20, ly - 14, 40, 6); K.txt('' + dt, gx, ly + 10, 28, '#FFFFFF', 'center', { ow: 5, ink: '#8A4A06' });
  }
  function left(t) {
    var dt = K.tier(), L = K.readyList();
    K.txt('SEASON 1', 22, 30, 26, K.GHOST, 'left', { ow: 5 }); K.title('THE GHOST FLEET', 20, 72, 46, '#FFFFFF', 'left'); K.sticker(K.SEASON_TXT, 318, 22, '#F0364A', 5, 22);
    K.rr(18, 88, 112, 44, '#0A1226'); K.rr(20, 90, 108, 40, '#FFC02A'); g.fillStyle = '#FFE268'; g.fillRect(24, 92, 100, 8); K.txt('TIER ' + dt, 74, 122, 30, '#FFFFFF', 'center', { ow: 5, ink: '#8A4A06' }); K.xpBar(138, 90, 280, 40);
    K.btn('addtier', 448, 520, 150, 40, 'navy', '+1 TIER (TEST)', { fn: K.addTier, px: 22 });
    /* the one card you flip through: the free prize big, its premium twin on a tab under it */
    var n = sel, rw = K.FREE[n - 1], pr = K.PREM[n - 1], st = K.stateOf('f', n), col = K.RC[rw.r], cx = 16, cy = 168, cw = 404, ch = 170, hot = st === 'ready';
    K.candy(cx, cy, cw, ch, K.mix(col, '#FFFFFF', hot ? 0.12 : 0), K.RD[rw.r], { shine: hot ? 3400 : 0, phase: 400, dim: st === 'claimed' ? 0.35 : 0 });
    var ih = K.itemH(rw, 'M'), hy = cy + 104 + (hot ? K.bobY(0) : 0); K.orbit(cx + 96, hy - ih / 2, 84, 22, hot ? 5 : 0, '#FFFFFF', false); K.item(rw, cx + 96, hy, 'M', t); K.orbit(cx + 96, hy - ih / 2, 84, 22, hot ? 5 : 0, '#FFFFFF', true);
    K.sticker('TIER ' + n, cx + 54, cy + 4, n <= dt ? '#2FB84A' : '#3A4A66', -6, 24); K.sticker('FREE', cx + 150, cy + 2, '#1E8AD8', 4, 22);
    K.title(rw.name[0] + (hot ? '!' : ''), cx + 190, cy + 62, 40, '#FFFFFF', 'left', 200); K.txt(rw.name[1], cx + 192, cy + 92, 28, K.mix(col, '#FFFFFF', 0.5), 'left', { ow: 5, maxW: 200 });
    K.txt(K.what(rw), cx + 20, cy + 134, 22, '#FFFFFF', 'left', { ow: 5, maxW: cw - 36 });
    if (st === 'ready') { K.btn('claim', cx + 14, cy + ch - 18, 172, 58, 'gold', 'CLAIM', { fn: function () { K.claim('f', n); }, bob: true, px: 36 }); }
    if (L.length > 1 || (L.length && st !== 'ready')) K.btn('claimall', cx + 192, cy + ch - 12, 102, 50, 'gold', 'ALL (' + L.length + ')', { fn: K.claimAll, px: 26, phase: 1500 });
    else if (st === 'claimed') { K.tickMark(cx + 34, cy + ch + 12); K.txt('CLAIMED', cx + 58, cy + ch + 22, 28, '#C8FFD8', 'left', { ow: 5 }); }
    else { K.rr(cx + 14, cy + ch - 10, 172, 46, '#0A1226'); K.rr(cx + 16, cy + ch - 8, 168, 42, '#16203E'); K.txt((n - dt) + (n - dt === 1 ? ' TIER AWAY' : ' TIERS AWAY'), cx + 100, cy + ch + 21, 24, '#C8D0DC', 'center', { ow: 0, maxW: 156 }); }
    K.btn('prev', cx + cw - 104, cy + ch - 10, 48, 46, 'navy', '<', { fn: function () { setSel(sel - 1); }, px: 30 }); K.btn('next', cx + cw - 52, cy + ch - 10, 48, 46, 'navy', '>', { fn: function () { setSel(sel + 1); }, px: 30 });
    /* its premium twin */
    var ps = K.stateOf('p', n), py = cy + ch + 50, pcol = K.RC[pr.r]; K.rr(cx, py, cw, 62, '#0A1226'); K.rr(cx + 2, py + 2, cw - 4, 58, ps === 'claimed' ? '#2A1E44' : '#5A2494'); g.fillStyle = '#A066E0'; g.fillRect(cx + 8, py + 4, cw - 16, 2);
    K.item(pr, cx + cw - 96, py + 60, 'S', t); K.txt('PREMIUM LOOK', cx + 104, py + 26, 22, '#E8C8FF', 'left', { ow: 4 }); K.txt(K.oneLine(pr), cx + 104, py + 50, 24, '#FFFFFF', 'left', { ow: 5, maxW: 170 });
    if (ps === 'locked' || (!K.S.premium)) K.lockMark(cx + cw - 30, py + 30); else if (ps === 'claimed') K.tickMark(cx + cw - 30, py + 30); else if (ps === 'ready') K.sticker('CLAIM', cx + cw - 46, py + 30, '#EE980E', 4, 22);
    K.hit(cx, py, cw, 62, 'twin', function () { if (!K.S.premium) K.openOffer(); else K.claim('p', n); });
    /* THE PREMIUM OFFER: a candy card, the captain in the looks breaking out of it, the lime pill with the price */
    var oy = 478, oh = 98; if (!K.S.premium) { K.candy(cx, oy, cw, oh, '#C24AE0', '#4A1E9A', { shine: 3800, phase: 2000 });
      if (!K.captain(cx + 60, oy + oh + 2 + K.bobY(2), 2, 'idle', CONCEPT.gear)) K.item(K.PREM[4], cx + 60, oy + oh - 4, 'S', t); K.orbit(cx + 60, oy + 40, 54, 14, 4, '#FFE878', true);
      K.title('PREMIUM LOOKS!', cx + 112, oy + 38, 32, '#FFFFFF', 'left', 280); K.txt('30 new looks', cx + 114, oy + 68, 24, '#FFE8FF', 'left', { ow: 4 });
      K.sticker(K.premReady() + ' READY NOW', cx + cw - 84, oy + 2, '#EE980E', 6, 22); K.btn('premium', cx + cw - 158, oy + 42, 148, 54, 'lime', '' + K.PRICE, { robux: true, fn: K.openOffer, px: 34, bob: true, phase: 3 }); K.hit(cx, oy, cw - 170, oh, 'premcard', K.openOffer); }
    else { K.candy(cx, oy, cw, oh, '#C24AE0', '#4A1E9A', { noSpecks: false }); K.captain(cx + 60, oy + oh + 2, 2, 'victory', CONCEPT.gear); K.title('PREMIUM IS YOURS', cx + 112, oy + 40, 30, '#FFFFFF', 'left', 280); K.txt('every look you reach unlocks', cx + 114, oy + 68, 22, '#FFE8FF', 'left', { ow: 4 }); }
  }
  function draw(ctx, t) { g = ctx; var p = prog(); if (shownP === null || K.fast) shownP = p; shownP += (p - shownP) * 0.06; if (Math.abs(p - shownP) < 0.004) shownP = p;
    scene(t); ship(t); gauge(t);
    var dt = K.tier(), leftN = 30 - dt; K.title(leftN > 0 ? leftN + ' TIERS UNTIL SHE RISES' : 'SHE IS YOURS, CAPTAIN', SX, 40, 38, '#FFFFFF', 'center'); K.txt('TIER 30  ·  MYTHICAL SKILL  ·  FREE FOR EVERYONE', SX, 72, 24, '#FF8AA8', 'center', { ow: 5 });
    K.btn('film', 448, 108, 214, 46, 'navy', 'WATCH HER FIRE', { fn: K.film, px: 24 });
    left(t);
    if (t - tierUpT < 1300 && !K.fast) { var e = t - tierUpT; K.title('TIER UP!', SX, 300 - Math.min(40, e / 10), e < 120 ? 84 : 72, K.GHOST, 'center'); }
  }
  window.CONCEPT = { name: 'RAISE THE FLEET', gear: { hat: 'tricorn', coat: 'peacoat', weapon: 'sunfang' },
    open: function (stage, q) { sel = null; K.start({ stageEl: stage, q: q, draw: draw, stage: 'deep', gear: this.gear,
      onClaimed: function () { setSel(K.nextUp()[1]); }, onTier: function (n) { tierUpT = KIT.V.t; K.burst(SX, gy(n), K.GHOST, 40, 0.6); setSel(K.nextUp()[1]); }, key: function (k) { if (k === 'ArrowRight') setSel(sel + 1); if (k === 'ArrowLeft') setSel(sel - 1); } });
      setSel(q.sel || K.nextUp()[1]); } };
})();
