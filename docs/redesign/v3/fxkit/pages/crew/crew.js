/* pages/crew/crew.js: THE CREW PAGE (brief 280 JOB 4). window.PAGE_CREW. ALL DATA IS MOCK.
   One canvas (1280 x 584) in the shell's body. ONE pixel size: every sprite is 3 screen px per art px (deck, figures, faces, cards);
   only the pop-up, which covers the page, shows the same art at 6. Everything drawn answers a tap (HITS is rebuilt on every draw). */
(function () {
  'use strict';
  var C = window.C276, X = window.PIX, BU = window.C276_BUST, K = 3, W = 1280, H = 584, LW = 852, FY = 354;   /* 316-P2: the deck row stands 30 px higher so each mate's stars fit UNDER him (was 384) */
  var S = { sel: 'kuroshio', deck: ['kuroshio', 'biscuit'], big: null, sign: null, signT: 0, own: { wren: 4, sorrel: 3, knox: 5, vesper: 2, nettle: 1, kuroshio: 3, biscuit: 1 }, copies: { wren: [3, 5], sorrel: [1, 3], knox: [0, 0], vesper: [1, 2], nettle: [0, 1], kuroshio: [2, 3], biscuit: [0, 1] },
    bond: { wren: '3,902', sorrel: '2,211', knox: '5,480', vesper: '640', nettle: '88', kuroshio: '1,284', biscuit: '12' }, pulse: 0, fast: false, clicks: 0 };
  var IDS = C.M.map(function (m) { return m.id; }), g, cv, HITS = [], plate3, T0 = 0, NOW = 0;
  var SLOTX = [561, 399, 237, 84], YOUX = 729;   /* deck[0] = IN FRONT (next to you), deck[1] = BEHIND, then slot 3 (sea 5) and slot 4 (game pass) */
  var FACE = { knox: [40, 38], vesper: [40, 41], nettle: [40, 34], fathom: [40, 37], kuroshio: [37, 39], marrow: [38, 40], barnaby: [40, 38], biscuit: [40, 36], wren: [40, 39], sorrel: [40, 37] };
  function txt(s, x, y, size, col, o) { C.txt(g, s, x, y, size, col, o); }
  function hit(x, y, w, h, fn, name) { HITS.push({ x: x, y: y, w: w, h: h, fn: fn, name: name }); }
  function box(x, y, w, h, rim, fill) { g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = rim; g.fillRect(x, y, w, h); g.fillStyle = '#0A1226'; g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = fill || '#141C3A'; g.fillRect(x + 6, y + 6, w - 12, h - 12); }
  function plateTag(s, cx, y, col, bg, size, minW) { size = size || 22; g.font = size + "px 'Jersey 25', monospace"; var w = Math.max(minW || 0, Math.ceil(g.measureText(s).width) + 18); g.fillStyle = '#0A1226'; g.fillRect(Math.round(cx - w / 2) - 3, y - 3, w + 6, size + 10); g.fillStyle = bg || '#141C3A'; g.fillRect(Math.round(cx - w / 2), y, w, size + 4); txt(s, cx, y + size - 1, size, col, { align: 'center', ow: 0 }); }
  function button(x, y, w, h, s, kind, fn, name) { var gold = kind === 'gold', off = kind === 'off'; g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 3, w + 6, h + 9); g.fillStyle = gold ? '#C8801E' : off ? '#161E40' : '#1D2A5C'; g.fillRect(x, y + 3, w, h); g.fillStyle = gold ? '#FFC83C' : off ? '#232C58' : '#2F429A'; g.fillRect(x, y, w, h - 3); g.fillStyle = gold ? '#FFE98A' : off ? '#2E3868' : '#5870D0'; g.fillRect(x, y, w, 3);
    txt(s, x + w / 2, y + h / 2 + 10, 30, gold ? '#3A2408' : off ? '#8FA0D8' : '#FFFFFF', { align: 'center', ow: gold || off ? 0 : 4, maxW: w - 14 }); hit(x, y, w, h + 3, fn, name); }
  function tile(x, y, w, h, head, val, col) { box(x, y, w, h, '#3A4A8C'); txt(head, x + w / 2, y + 27, 22, '#8FA0D8', { align: 'center', ow: 0, maxW: w - 14 }); txt(val, x + w / 2, y + h - 11, 30, col || '#FFFFFF', { align: 'center', ow: 4, maxW: w - 16 }); }
  function stars(x, y, k, n) { for (var i = 0; i < 5; i++) (i < n ? C.STAR : C.STAR0).draw(g, x + i * 12 * k, y, k); }
  function say(s) { S.sign = s; S.signT = NOW; }
  function onDeck(id) { return S.deck.indexOf(id); }
  /* 307-B: owned = in S.own (a NEW GAME's mates have 0 stars, so a star count is not a yes/no) */
  function has(id) { return S.own[id] !== undefined && S.own[id] !== null; }
  function starsOf(id) { return S.own[id] || 0; }
  /* 316-P2: a small star (7 art px + outline) for the row under each deck mate: five fit inside one mate's width, so two rows never read as one bar */
  var MINI = null; function mini() { if (MINI) return MINI; var mk = function (c, hi, lo) { var l = X.L(9, 9); l.poly([[4.5, 1], [5.7, 3.6], [8.4, 3.8], [6.3, 5.6], [7, 8.4], [4.5, 6.9], [2, 8.4], [2.7, 5.6], [0.6, 3.8], [3.3, 3.6]], c); if (hi) l.atop(function () { l.px(4, 2, hi).px(4, 3, hi).px(3, 4, hi); l.px(6, 6, lo).px(6, 7, lo); }); l.outline(X.OUT); return l; };
    MINI = { on: mk('#FFD23C', '#FFF6C8', '#C8901E'), off: mk('#2A3358') }; return MINI; }
  function starRow(cx, y, n) { var M = mini(), x0 = cx - 63; g.fillStyle = '#0A1226'; g.fillRect(x0 - 3, y - 3, 132, 33); g.fillStyle = '#141C3A'; g.fillRect(x0, y, 126, 27); for (var q = 0; q < 5; q++) (q < n ? M.on : M.off).draw(g, x0 + 3 + q * 24, y, K); }   /* whole 3-px positions (SLOTX are multiples of 3) */
  function tick() { return S.fast ? 0 : Math.floor((NOW - T0) / 100); }

  /* the tentacles that follow BISCUIT: only while it is on deck (its MYTHICAL world effect) */
  function tentacles() { var k = K, seaY = 246; [[69, 189, 1, 0], [330, 150, -1, 1.6], [639, 120, 1, 3]].forEach(function (t, n) { var sway = S.fast ? 0 : Math.sin((NOW - T0) / 900 + t[3]), rows = [], y;
      for (y = 0; y < t[1]; y += k) { var u = y / t[1], w = Math.max(1, Math.round(5.5 * (1 - u * .85))) * 2 * k, dx = Math.round(((Math.sin(u * 4 + n) * 7 + sway * 5) * u + u * u * 22) * t[2]) * k; rows.push([t[0] + dx - w / 2, seaY - y, w]); }
      g.fillStyle = '#0A1226'; rows.forEach(function (r) { g.fillRect(r[0] - k, r[1] - k, r[2] + 2 * k, k * 2); });
      rows.forEach(function (r, i) { g.fillStyle = '#6A1244'; g.fillRect(r[0], r[1], r[2], k); g.fillStyle = '#3A0830'; var sw = Math.ceil(r[2] * .4 / k) * k; g.fillRect(t[2] > 0 ? r[0] + r[2] - sw : r[0], r[1], sw, k); if (i % 4 === 1 && r[2] > 3 * k) { g.fillStyle = '#FF2E63'; g.fillRect(t[2] > 0 ? r[0] : r[0] + r[2] - k, r[1], k, k); } }); }); }
  function silhouette(x) { var c = silhouette.c; if (!c) { c = silhouette.c = document.createElement('canvas'); c.width = 112 * K; c.height = 92 * K; var cg = c.getContext('2d'); window.PEOPLE.draw(cg, window.PEOPLE.random(5), 56 * K, 88 * K, { size: 'stage', anim: 'idle', tick: 0, k: K }); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#1A2248'; cg.fillRect(0, 0, c.width, c.height); } g.save(); g.globalAlpha = 0.78; g.drawImage(c, x - 56 * K, FY - 88 * K); g.restore(); }

  function drawDeck() { g.drawImage(plate3, 0, 117, 284, 195, 0, 0, 852, 585);
    if (onDeck('biscuit') >= 0) { tentacles(); g.drawImage(plate3, 0, 198, 284, 26, 0, 243, 852, 78); }
    /* slot 4: game pass, slot 3: sea 5 */
    [[3, 'SLOT 4', 'GAME PASS', 'SLOT 4 COMES WITH A GAME PASS'], [2, 'SLOT 3', 'SEA 5', 'SLOT 3 OPENS WHEN YOU REACH SEA 5']].forEach(function (L) { var x = SLOTX[L[0]]; silhouette(x); C.LOCK.draw(g, x - 21, FY - 130, K);
      plateTag(L[1], x, FY + 10, '#8FA0D8', '#141C3A', 22, 96); if (L[0] === 3) { var w = 110, rx = x - w / 2, cols = ['#FF5C7A', '#FFC83C', '#5CE06A', '#4AA0FF', '#B060FF']; g.fillStyle = '#0A1226'; g.fillRect(rx - 3, FY + 37, w + 6, 32); cols.forEach(function (c, i) { g.fillStyle = c; g.fillRect(rx + i * 22, FY + 40, 22, 26); }); g.fillStyle = '#141C3A'; g.fillRect(rx + 3, FY + 43, w - 6, 20); txt(L[2], x, FY + 61, 22, '#FFFFFF', { align: 'center', ow: 0 }); } else plateTag(L[2], x, FY + 40, '#FFD23C', '#141C3A', 22, 96);
      hit(x - 70, FY - 190, 140, 262, function () { say(L[3]); }, 'slot' + (L[0] + 1)); });
    /* the two free slots */
    [0, 1].forEach(function (i) { var id = S.deck[i], x = SLOTX[i], tag = i === 0 ? 'IN FRONT' : 'BEHIND';
      if (!id) { g.fillStyle = 'rgba(255,210,60,0.22)'; g.fillRect(x - 54, FY - 150, 108, 150); g.fillStyle = '#FFD23C'; for (var d = 0; d < 108; d += 18) { g.fillRect(x - 54 + d, FY - 150, 9, 3); g.fillRect(x - 54 + d, FY - 3, 9, 3); } for (d = 0; d < 150; d += 18) { g.fillRect(x - 54, FY - 150 + d, 3, 9); g.fillRect(x + 51, FY - 150 + d, 3, 9); } txt('+', x, FY - 56, 60, '#FFD23C', { align: 'center', ow: 6 }); plateTag('EMPTY', x, FY + 10, '#FFFFFF', '#141C3A', 22, 96); plateTag(tag, x, FY + 40, i === 0 ? '#3A2408' : '#C8D0F0', i === 0 ? '#FFC83C' : '#232C58', 22, 96);
        hit(x - 70, FY - 190, 140, 262, function () { var m = C.BY[S.sel]; if (has(S.sel) && onDeck(S.sel) < 0) { S.deck[i] = S.sel; say(m.name + ' IS ON DECK'); } else say('TAP A MATE BELOW, THEN THIS SLOT'); }, 'empty' + i); return; }
      var m = C.BY[id], sel = S.sel === id; if (sel) { g.save(); g.globalAlpha = 0.20 + 0.10 * Math.sin(S.fast ? 0 : (NOW - T0) / 300); g.fillStyle = '#FFD23C'; g.fillRect(x - 60, FY - 6, 120, 15); g.fillRect(x - 48, FY - 12, 96, 27); g.restore(); }
      C.drawMate(g, id, x, FY, K, { tick: tick() + i * 3, stars: S.own[id] });
      plateTag(m.name, x, FY + 10, C.RAR[m.rar], '#141C3A', 22, 96); plateTag(tag, x, FY + 40, i === 0 ? '#3A2408' : '#C8D0F0', i === 0 ? '#FFC83C' : '#232C58', 22, 96); starRow(x, FY + 72, S.own[id] || 0);
      hit(x - 70, FY - 240, 140, 312, function () { if (S.sel === id) S.big = id; else S.sel = id; }, 'deck:' + id); });
    C.drawMate(g, 'captain', YOUX, FY + 3, K, { tick: tick() }); plateTag('YOU', YOUX, FY + 10, '#FFFFFF', '#141C3A', 22, 96); plateTag('CAPTAIN', YOUX, FY + 40, '#C8D0F0', '#232C58', 22, 96);
    hit(YOUX - 70, FY - 190, 140, 262, function () { say('YOUR MATES TAKE THE HITS BEFORE YOU DO'); }, 'you');
    box(12, 10, 252, 46, '#E8B23E'); txt('ON DECK  ' + S.deck.filter(Boolean).length + ' / 2', 138, 43, 30, '#FFD23C', { align: 'center', ow: 0 }); hit(12, 10, 252, 46, function () { say('2 MATES FIGHT BESIDE YOU. MORE SLOTS LATER'); }, 'count');
    if (window.SHELL && SHELL.dev) txt('MOCK', LW - 12, 26, 22, '#C8D0F0', { ow: 4, align: 'right' }); }   /* 289: the MOCK tag only with ?dev=1 */

  /* roster faces = the heads of the SAME figures that stand on the deck (26 x 26 art px at 3) */
  var FACES = {}, HEAD = { nettle: [1, -39], fathom: [1, -47], biscuit: [0, -17], kuroshio: [1, -41], barnaby: [3, -47], knox: [0, -43], sorrel: [1, -42], wren: [0, -42] };
  function face(id, dark) { var key = id + (dark ? 'd' : ''); if (FACES[key]) return FACES[key]; var big = document.createElement('canvas'); big.width = 96; big.height = 96; var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; C.drawMate(bg, id, 48, 90, 1, { plain: 1, tick: 0, noShadow: 1 });
    var h = HEAD[id] || [1, -43], c = document.createElement('canvas'); c.width = 26; c.height = 26; var cg = c.getContext('2d'); cg.drawImage(big, 48 + h[0] - 13, 90 + h[1] - 13, 26, 26, 0, 0, 26, 26); if (dark) { cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#2A3358'; cg.fillRect(0, 0, 26, 26); } return (FACES[key] = c); }
  function drawRoster() { var y0 = 462, n = IDS.length, cw = 81, x0 = 18; g.fillStyle = '#0A1226'; g.fillRect(0, y0 - 9, LW, H - y0 + 9); g.fillStyle = '#10183A'; g.fillRect(0, y0 - 6, LW, H - y0 + 6); g.fillStyle = '#3A4A8C'; g.fillRect(0, y0 - 6, LW, 3);
    IDS.forEach(function (id, i) { var x = x0 + i * cw, y = y0 + 6, m = C.BY[id], own = has(id), ns = starsOf(id), dk = onDeck(id), sel = S.sel === id, col = C.RAR[m.rar];
      g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 3, 84, 84); g.fillStyle = sel ? '#FFFFFF' : own ? col : '#2A3358'; g.fillRect(x, y, 78, 78); g.fillStyle = own ? '#2A3A78' : '#0E1430'; g.fillRect(x + 3, y + 3, 72, 72); if (own) { g.fillStyle = '#3A4E9C'; g.fillRect(x + 3, y + 3, 72, 36); }
      g.drawImage(face(id, !own), 1, 1, 24, 24, x + 3, y + 3, 72, 72);
      if (!own) txt('?', x + 39, y + 56, 48, '#8FA0D8', { align: 'center', ow: 6 });
      if (own) for (var s = 0; s < 5; s++) { g.fillStyle = '#0A1226'; g.fillRect(x + 1 + s * 15, y + 84, 15, 15); g.fillStyle = s < ns ? '#FFD23C' : '#2A3358'; g.fillRect(x + 4 + s * 15, y + 87, 9, 9); } else txt('ROLL', x + 39, y + 102, 22, '#8FA0D8', { align: 'center', ow: 0 });
      if (dk >= 0) { g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 9, 84, 24); g.fillStyle = '#FFC83C'; g.fillRect(x, y - 6, 78, 18); txt(dk === 0 ? 'FRONT' : 'DECK', x + 39, y + 9, 22, '#3A2408', { align: 'center', ow: 0 }); }
      if (sel) { g.fillStyle = '#FFFFFF'; g.fillRect(x + 30, y - (dk >= 0 ? 18 : 12), 18, 6); g.fillRect(x + 33, y - (dk >= 0 ? 12 : 6), 12, 3); }
      hit(x - 2, y - 8, 81, 116, function () { S.sign = null; if (S.sel === id && own) S.big = id; else S.sel = id; }, 'chip:' + id); }); }

  function nextRoll() { if (IDS.some(function (q) { return !has(q); })) return 'MORE CREW'; return starsOf(S.sel) < 5 ? 'MORE STARS' : null; }
  function toRolls() { try { if (window.SHELL && SHELL.go && SHELL.routes) { SHELL.routes.rerolls = '../rolls/index.html?tab=crew'; setTimeout(function () { SHELL.go('rerolls'); }, 600); } } catch (e) { } }
  function drawPanel() { var id = S.sel, m = C.BY[id], own = has(id), dk = onDeck(id), x0 = LW, cx = x0 + 15, col = C.RAR[m.rar];
    g.fillStyle = '#0A1226'; g.fillRect(x0, 0, W - x0, H); g.fillStyle = '#10183A'; g.fillRect(x0 + 3, 0, W - x0 - 3, H);
    C.drawCard(g, id, cx, 3, { stars: starsOf(id) }); if (!own) { g.fillStyle = 'rgba(10,18,38,0.55)'; g.fillRect(cx + 24, 30, 240, 252); plateTag('NOT FOUND YET', cx + 144, 140, '#FFFFFF', '#2A3358', 26); }
    hit(cx, 3, 288, 400, function () { S.big = id; }, 'card');
    var rx = cx + 296, rw = W - rx - 8; tile(rx, 6, rw, 72, 'BOND', own ? S.bond[id] : '?', '#5CE06A'); hit(rx, 6, rw, 72, function () { say('BOND = HITS ' + m.name + ' HAS TAKEN FOR YOU'); }, 'bond');
    tile(rx, 86, rw, 72, 'DAMAGE', m.dmg, '#FFD23C'); tile(rx, 166, rw, 72, 'RECHARGE', m.rech); tile(rx, 246, rw, 72, 'REACH', m.reach); tile(rx, 326, rw, 72, 'HELPS', m.syn, '#FF9FD0');
    hit(rx, 86, rw, 312, function () { say(m.move + ': ' + m.l1.toUpperCase()); }, 'stats');
    /* the CREW card move and AVENGE: a picture and one line each */
    var py = 414, pw = W - cx - 8; box(cx, py, pw, 46, col); C.icon(id).draw(g, cx + 6, py - 3, K); txt(m.move, cx + 64, py + 33, 30, '#FFFFFF', { ow: 4, maxW: pw - 190 }); txt('CREW CARD', cx + pw - 12, py + 31, 22, col, { ow: 0, align: 'right' });
    hit(cx, py, pw, 46, function () { S.big = id; }, 'move');
    py = 468; box(cx, py, pw, 46, '#FF5C5C', '#2A1220'); C.icon(id).draw(g, cx + 6, py - 3, K); txt('AVENGE', cx + 64, py + 32, 26, '#FF8A8A', { ow: 0 }); txt(m.a2.toUpperCase().replace(/\.$/, ''), cx + pw - 12, py + 31, 22, '#FFFFFF', { ow: 0, align: 'right', maxW: pw - 160 });
    hit(cx, py, pw, 46, function () { S.big = id; }, 'avenge');
    /* what you can do */
    var by = 526, w1 = 170, w2 = 150, w3 = pw - w1 - w2 - 16;
    if (!own) button(cx, by, w1, 46, 'ROLL FOR IT', 'gold', function () { say('ROLLS PAGE: CREW TAB'); try { if (window.SHELL && SHELL.go && SHELL.routes) { SHELL.routes.rerolls = '../rolls/index.html?tab=crew'; setTimeout(function () { SHELL.go('rerolls'); }, 600); } } catch (e) { } }, 'A');   /* 289: goes to the ROLLS page's CREW tab */
    else if (dk >= 0) button(cx, by, w1, 46, 'REST', 'blue', function () { S.deck[dk] = null; say(m.name + ' RESTS BELOW DECK'); }, 'A');
    else button(cx, by, w1, 46, 'PUT ON DECK', 'gold', function () { var e = S.deck[0] ? (S.deck[1] ? 1 : 1) : 0; if (!S.deck[0]) e = 0; else if (!S.deck[1]) e = 1; var old = S.deck[e]; S.deck[e] = id; say(old ? m.name + ' TAKES ' + C.BY[old].name + "'S PLACE" : m.name + ' IS ON DECK'); }, 'A');
    if (own && dk === 1) button(cx + w1 + 8, by, w2, 46, 'GO IN FRONT', 'gold', function () { S.deck = [S.deck[1], S.deck[0]]; say(m.name + ' STANDS IN FRONT'); }, 'B');
    else if (own && dk === 0 && nextRoll()) button(cx + w1 + 8, by, w2, 46, nextRoll(), 'gold', function () { say('ROLLS PAGE: CREW TAB'); toRolls(); }, 'B');   /* 316-P2: the one NEXT when he already stands in front: more mates, or stars from copies */
    else if (own && dk === 0) button(cx + w1 + 8, by, w2, 46, 'IN FRONT', 'off', function () { say(m.name + ' ALREADY STANDS IN FRONT'); }, 'B');
    else button(cx + w1 + 8, by, w2, 46, 'IN FRONT', 'off', function () { say(own ? 'PUT ' + m.name + ' ON DECK FIRST' : 'YOU HAVE NOT FOUND ' + m.name + ' YET'); }, 'B');
    button(cx + w1 + w2 + 16, by, w3, 46, 'BIG', 'blue', function () { S.big = id; }, 'BIG'); }

  function bubble(s, x, y, size) { g.font = size + "px 'Jersey 25', monospace"; var w = Math.ceil(g.measureText(s).width) + 30, h = size + 18; g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillRect(x + 21, y + h + 3, 18, 6); g.fillRect(x + 21, y + h + 9, 12, 6); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, w, h); g.fillRect(x + 24, y + h, 12, 6); g.fillRect(x + 24, y + h + 6, 6, 6); txt(s, x + 15, y + size + 4, size, '#0A1226', { ow: 0 }); }
  /* tap a mate to see them BIG: the same art at 6 (the page behind is dimmed) */
  function drawBig() { var id = S.big, m = C.BY[id], own = has(id), col = C.RAR[m.rar], k = 6, x = 42, y = 16, w = 1196, h = 552;
    g.fillStyle = 'rgba(6,10,24,0.80)'; g.fillRect(0, 0, W, H); hit(0, 0, W, H, function () { S.big = null; }, 'big-outside');
    g.fillStyle = '#0A1226'; g.fillRect(x - 6, y - 6, w + 12, h + 12); g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = '#0A1226'; g.fillRect(x + 6, y + 6, w - 12, h - 12); g.fillStyle = '#141C3A'; g.fillRect(x + 12, y + 12, w - 24, h - 24); hit(x, y, w, h, function () {}, 'big-body');
    /* the portrait */ var bx = x + 24, by = y + 26; g.fillStyle = '#0A1226'; g.fillRect(bx - 6, by - 6, 492, 516); BU.bg(id).draw(g, bx, by, k); BU.bust(id).draw(g, bx, by, k); if (!own) { g.fillStyle = 'rgba(10,18,38,0.5)'; g.fillRect(bx, by, 480, 504); }
    /* the figure on a plank */ var fx = x + 660, fy = y + 470; g.fillStyle = '#0A1226'; g.fillRect(fx - 132, fy - 6, 264, 48); g.fillStyle = '#9A6236'; g.fillRect(fx - 126, fy, 252, 36); g.fillStyle = '#C88A4E'; g.fillRect(fx - 126, fy, 252, 6); g.fillStyle = '#6A3E20'; g.fillRect(fx - 126, fy + 30, 252, 6); g.fillRect(fx - 42, fy + 6, 6, 24); g.fillRect(fx + 48, fy + 6, 6, 24);
    C.drawMate(g, id, fx, fy, k, { tick: tick(), stars: starsOf(id), noShadow: 1 });
    bubble(m.shout, fx - 100, y + 30, 30);
    /* the words */ var tx = x + 800, tw = w - 800 - 26; txt(m.name, tx, y + 76, 64, col, { ow: 8, maxW: tw - 60 }); txt(m.rar + ' · ' + m.arch, tx, y + 104, 22, '#C8D0F0', { ow: 0, maxW: tw });
    for (var i = 0; i < 5; i++) (i < starsOf(id) ? C.STAR : C.STAR0).draw(g, tx - 2 + i * 72, y + 110, k);
    var py = y + 198; box(tx, py, tw, 112, col); C.icon(id).draw(g, tx + 4, py + 2, k); txt(m.move, tx + 122, py + 38, 30, '#FFFFFF', { ow: 4, maxW: tw - 134 }); txt(m.dmg + '  ·  ' + m.rech + '  ·  ' + m.reach, tx + 122, py + 64, 22, '#FFD23C', { ow: 0, maxW: tw - 134 }); txt('HELPS ' + m.syn, tx + 122, py + 90, 22, '#FF9FD0', { ow: 0, maxW: tw - 134 });
    txt(m.l1, tx + 4, py + 140, 22, '#FFFFFF', { ow: 0, maxW: tw - 4 }); txt(m.l2, tx + 4, py + 164, 22, '#FFFFFF', { ow: 0, maxW: tw - 4 });
    py = y + 378; box(tx, py, tw, 86, '#FF5C5C', '#2A1220'); txt('AVENGE', tx + 14, py + 32, 26, '#FF8A8A', { ow: 0 }); txt('IF ' + m.name + ' FALLS', tx + tw - 14, py + 31, 22, '#C8A0A8', { ow: 0, align: 'right' }); txt(m.a1, tx + 14, py + 54, 22, '#FFFFFF', { ow: 0, maxW: tw - 28 }); txt(m.a2, tx + 14, py + 76, 22, '#FFFFFF', { ow: 0, maxW: tw - 28 });
    py = y + 492; txt('3 STARS', tx + 4, py, 22, '#FFD23C', { ow: 0 }); txt(m.s3, tx + 92, py, 22, '#FFFFFF', { ow: 0, maxW: tw - 94 }); txt('5 STARS', tx + 4, py + 28, 22, '#FFD23C', { ow: 0 }); txt(m.s5, tx + 92, py + 28, 22, '#FFFFFF', { ow: 0, maxW: tw - 94 });
    txt(own ? 'BOND ' + S.bond[id] + ' HITS TAKEN FOR YOU' : 'NOT FOUND YET: ROLL FOR IT', x + 520, y + h - 22, 22, own ? '#5CE06A' : '#8FA0D8', { ow: 0 });
    /* X */ var xx = x + w - 58, xy = y + 14; g.fillStyle = '#0A1226'; g.fillRect(xx - 3, xy - 3, 50, 50); g.fillStyle = '#E43B44'; g.fillRect(xx, xy, 44, 44); g.fillStyle = '#9E1F36'; g.fillRect(xx, xy + 38, 44, 6); txt('X', xx + 22, xy + 33, 34, '#FFFFFF', { align: 'center', ow: 4 }); hit(xx - 4, xy - 4, 52, 52, function () { S.big = null; }, 'big-x'); }
  function drawSign() { if (!S.sign) return; if (!S.fast && NOW - S.signT > 1900) { S.sign = null; return; } g.font = "26px 'Jersey 25', monospace"; var w = Math.min(820, Math.ceil(g.measureText(S.sign).width) + 40), x = (S.big ? W : LW) / 2 - w / 2, y = S.big ? 20 : 70; g.fillStyle = '#0A1226'; g.fillRect(x - 4, y - 4, w + 8, 52); g.fillStyle = '#E8B23E'; g.fillRect(x, y, w, 44); g.fillStyle = '#3A2408'; g.fillRect(x + 3, y + 3, w - 6, 38); txt(S.sign, x + w / 2, y + 31, 26, '#FFE98A', { align: 'center', ow: 0, maxW: w - 24 }); }

  function render() { NOW = performance.now(); HITS = []; g.imageSmoothingEnabled = false; drawDeck(); drawRoster(); drawPanel(); drawSign(); if (S.big) drawBig(); if (S.big && S.sign) drawSign(); }
  function click(px, py) { S.clicks++; for (var i = HITS.length - 1; i >= 0; i--) { var h = HITS[i]; if (px >= h.x && py >= h.y && px < h.x + h.w && py < h.y + h.h) { h.fn(); push(); render(); return h.name; } } return null; }
  function loop() { render(); if (!S.fast) requestAnimationFrame(loop); }

  /* 307-B THE ONE CREW (fxkit/game/DATA-CONTRACT.md): in the game (state.js gives PLAYER.crew) the roster, stars and deck are PLAYER.crew's, not the mock above.
     pull() reads it once the shell has loaded the save; push() writes the deck back after every tap that changed it. Bond: PLAYER.crew.owned[id].bond if it ever exists, else 0. */
  function pull() { var PC = window.PLAYER && window.PLAYER.crew; if (!PC || !PC.owned) return; S.game = true; S.own = {}; S.bond = {};
    Object.keys(PC.owned).forEach(function (id) { var e = PC.owned[id] || {}; if (!C.BY[id]) return; S.own[id] = Math.max(0, Math.min(5, e.stars | 0)); S.bond[id] = String(e.bond || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); });
    var d = PC.deck || []; S.deck = [has(d[0]) ? d[0] : null, has(d[1]) && d[1] !== d[0] ? d[1] : null];
    S.sel = S.deck[0] || S.deck[1] || Object.keys(S.own)[0] || 'wren'; }
  function push() { if (!S.game) return; var P = window.PLAYER, d = [S.deck[0] || null, S.deck[1] || null]; if (String(d) === String(P.crew.deck || [])) return; P.crew.deck = d; if (P.changed) P.changed('crew'); }
  window.PAGE_CREW = {
    open: function (stage, o) { o = o || {}; C.setup(); S.fast = !!o.fast;
      window.SHELL.mount({ page: 'crew', title: 'CREW', stage: stage, fit: true, body: true, persist: !o.fresh }); pull();
      if (o.sel && C.BY[o.sel]) S.sel = o.sel; if (o.deck) S.deck = [o.deck[0] || null, o.deck[1] || null]; if (o.big && C.BY[o.big]) { S.big = o.big; S.sel = o.big; } var body = window.SHELL.body; cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;cursor:pointer'; body.appendChild(cv); g = cv.getContext('2d');
      plate3 = document.createElement('canvas'); plate3.width = 640; plate3.height = 360; var pg = plate3.getContext('2d'); pg.imageSmoothingEnabled = false; pg.drawImage(o.plate, 0, 0, 1280, 720, 0, 0, 640, 360);
      var p3 = document.createElement('canvas'); p3.width = 284; p3.height = 312; p3.getContext('2d').drawImage(plate3, 0, 0); plate3 = p3;
      cv.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(); click((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); });
      addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.big) { S.big = null; render(); } });
      T0 = performance.now(); loop(); },
    test: { state: function () { return JSON.parse(JSON.stringify({ sel: S.sel, deck: S.deck, big: S.big, sign: S.sign, clicks: S.clicks, game: !!S.game, own: S.own })); }, hits: function () { return HITS.map(function (h) { return { name: h.name, x: h.x + h.w / 2, y: h.y + h.h / 2, w: h.w, h: h.h }; }); }, render: render, ids: IDS } };
})();
