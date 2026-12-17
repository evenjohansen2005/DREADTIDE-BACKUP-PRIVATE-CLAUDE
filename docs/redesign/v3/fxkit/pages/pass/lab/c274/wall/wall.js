/* CONCEPT 3: LOOT WALL (brief 274). The pass as a sweet shop (the lesson of his TikTok shop, BUY-BUTTONS.md): no track at all. Six CHAPTERS
   of five big candy cards, each prize bigger than its card, and a featured banner on top that turns every few seconds between the Ghost Fleet,
   the premium looks and the Kraken's chest. */
(function () {
  'use strict';
  var K = KIT, g, chap = 0, chapT = 0, slide = 0, slideT = 0, tierUpT = -1e9;
  var SL = [{ a: '#34E8A0', b: '#0C5E7C' }, { a: '#E85AE0', b: '#4A1E9A' }, { a: '#FF6A7E', b: '#7A0E3A' }];
  function setChap(c) { c = K.clamp(c, 0, 5); if (c !== chap) { chap = c; chapT = KIT.V.t; } }
  function setSlide(s) { slide = (s + 3) % 3; slideT = KIT.V.t; }
  function bg(t) { for (var b = 0; b < 8; b++) { g.fillStyle = K.mix('#1A2258', '#0E1236', b / 7); g.fillRect(0, b * 73, 1280, 73); } for (var i = 0; i < 46; i++) { g.fillStyle = i % 4 ? 'rgba(140,160,255,0.22)' : 'rgba(255,255,255,0.5)'; g.fillRect(K.snap(K.hash(i, 1) * 1280), K.snap((K.hash(i, 2) * 584 + t / (90 + i % 5 * 30)) % 584), i % 4 ? 4 : 2, i % 4 ? 4 : 2); } }
  function banner(t) { var x = 16, y = 26, w = 764, h = 196, e = t - slideT, k = K.fast ? 1 : e < 90 ? 0.94 : e < 170 ? 1.02 : 1, S = SL[slide], dt = K.tier();
    if (!K.fast && e > 4200 && !K.V.show && !K.V.offer && K.V.hover !== 'bn' && !/^b/.test(K.V.hover || '')) setSlide(slide + 1);
    var pw = K.snap(w * k), ph = K.snap(h * k), px = K.snap(x + (w - pw) / 2), py = K.snap(y + (h - ph) / 2); K.candy(px, py, pw, ph, S.a, S.b, { shine: 3400, bands: 9 }); K.hit(x, y, w, h, 'bn');
    var hx = x + w - 190, hb = y + h - 10 + K.bobY(0);
    if (slide === 0) { K.orbit(hx, hb - 100, 170, 40, 8, '#E8FFF9', false, 1300); var gc = K.galleon('ghost', 1.05); g.drawImage(gc, hx - gc.width, hb - gc.height * 2, gc.width * 2, gc.height * 2); K.orbit(hx, hb - 100, 170, 40, 8, '#E8FFF9', true, 1300);
      K.sticker('TIER 30 PRIZE', x + 92, y + 6, '#EE980E', -5, 22); K.sticker('FREE FOR EVERYONE', x + 286, y + 4, '#1E8AD8', 3, 22); K.title('GHOST FLEET!', x + 24, y + 92, 62, '#FFFFFF', 'left');
      K.txt('A ghost armada fires on every enemy. ' + (dt < 30 ? (30 - dt) + ' tiers to go.' : 'It is yours.'), x + 26, y + 124, 24, '#E8FFF9', 'left', { ow: 5, maxW: 470 });
      K.btn('bfilm', x + 22, y + h - 62, 230, 54, 'gold', 'WATCH IT FIRE', { fn: K.film, px: 28 }); }
    else if (slide === 1) { K.orbit(hx, hb - 110, 130, 34, 7, '#FFE878', false); if (!K.captain(hx, hb + 8, 4, 'victory', CONCEPT.gear)) K.item(K.PREM[17], hx, hb, 'M', t); K.orbit(hx, hb - 110, 130, 34, 7, '#FFE878', true);
      K.sticker('LOOKS ONLY', x + 80, y + 6, '#7A3AB8', -5, 22); if (!K.S.premium) K.sticker(K.premReady() + ' READY NOW', x + 250, y + 4, '#EE980E', 3, 22); K.title(K.S.premium ? 'PREMIUM IS YOURS!' : 'PREMIUM LOOKS!', x + 24, y + 92, 58, '#FFFFFF', 'left', 500);
      K.txt('30 looks for your captain, ship and chests. No power.', x + 26, y + 124, 24, '#FFE8FF', 'left', { ow: 5, maxW: 520 });
      if (!K.S.premium) { K.btn('bprem', x + 22, y + h - 66, 270, 60, 'lime', K.PRICE + ' ROBUX', { robux: true, fn: K.openOffer, px: 34, bob: true }); } }
    else { var kr = K.FREE[24]; K.orbit(hx, hb - 70, 150, 36, 7, '#FFE0EC', false); K.item(kr, hx, hb, 'M', t); K.orbit(hx, hb - 70, 150, 36, 7, '#FFE0EC', true);
      K.sticker('TIER 25', x + 66, y + 6, '#EE980E', -5, 22); K.sticker('FREE', x + 170, y + 4, '#1E8AD8', 4, 22); K.title("KRAKEN'S CHEST!", x + 24, y + 92, 58, '#FFFFFF', 'left', 500);
      K.txt('A LUCK x10,000 chest to open on deck.', x + 26, y + 124, 24, '#FFE8EC', 'left', { ow: 5 }); K.btn('bkr', x + 22, y + h - 62, 230, 54, 'gold', 'SEE TIER 25', { fn: function () { setChap(4); }, px: 28 }); }
    /* dots and arrows (BUY-BUTTONS rule 4) */
    var dx = x + 350; K.rr(dx - 34, y + h - 34, 156, 28, '#0A1226'); for (var i = 0; i < 3; i++) { g.fillStyle = i === slide ? '#FFFFFF' : '#5A6AA8'; g.fillRect(dx + 18 + i * 24 - (i === slide ? 6 : 0) + (i > slide ? 12 : 0), y + h - 24, i === slide ? 20 : 8, 8); }
    K.txt('<', dx - 18, y + h - 12, 24, '#FFFFFF', 'center', { ow: 0 }); K.txt('>', dx + 108, y + h - 12, 24, '#FFFFFF', 'center', { ow: 0 }); K.hit(dx - 34, y + h - 38, 50, 36, 'bprev', function () { setSlide(slide - 1); }); K.hit(dx + 80, y + h - 38, 50, 36, 'bnext', function () { setSlide(slide + 1); }); }
  function you(t) { var x = 796, y = 26, w = 468, h = 196, dt = K.tier(), L = K.readyList(), nx = Math.min(30, dt + 1), nr = K.FREE[nx - 1];
    K.candy(x, y, w, h, '#4A7AF0', '#1A2478', { bands: 8 }); K.sticker('SEASON 1', x + 66, y + 4, '#2FB84A', -5, 22); K.sticker(K.SEASON_TXT, x + w - 100, y + 4, '#F0364A', 5, 22);
    K.title('TIER ' + dt, x + 22, y + 84, 60, '#FFD23C', 'left'); K.xpBar(x + 200, y + 44, 250, 44);
    if (dt < 30) { K.txt('NEXT: TIER ' + nx, x + 24, y + 120, 24, '#FFFFFF', 'left', { ow: 5 }); K.item(nr, x + 204, y + 136, 'S', t); K.txt(K.oneLine(nr), x + 244, y + 120, 24, K.mix(K.RC[nr.r], '#FFFFFF', 0.4), 'left', { ow: 5, maxW: 210 }); }
    if (L.length) K.btn('claimall', x + 20, y + h - 62, 250, 54, 'gold', 'CLAIM ALL (' + L.length + ')', { fn: K.claimAll, px: 30, bob: true, phase: 900 }); else K.txt('ALL CLAIMED. KEEP SAILING.', x + 24, y + h - 26, 24, '#C8FFD8', 'left', { ow: 5 });
    K.btn('addtier', x + w - 172, y + h - 54, 156, 42, 'navy', '+1 TIER (TEST)', { fn: K.addTier, px: 22 }); }
  function chapters(t) { var dt = K.tier(); for (var c = 0; c < 6; c++) { var x = 16 + c * 209, id = 'ch' + c, on = c === chap, n = 0; for (var i = c * 5 + 1; i <= c * 5 + 5; i++) if (K.stateOf('f', i) === 'ready' || K.stateOf('p', i) === 'ready') n++;
      K.btn(id, x, 232 + (on ? -2 : 0), 202, 48, on ? 'gold' : 'navy', 'TIERS ' + (c * 5 + 1) + '-' + (c * 5 + 5), { fn: (function (cc) { return function () { setChap(cc); }; })(c), px: 26, shine: false });
      if (n) K.sticker('' + n, x + 190, 236, '#F0364A', 0, 22); else if (dt >= c * 5 + 5) K.tickMark(x + 188, 240); } }
  function cards(t) { var dt = K.tier(), L = K.readyList();
    for (var i = 0; i < 5; i++) { var n = chap * 5 + i + 1, rw = K.FREE[n - 1], pr = K.PREM[n - 1], st = K.stateOf('f', n), ps = K.stateOf('p', n), col = K.RC[rw.r], hot = st === 'ready', e = t - chapT - i * 45, k = K.fast || e > 190 ? 1 : e < 0 ? 0 : e < 110 ? 0.9 : 1.04;
      var x0 = 20 + i * 250, y0 = 330, w0 = 240, h0 = 246; if (k === 0) continue; var w = K.snap(w0 * k), h = K.snap(h0 * k), x = K.snap(x0 + (w0 - w) / 2), y = K.snap(y0 + (h0 - h) / 2), big = n % 5 === 0;
      K.candy(x, y, w, h, K.mix(col, '#FFFFFF', hot ? 0.14 : 0.02), K.RD[rw.r], { shine: hot || big ? 3200 : 0, phase: i * 500, dim: st === 'claimed' ? 0.42 : 0 }); if (k !== 1) continue;
      var ih = K.itemH(rw, 'M'), hy = y + 96 + (hot ? K.bobY(i) : 0), cx = x + w / 2; if (st === 'claimed') g.globalAlpha = 0.55; if (hot || big) K.orbit(cx, hy - ih / 2, 96, 22, 5, '#FFFFFF', false); K.item(rw, cx, hy, 'M', t); if (hot || big) K.orbit(cx, hy - ih / 2, 96, 22, 5, '#FFFFFF', true); g.globalAlpha = 1;
      K.sticker('TIER ' + n, x + 46, y + 2, hot ? '#EE980E' : n <= dt ? '#2FB84A' : '#2A3A7A', -6, 22); if (big && st !== 'claimed') K.sticker(n === 30 ? 'THE PRIZE' : 'BIG ONE', x + w - 52, y + 2, '#FF2E63', 6, 22);
      K.title((rw.k === 'fleet' ? rw.name[0] : K.oneLine(rw)) + (hot ? '!' : ''), cx, y + 126, 30, '#FFFFFF', 'center', w - 20);
      if (hot) K.btn('c' + n, x + 30, y + 136, 180, 52, 'gold', 'CLAIM', { fn: (function (nn) { return function () { K.claim('f', nn); }; })(n), bob: true, px: 32, phase: i * 700 });
      else if (st === 'claimed') { K.tickMark(cx - 50, y + 162); K.txt('CLAIMED', cx - 28, y + 172, 26, '#C8FFD8', 'left', { ow: 5 }); }
      else { K.rr(x + 30, y + 142, 180, 40, '#0A1226'); K.rr(x + 32, y + 144, 176, 36, 'rgba(22,32,62,0.9)'); K.txt((n - dt) + (n - dt === 1 ? ' TIER AWAY' : ' TIERS AWAY'), cx, y + 171, 24, '#E8ECF4', 'center', { ow: 0 }); }
      /* the premium twin: a plum tab at the foot of the card */
      var ty = y + 194; K.rr(x + 6, ty, w - 12, 46, '#0A1226'); K.rr(x + 8, ty + 2, w - 16, 42, ps === 'claimed' ? '#2A1E44' : ps === 'ready' ? '#8A44D0' : '#5A2494'); g.fillStyle = '#A066E0'; g.fillRect(x + 14, ty + 4, w - 28, 2);
      K.item(pr, x + 40, ty + 46, 'S', t); K.txt(pr.name[0], x + 76, ty + 20, 22, '#FFFFFF', 'left', { ow: 4, maxW: 124 }); K.txt(pr.name[1], x + 76, ty + 40, 22, '#E8C8FF', 'left', { ow: 4, maxW: 124 });
      if (!K.S.premium) K.lockMark(x + w - 26, ty + 22); else if (ps === 'claimed') K.tickMark(x + w - 26, ty + 22); else if (ps === 'ready') K.sticker('CLAIM', x + w - 44, ty + 4, '#EE980E', 4, 22);
      K.hit(x + 6, ty - 18, w - 12, 64, 'p' + n, (function (nn) { return function () { if (!K.S.premium) K.openOffer(); else K.claim('p', nn); }; })(n)); } }
  function draw(ctx, t) { g = ctx; bg(t); banner(t); you(t); chapters(t); cards(t); if (t - tierUpT < 1300 && !K.fast) K.title('TIER UP!', 1030, 20 + 84, 60, '#FFFFFF', 'center'); }
  window.CONCEPT = { name: 'LOOT WALL', gear: { hat: 'tricorn', coat: 'coral', weapon: 'kingsbane' },
    open: function (stage, q) { K.start({ stageEl: stage, q: q, draw: draw, stage: 'card', gear: this.gear, onClaimed: function () { var n = K.nextUp()[1]; if (!KIT.V.queue.length) setChap(Math.floor((n - 1) / 5)); }, onTier: function (n) { tierUpT = KIT.V.t; setChap(Math.floor((K.nextUp()[1] - 1) / 5)); },
      key: function (k) { if (k === 'ArrowRight') setChap(chap + 1); if (k === 'ArrowLeft') setChap(chap - 1); } }); chap = q.chap !== undefined ? K.clamp(q.chap, 0, 5) : Math.floor((K.nextUp()[1] - 1) / 5); if (q.slide) slide = q.slide % 3; chapT = -1e9; slideT = performance.now(); } };
})();
