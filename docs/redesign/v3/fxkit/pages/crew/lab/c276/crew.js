/* c276 crew.js: the 8 mates (mock data), their on-deck sprites (the avatar maker's bodies + hand-written props), the cards. */
(function () {
  'use strict';
  var X = window.PIX, OUT = X.OUT;
  var RAR = { RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63' }, RARD = { RARE: '#1D4F9E', EPIC: '#5A2A9E', LEGENDARY: '#A8741A', MYTHICAL: '#8A1038' }, RARL = { RARE: '#BFE0FF', EPIC: '#E4C8FF', LEGENDARY: '#FFF6C8', MYTHICAL: '#FFC0D0' };
  var M = [   /* MOCK DATA: every number is a knob */
    { id: 'knox', name: 'KNOX', rar: 'RARE', arch: 'HOT-BLOODED BRAWLER', move: 'ANCHOR UPPERCUT', dmg: '260', rech: '9s', reach: 'FRONT', syn: 'STACKS', shout: 'UP YOU GO!', odds: '1 in 8' },
    { id: 'vesper', name: 'VESPER', rar: 'EPIC', arch: 'COLD STRATEGIST', move: 'CHECKMATE', dmg: '+80%', rech: '12s', reach: '3 MARKS', syn: 'BIG HITS', shout: 'Already solved.', odds: '1 in 40' },
    { id: 'nettle', name: 'NETTLE', rar: 'EPIC', arch: 'SWEET HEALER, SCARY', move: 'STING OPERATION', dmg: '45/s', rech: '14s', reach: 'ALL', syn: 'POISON + BURN', shout: "This won't hurt ME!", odds: '1 in 40' },
    { id: 'fathom', name: 'FATHOM', rar: 'EPIC', arch: 'MASKED STRANGER', move: 'ECHO', dmg: '70%', rech: '16s', reach: 'COPY', syn: 'FRUITS', shout: '. . o O', odds: '1 in 40' },
    { id: 'kuroshio', name: 'KUROSHIO', rar: 'LEGENDARY', arch: 'SILENT SWORDSMAN', move: 'ONE STROKE', dmg: '900', rech: '18s', reach: 'WHOLE ROW', syn: 'CRITS', shout: 'Done.', odds: '1 in 250' },
    { id: 'marrow', name: 'MARROW', rar: 'LEGENDARY', arch: 'THE SEALED ARM', move: 'UNSEAL', dmg: '1,600', rech: '22s', reach: 'ONE', syn: 'LOW HP', shout: "Don't look at it.", odds: '1 in 250' },
    { id: 'barnaby', name: 'BARNABY', rar: 'LEGENDARY', arch: 'OLD LEGEND', move: 'STILL GOT IT', dmg: '700', rech: '15s', reach: 'PIERCE', syn: 'WIDE HITS', shout: 'In MY day...', odds: '1 in 250' },
    { id: 'biscuit', name: 'BISCUIT', rar: 'MYTHICAL', arch: 'TINY. DO NOT FEED.', move: 'SNACK TIME', dmg: '3,000', rech: '40s', reach: 'EVERYTHING', syn: 'FAST CARDS', shout: 'Blep.', odds: '1 in 2,000' }
  ];
  var BY = {}; M.forEach(function (m) { BY[m.id] = m; });

  /* ---------- on-deck props: art px, origin = the point between the feet (48, 90) of a 96 x 96 layer ---------- */
  var OX = 48, OY = 90;
  function ov(fn, noOut) { var l = X.L(96, 96); fn(l, function (dx, dy) { return [OX + dx, OY + dy]; }); if (!noOut) l.outline(OUT); return l; }
  var PROP = {
    knox: { hat: function () { return ov(function (l) { l.rect(OX - 8, OY - 47, 18, 3, '#F4EEDD'); l.atop(function () { l.rect(OX - 8, OY - 46, 18, 1, '#3E8AE6'); }); l.poly([[OX - 8, OY - 47], [OX - 15, OY - 50], [OX - 17, OY - 47], [OX - 9, OY - 44]], '#F4EEDD'); l.poly([[OX - 8, OY - 45], [OX - 14, OY - 41], [OX - 12, OY - 39], [OX - 8, OY - 43]], '#B8AE94'); }); }, front: function () { return ov(function (l) { for (var i = 0; i < 4; i++) l.rect(OX + 21, OY - 26 + i * 2, 1, 1, i % 2 ? '#C6D2E4' : '#6E7C92'); l.rect(OX + 20, OY - 18, 3, 1, '#C6D2E4'); l.rect(OX + 21, OY - 19, 1, 4, '#C6D2E4'); l.rect(OX + 19, OY - 16, 5, 1, '#C6D2E4'); l.px(OX + 19, OY - 17, '#C6D2E4').px(OX + 23, OY - 17, '#C6D2E4'); }); } },
    vesper: { front: function () { return ov(function (l) { l.rect(OX + 9, OY - 27, 3, 11, '#F4EEDD'); l.rect(OX + 9, OY - 27, 3, 1, '#C9C0A8'); l.rect(OX + 9, OY - 22, 3, 1, '#E43B44'); }); },
      face: function () { return ov(function (l) { l.rect(OX - 1, OY - 39, 5, 4, '#E0A93A'); l.rect(OX + 5, OY - 39, 5, 4, '#E0A93A'); l.rect(OX, OY - 38, 3, 2, '#E8FAFF'); l.rect(OX + 6, OY - 38, 3, 2, '#E8FAFF'); l.px(OX + 4, OY - 38, '#E0A93A'); l.px(OX + 1, OY - 37, '#2A66C8'); l.px(OX + 7, OY - 38, '#8FD4FF'); }, true); } },
    nettle: { front: function () { return ov(function (l) { l.poly([[OX + 13, OY - 15], [OX + 16, OY - 13], [OX + 23, OY - 25], [OX + 20, OY - 27]], '#DFF6FF'); l.atop(function () { l.line(OX + 15, OY - 16, OX + 20, OY - 24, '#FF5CA8', 1); l.line(OX + 16, OY - 16, OX + 21, OY - 24, '#FF5CA8', 1); }); l.line(OX + 23, OY - 28, OX + 26, OY - 33, '#FFFFFF', 1); l.rect(OX + 19, OY - 29, 6, 1, '#8FA0BC'); }); },
      hat: function () { return ov(function (l) { l.ell(OX + 1, OY - 46, 8, 5, '#FF8FC6'); l.rect(OX - 7, OY - 46, 16, 3, '#FF8FC6'); l.atop(function () { l.rect(OX - 7, OY - 44, 16, 1, '#C8508F'); l.rect(OX - 4, OY - 49, 4, 1, '#FFD6EC'); l.px(OX - 2, OY - 46, '#3A1030').px(OX + 4, OY - 46, '#3A1030'); }); [[-7, -1], [-4, 0], [6, 0], [9, 1]].forEach(function (t) { for (var y = -43; y < (t[1] ? -30 : -36); y++) l.rect(OX + t[0] + Math.round(Math.sin(y / 2) * .8) + t[1] * Math.round((y + 43) / 5), OY + y, 1, 1, y & 1 ? '#FF8FC6' : '#FFD6EC'); }); }); } },
    fathom: { hat: function () { return ov(function (l) { var br = '#DDA43C', bs = '#96601E', bl = '#FFE08A', bd = '#5E3A14'; l.rect(OX - 1, OY - 62, 5, 3, bs); l.ell(OX + 1.5, OY - 47, 12, 12, br); l.rect(OX - 9, OY - 37, 21, 4, br);
        l.atop(function () { l.poly([[OX + 6, OY - 59], [OX + 14, OY - 47], [OX + 10, OY - 36], [OX + 2, OY - 35], [OX + 9, OY - 44]], bs); l.ell(OX - 5, OY - 54, 3, 2, bl); l.rect(OX - 9, OY - 34, 21, 1, bd); l.rect(OX - 7, OY - 36, 2, 2, bl); l.rect(OX + 8, OY - 36, 2, 2, bl);
          l.ell(OX + 5, OY - 46, 7, 7, bd); l.ell(OX + 5, OY - 46, 5.2, 5.2, '#06141C'); l.rect(OX + 2, OY - 47, 7, 2, '#19D3C5'); l.rect(OX + 4, OY - 47, 3, 2, '#B8FFF2'); l.px(OX + 5, OY - 47, '#06141C'); l.ell(OX - 9, OY - 46, 1.6, 3, bd); }); }); },
      back: function () { return ov(function (l) { l.curve([OX - 8, OY - 52], [OX - 20, OY - 56], [OX - 18, OY - 34], '#4A2E2E', 2); }); } },
    kuroshio: { back: function () { return ov(function (l) { l.line(OX + 9, OY - 16, OX - 8, OY - 46, '#8A5A30', 2); l.poly([[OX - 6, OY - 44], [OX - 11, OY - 42], [OX - 23, OY - 66], [OX - 21, OY - 70], [OX - 16, OY - 68]], '#B98A52'); l.atop(function () { l.poly([[OX - 11, OY - 42], [OX - 23, OY - 66], [OX - 21, OY - 70], [OX - 20, OY - 66], [OX - 9, OY - 43]], '#E4EEF8'); l.px(OX - 21, OY - 69, '#FFFFFF').px(OX - 22, OY - 66, '#FFFFFF'); }); }); } },
    marrow: { front: function () { return ov(function (l) { for (var i = 0; i < 4; i++) { l.rect(OX + 4 + i, OY - 28 + i * 3, 4, 2, '#EFE6D0'); l.rect(OX + 4 + i, OY - 26 + i * 3, 4, 1, '#3A3448'); } l.rect(OX + 8, OY - 18, 4, 4, '#3A3448'); l.rect(OX + 9, OY - 17, 2, 2, '#19D3C5'); l.px(OX + 9, OY - 17, '#B8FFF2'); }); },
      fx: function () { return ov(function (l) { [[12, -22, 3], [15, -29, 2], [8, -34, 3], [13, -40, 2]].forEach(function (w) { l.rect(OX + w[0], OY + w[1], 1, w[2], '#19D3C5'); l.px(OX + w[0], OY + w[1], '#B8FFF2'); }); l.px(OX + 4, OY - 39, '#19D3C5'); }, true); } },
    barnaby: { front: function () { return ov(function (l) { l.poly([[OX + 11, OY - 40], [OX + 19, OY - 52], [OX + 17, OY - 39]], '#DDE8F4'); l.poly([[OX + 11, OY - 40], [OX + 9, OY - 46], [OX + 13, OY - 43]], '#DDE8F4'); l.rect(OX + 12, OY - 39, 3, 2, '#E8B23E'); }); },
      fx: function () { return ov(function (l) { l.rect(OX + 24, OY - 60, 4, 1, '#FFFFFF'); l.px(OX + 26, OY - 59, '#FFFFFF').px(OX + 25, OY - 58, '#FFFFFF'); l.rect(OX + 24, OY - 57, 4, 1, '#FFFFFF'); l.rect(OX + 30, OY - 66, 3, 1, '#FFFFFF'); l.px(OX + 31, OY - 65, '#FFFFFF'); l.rect(OX + 30, OY - 64, 3, 1, '#FFFFFF'); }, true); } }
  };
  /* BISCUIT is all ours: a baby kraken in a bucket, 20 art px tall */
  function biscuitSprite(red) { return ov(function (l) { var bb = '#FFD9A0', bs = '#E8A86A', pk = '#FF7FA8', wd = '#9A6236', wdS = '#6A3E20';
    l.poly([[OX - 8, OY], [OX - 9, OY - 11], [OX + 9, OY - 11], [OX + 8, OY]], wd); l.atop(function () { l.rect(OX + 4, OY - 11, 5, 11, wdS); l.rect(OX - 9, OY - 8, 18, 1, '#6E7C92'); l.rect(OX - 8, OY - 3, 16, 1, '#6E7C92'); l.rect(OX - 4, OY - 11, 1, 11, wdS); l.rect(OX + 1, OY - 11, 1, 11, wdS); });
    l.rect(OX - 10, OY - 12, 20, 2, '#C88A4E');
    l.ell(OX, OY - 19, 9, 8, bb); l.rect(OX - 8, OY - 17, 16, 5, bb); l.poly([[OX - 7, OY - 25], [OX - 8, OY - 30], [OX - 3, OY - 26]], bb); l.poly([[OX + 7, OY - 25], [OX + 8, OY - 30], [OX + 3, OY - 26]], bb);
    l.atop(function () { l.poly([[OX + 5, OY - 26], [OX + 9, OY - 20], [OX + 8, OY - 12], [OX + 4, OY - 12], [OX + 6, OY - 18]], bs); l.rect(OX - 5, OY - 21, 3, 4, '#0A1226'); l.rect(OX + 2, OY - 21, 3, 4, '#0A1226'); l.px(OX - 5, OY - 21, '#FFFFFF').px(OX + 2, OY - 21, '#FFFFFF'); if (red) { l.rect(OX - 5, OY - 21, 3, 4, '#FF2E63'); l.rect(OX + 2, OY - 21, 3, 4, '#FF2E63'); l.px(OX - 4, OY - 20, '#FFE0E8').px(OX + 3, OY - 20, '#FFE0E8'); }
      l.px(OX - 7, OY - 16, pk).px(OX - 6, OY - 16, pk).px(OX + 6, OY - 16, pk).px(OX + 7, OY - 16, pk); l.px(OX - 1, OY - 16, '#7A3A2A').px(OX, OY - 15, '#7A3A2A').px(OX + 1, OY - 16, '#7A3A2A'); });
    [[-7], [-2], [3], [8]].forEach(function (a) { l.rect(OX + a[0] - 1, OY - 13, 3, 4, bb); l.px(OX + a[0], OY - 11, pk); });
    l.poly([[OX - 5, OY - 26], [OX - 3, OY - 31], [OX + 3, OY - 31], [OX + 5, OY - 26]], '#1C2233'); l.rect(OX - 6, OY - 27, 12, 1, '#E8B23E'); l.px(OX, OY - 29, '#F4F4FA'); }); }

  var HANDLE = {}, READY = false;
  function setup() { if (READY) return; var R = window.RIG; window.C276_RIGS.forEach(function (r) { R.CREW.push(r); }); READY = true; }
  function handle(id) { setup(); return HANDLE[id] || (HANDLE[id] = id === 'captain' ? window.PEOPLE.avatar() : window.PEOPLE.crewmate(id)); }
  var CACHE = {};
  function prop(id, k) { var key = id + '/' + k; if (CACHE[key] === undefined) CACHE[key] = PROP[id] && PROP[id][k] ? PROP[id][k]() : null; return CACHE[key]; }
  function shadow(ctx, x, y, k, w) { ctx.fillStyle = 'rgba(20,10,20,0.35)'; var W2 = w * k; for (var i = 0; i < 3; i++) { var ww = W2 - i * 4 * k; ctx.fillRect(Math.round(x - ww / 2), Math.round(y - (i === 0 ? 0 : i === 1 ? -k : k)), ww, k); } }
  /* motes: the rarity is seen from EPIC up (solid pixels on the grid, rising) */
  function motes(ctx, x, y, k, rar, seed, tall) { var c = RAR[rar], cl = RARL[rar], n = rar === 'EPIC' ? 9 : rar === 'LEGENDARY' ? 14 : 18, s = seed * 7919 + 13; function r() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = 0; i < n; i++) { var dx = Math.round((r() - .5) * 30), dy = -Math.round(r() * (tall || 62)) - 2, big = r() < .35; ctx.fillStyle = r() < .4 ? cl : c; if (big && rar !== 'EPIC') { ctx.fillRect(x + (dx - 1) * k, y + dy * k, 3 * k, k); ctx.fillRect(x + dx * k, y + (dy - 1) * k, k, 3 * k); } else ctx.fillRect(x + dx * k, y + dy * k, big ? 2 * k : k, 2 * k); } }
  /* a flat light pool under the feet (3 hard rings), in the rarity colour */
  function pool(ctx, x, y, k, rar, w) { var c = RAR[rar]; ctx.save(); for (var i = 0; i < 3; i++) { ctx.globalAlpha = 0.16 + i * 0.10; ctx.fillStyle = c; var ww = (w - i * 8) * k, hh = (7 - i * 2) * k; ctx.fillRect(Math.round(x - ww / 2), Math.round(y - hh / 2 + k), ww, hh); } ctx.restore(); }
  function drawMate(ctx, id, x, y, k, o) { o = o || {}; var m = BY[id], rar = m ? m.rar : null, P = window.PEOPLE, lx = x - OX * k, ly = y - OY * k;
    if (rar && rar !== 'RARE' && !o.plain) pool(ctx, x, y, k, rar, id === 'biscuit' ? 34 : 42);
    shadow(ctx, x, y + k, k, id === 'biscuit' ? 22 : 26);
    if (id === 'biscuit') { if (!o.plain) motes(ctx, x, y, k, rar, 8, 44); biscuitSprite(o.red).draw(ctx, lx, ly, k); return; }
    var b = prop(id, 'back'); if (b) b.draw(ctx, lx, ly, k);
    P.draw(ctx, handle(id), x, y, { size: 'stage', anim: o.anim || 'idle', tick: o.tick || 0, k: k, flip: o.flip });
    ['face', 'hat', 'front', 'fx'].forEach(function (n) { var f = prop(id, n); if (f) f.draw(ctx, lx, ly, k); });
    if (id === 'kuroshio' && o.stars >= 3) { ctx.fillStyle = '#0A1226'; ctx.fillRect(x - 13 * k, y - 49 * k, 27 * k, 3 * k); ctx.fillRect(x - 16 * k, y - 48 * k, 4 * k, 9 * k); ctx.fillStyle = '#FFD23C'; ctx.fillRect(x - 12 * k, y - 48 * k, 25 * k, k); ctx.fillRect(x - 15 * k, y - 47 * k, 2 * k, 7 * k); ctx.fillStyle = '#FFF6C8'; ctx.fillRect(x - 15 * k, y - 41 * k, 2 * k, k); }   // 3 stars: the gold cord and tassel on his hat
    if (rar && rar !== 'RARE' && !o.plain) motes(ctx, x, y, k, rar, id.length + id.charCodeAt(1)); }

  /* ---------- the card: 96 x 126 art px at 3 screen px (288 x 378) ---------- */
  var CW = 96, CH = 132, AX = 8, AY = 10;
  var STAR = (function () { var l = X.L(11, 11); l.poly([[5.5, 0], [7.2, 3.8], [11, 4.2], [8.2, 6.8], [9, 11], [5.5, 8.8], [2, 11], [2.8, 6.8], [0, 4.2], [3.8, 3.8]], '#FFD23C'); l.atop(function () { l.poly([[5.5, 0], [7.2, 3.8], [5.5, 5], [3.8, 3.8]], '#FFF6C8'); l.poly([[8.2, 6.8], [9, 11], [5.5, 8.8], [5.5, 7]], '#C8901E'); }); var o = X.L(13, 13); l.onto(o, 1, 1); o.outline(OUT); return o; })();
  var STAR0 = STAR.recolor({ '#FFD23C': '#2A3358', '#FFF6C8': '#2A3358', '#C8901E': '#2A3358' });
  function stars(ctx, x, y, k, n, max) { for (var i = 0; i < (max || 5); i++) (i < n ? STAR : STAR0).draw(ctx, x + i * 12 * k, y, k); }
  function cardLayer(id) { var m = BY[id], c = RAR[m.rar], cd = RARD[m.rar], cl = RARL[m.rar], l = X.L(CW, CH), B = window.C276_BUST, bust = B.bust(id), bg = B.bg(id), up = m.rar === 'LEGENDARY' || m.rar === 'MYTHICAL' ? 5 : 0, x, y;
    /* frame */ l.rect(AX - 5, AY - 5, 90, 118, OUT); l.rect(AX - 4, AY - 4, 88, 116, c); l.rect(AX - 4, AY + 110, 88, 2, cd); l.rect(AX + 82, AY - 4, 2, 116, cd); l.rect(AX - 4, AY - 4, 88, 1, cl); l.rect(AX - 4, AY - 4, 1, 116, cl); l.rect(AX - 1, AY - 1, 82, 110, OUT);
    bg.onto(l, AX, AY); l.rect(AX, AY + 84, 80, 24, '#141C3A'); l.rect(AX, AY + 84, 80, 1, OUT); l.rect(AX, AY + 85, 80, 1, cd);
    /* bust: clipped to the window at the sides and the bottom; LEGENDARY and MYTHICAL lean OUT of the frame at the top */
    for (y = 0; y < B.H; y++) for (x = 0; x < B.W; x++) { var v = bust.d[y * B.W + x]; if (!v) continue; var Y = AY + y - up; if (Y < 0 || y - up >= 84) continue; if (Y < AY && !up) continue; l.d[Y * CW + AX + x] = v; }
    /* rarity ornaments */
    if (m.rar !== 'RARE') [[AX - 5, AY - 5], [AX + 80, AY - 5], [AX - 5, AY + 108], [AX + 80, AY + 108]].forEach(function (p, i) { var px = p[0], py = p[1]; l.rect(px - 1, py - 1, 7, 7, OUT); l.rect(px, py, 5, 5, c); l.rect(px + 1, py + 1, 3, 3, cl); l.px(px + 2, py + 2, '#FFFFFF');
      if (m.rar === 'LEGENDARY' || m.rar === 'MYTHICAL') { var sx = i % 2 ? 1 : -1, sy = i < 2 ? -1 : 1; l.rect(px + 2 + sx * 4, py + 1, 2, 3, c); l.rect(px + 1, py + 2 + sy * 4, 3, 2, c); l.px(px + 2 + sx * 6, py + 2, c).px(px + 2, py + 2 + sy * 6, c); } });
    if (m.rar === 'MYTHICAL') { for (x = AX + 6; x < AX + 76; x += 10) { l.poly([[x, AY + 113], [x + 3, AY + 118], [x + 6, AY + 113]], c); } for (y = AY + 14; y < AY + 106; y += 12) { l.poly([[AX - 5, y], [AX - 8, y + 3], [AX - 5, y + 6]], c); l.poly([[AX + 85, y], [AX + 88, y + 3], [AX + 85, y + 6]], c); } }
    return l; }
  var CARDS = {};
  function txt(ctx, s, x, y, size, fill, o) { o = o || {}; ctx.save(); ctx.font = size + "px 'Jersey 25', monospace"; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic'; if (o.maxW) { var w = ctx.measureText(s).width; if (w > o.maxW) { ctx.translate(x, y); ctx.scale(o.maxW / w, 1); x = 0; y = 0; } } if (o.ow !== 0) { ctx.lineJoin = 'miter'; ctx.miterLimit = 2; ctx.lineWidth = o.ow || 6; ctx.strokeStyle = o.oc || '#0A1226'; ctx.strokeText(s, x, y); } ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore(); }
  /* card at (x, y), 3 px per art px: 288 x 378. o.stars, o.mini */
  function drawCard(ctx, id, x, y, o) { o = o || {}; var k = o.k || 3, m = BY[id], l = CARDS[id] || (CARDS[id] = cardLayer(id)); l.draw(ctx, x, y, k);
    var cx = x + (AX + 40) * k, by = y + (AY + 84) * k; txt(ctx, m.name, cx, by + 13.5 * k, 14 * k, '#FFFFFF', { align: 'center', ow: 2 * k, maxW: 76 * k }); txt(ctx, m.arch, cx, by + 21.5 * k, 22 / 3 * k, RARL[m.rar], { align: 'center', ow: 0, maxW: 76 * k });
    /* rarity tag */ var tw = (m.rar.length * 4.3 + 6) * k; ctx.fillStyle = '#0A1226'; ctx.fillRect(x + (AX + 1) * k, y + (AY + 1) * k, tw, 9 * k); ctx.fillStyle = RAR[m.rar]; ctx.fillRect(x + (AX + 2) * k, y + (AY + 2) * k, tw - 2 * k, 7 * k); txt(ctx, m.rar, x + (AX + 4) * k, y + (AY + 8.2) * k, 22 / 3 * k, '#0A1226', { ow: 0 });
    if (o.stars !== undefined) stars(ctx, x + (AX + 10) * k, y + (AY + 112) * k, k, o.stars); }

  window.C276 = { M: M, BY: BY, RAR: RAR, RARD: RARD, RARL: RARL, drawMate: drawMate, drawCard: drawCard, txt: txt, stars: stars, handle: handle, setup: setup, cardSize: [CW * 3, CH * 3], motes: motes, STAR: STAR };
})();
