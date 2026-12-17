/* THE ROD RACK: the rod pop-up of the Fishing page as a PLACE (owner, 2026-12-14: "do some upgrades on the fish page, especially the upgrade pop up
   on the rods"). Same family as tackle.js (TACKLE BOX) and pearlshop.js (BUBBLE WORKS): the quest board's wood, a name plank, a purse, a red X,
   a window with the things as drawn objects, a plank under each, one paper counter with the only sentences and ONE big button.
   window.RODRACK = { open(host, api), close(), isOpen(), refresh(), test }. Every selector starts with .rr- . No image files.

   WHAT THE PLAYER SEES
   - The shed wall on the pier with a rack: every rod of the game stands in it, in its own look (the same colours, tip ornament and aura the pier
     draws). To the right the hero sits on the pier and HOLDS the chosen rod, so one sees how it will look before paying.
   - Four states that look different: IN HAND (gold plank, gold back), OWNED (cream "OWNED"), CAN BUY (green price), TOO DEAR (red "NEED 1.75M"),
     LOCKED (a dark shape, "???", a padlock; the counter says which rod opens it).
   - ONE gold "NEXT" note: the cheapest useful thing you can pay for; if nothing, the cheapest thing with how much is missing. Never a Robux thing.
   - The two CHARMS (the upgrades that stay when you change rod) hang from a beam over the hero: they belong to the fisher, not to a rod.
   - The counter: the name, what it does as before > after ("LUCK 0 > 2: BETTER FISH MORE OFTEN"), and one button: BUY / USE THIS ROD / NEED X MORE.

   api = { wallet() -> Beli, rods: [{ n, c, wrap, th, tipS, aura, prism, price, rbx, luck, line, bubble, cool, floor, special, pay }], owned: [0/1],
           equipped() -> index, luckBase() -> luck that does not come from the rod, zoneName(i), fmt(n), snd(name, vol, pitch), onClose(),
           onBuyRod(i) -> bool (you take the Beli, mark it owned and put it in the hand), onUse(i),
           upgrades: [{ id, n, kind: 'luck' | 'beli', step, max, lv() -> level, price() -> Beli for the next level }], onBuyUp(id) -> bool }
   A rod is LOCKED (a dark shape) only while it is more than one step past your best rod AND you cannot pay for it: nothing that could be bought
   before is refused now.
   TEST HOOKS: RODRACK.test = { state(), pick(key), press() -> bool, next(), seek(ms or null), minFont(), words() }. Keys: 'r0'.. rods, 'u0'.. charms. */
(function () {
  'use strict';
  var api = null, host = null, root = null, board = null, scene = null, sx = null, raf = 0, poll = 0, sig = '', styled = false, cache = {}, timers = [];
  var page = 0, sel = null, frozen = null, t0 = 0, first = true, fxs = [], cheerAt = -1e9, heroH = null, tipC = {};
  var W = 274, H = 68, SLOT = 28, RX = 2, WALL = 200, INK = '#2A1A0C', OUT = '#05070F';

  // ---------- small helpers (the same recipes as tackle.js, so the pop-ups are one family)
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(seed) { var s = (seed | 0) || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function url(key, w, h, draw) { if (cache[key]) return cache[key]; var c = cv(w, h), x = c.getContext('2d'); draw(x, function (a, b, ww, hh, q) { x.fillStyle = q; x.fillRect(a, b, ww, hh); }); return (cache[key] = 'url(' + c.toDataURL() + ')'); }
  function wood(w, h) {
    return url('wood' + w + 'x' + h, w, h, function (x, r) {
      var Q = rng(77), y, i, ph = 21, cols = ['#8A5A2E', '#7C4F29', '#93602F', '#84552B'];
      r(0, 0, w, h, '#1A0E06');
      for (y = 5, i = 0; y < h - 5; y += ph, i++) {
        var hh = Math.min(ph, h - 5 - y), n, j; r(5, y, w - 10, hh, cols[i % 4]); r(5, y, w - 10, 1, '#A8733E'); r(5, y + hh - 1, w - 10, 1, '#3A2413');
        n = 9 + Math.floor(Q() * 6); for (j = 0; j < n; j++) { var gx = 6 + Math.floor(Q() * (w - 40)), gy = y + 2 + Math.floor(Q() * (hh - 4)), gl = 6 + Math.floor(Q() * 22); r(gx, gy, gl, 1, '#6B4322'); }
        var s2 = 30 + Math.floor(Q() * (w - 60)); r(s2, y, 1, hh, '#3A2413');
      }
      r(1, 1, w - 2, 4, '#5A3618'); r(1, h - 5, w - 2, 4, '#4A2C13'); r(1, 1, 4, h - 2, '#5A3618'); r(w - 5, 1, 4, h - 2, '#4A2C13');
      r(1, 1, w - 2, 1, '#A8733E'); r(1, 1, 1, h - 2, '#A8733E'); r(5, 5, w - 10, 1, '#1A0E06'); r(5, h - 6, w - 10, 1, '#1A0E06'); r(5, 5, 1, h - 10, '#1A0E06'); r(w - 6, 5, 1, h - 10, '#1A0E06');
      [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]].forEach(function (p) { r(p[0], p[1], 2, 2, '#C9CFDA'); r(p[0] + 1, p[1] + 1, 1, 1, '#6C7488'); });
    });
  }
  /* a plank: one board of the same wood, a dark line round it. tone: 'wood' | 'sel' (teal) | 'gold' | 'dim' */
  var PLK = { wood: ['#7C4F29', '#A8733E', '#3A2413', '#6B4322'], sel: ['#2FB5AD', '#B8FFF2', '#1F7F78', '#27A098'], gold: ['#F2B93A', '#FFF8CC', '#A8701C', '#D99A1C'], dim: ['#4A3524', '#5E4630', '#24180E', '#3E2C1C'] };
  function plank(w, h, tone) {
    return url(['plk', w, h, tone].join(), w, h, function (x, r) {
      var C = PLK[tone] || PLK.wood, Q = rng(w * 7 + h + tone.length), i; r(0, 0, w, h, '#1A0E06'); r(1, 1, w - 2, h - 2, C[0]); r(1, 1, w - 2, 1, C[1]); r(1, h - 3, w - 2, 2, C[2]);
      for (i = 0; i < w * h / 60; i++) r(2 + Math.floor(Q() * (w - 12)), 3 + Math.floor(Q() * (h - 7)), 3 + Math.floor(Q() * 8), 1, C[3]);
      r(2, 2, 1, 1, '#1A0E06'); r(w - 3, 2, 1, 1, '#1A0E06');
    });
  }
  var TONE = { plain: ['#F3E2B3', '#DCC48C', '#C9AE74', '#FFF3D0'], gold: ['#FFE27A', '#F2B93A', '#D99A1C', '#FFF8CC'], card: ['#E4D2A4', '#CDB67E', '#B89E66', '#F3E2B3'], dim: ['#9A8462', '#7E6A4C', '#6A583E', '#B09A74'] };
  function paper(w, h, tone, seed) {
    return url(['paper', w, h, tone, seed].join(), w + 2, h + 2, function (x, r) {
      var Q = rng(seed * 31 + 7), C = TONE[tone] || TONE.plain, i, b = [], d = 1;
      for (i = 0; i < w; i++) { if (Q() < .35) d += Q() < .5 ? -1 : 1; d = Math.max(0, Math.min(2, d)); b[i] = h - 1 - d; }
      for (i = 0; i < w; i++) r(i + 2, 2, 1, b[i] + 1, 'rgba(10,5,0,.45)');
      for (i = 0; i < w; i++) { r(i, 0, 1, b[i] + 1, INK); if (i > 0 && i < w - 1) { r(i, 1, 1, b[i] - 1, C[0]); r(i, b[i] - 1, 1, 1, C[1]); } }
      r(1, 1, w - 2, 1, C[3]); r(w - 2, 2, 1, h - 6, C[1]);
      for (i = 0; i < Math.floor(w * h / 260); i++) r(2 + Math.floor(Q() * (w - 5)), 3 + Math.floor(Q() * (h - 9)), 1 + Math.floor(Q() * 2), 1, C[1]);
    });
  }
  function frame(o) { return url(['fr', o.line, o.hi, o.face, o.lo].join(), 16, 16, function (x, r) { var n = 16, X, Y; for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var m = Math.min(X, n - 1 - X) + Math.min(Y, n - 1 - Y); if (m < 2) continue; var e = X === 0 || Y === 0 || X === n - 1 || Y === n - 1 || (m === 2 && (X < 2 || X > n - 3)); r(X, Y, 1, 1, e ? o.line : Y <= 2 ? o.hi : Y >= n - 4 ? o.lo : o.face); } }); }
  var F_GO = { line: '#0B2E2A', hi: '#B8FFF2', face: '#2FB5AD', lo: '#1F7F78' }, F_X = { line: '#2A0A06', hi: '#F0907A', face: '#B3402A', lo: '#7A2415' }, F_NAVY = { line: '#05070F', hi: '#34488C', face: '#1B2A5A', lo: '#0A1024' }, F_OFF = { line: '#1A0E06', hi: '#8A7458', face: '#5E4C36', lo: '#3A2D1E' }, F_GOLD = { line: '#3A1A02', hi: '#FFF6C8', face: '#FFC440', lo: '#E0861A' }, F_RBX = { line: '#06381A', hi: '#D8FFE2', face: '#2FCB66', lo: '#148A40' };
  var PAL = { k: INK, w: '#FFFFFF', y: '#FFD24A', Y: '#FFF2A8', o: '#E0902A', O: '#A85E14', g: '#B4BCCB', G: '#6C7488', t: '#3FB8A8', T: '#1F7F78', d: '#FFE9B8', r: '#E8442E', n: '#7CF29A' };
  var ICON = {
    coin: ['...kkkk...', '.kkyyyykk.', '.kyYYyyok.', 'kyYyyyyyok', 'kyYykkyyok', 'kyyykkyyok', 'kyyyyyyook', '.kyyyyook.', '.kkooookk.', '...kkkk...'],
    luck: ['....kk....', '...kyyk...', '...kyyk...', 'kkkkyYkkkk', 'kyyyYYyyyk', '.kyyYYyyk.', '..kyyyyk..', '.kyyykyyyk', '.kyyk.kyyk', '.kkk...kkk'],
    down: ['...kkkk...', '...kttk...', '...kttk...', '...kttk...', '...kttk...', 'kkkkttkkkk', 'kttttttttk', '.kttttttk.', '..kttttk..', '...kttk...', '....kk....'],
    plus: ['...kkkk...', '...kddk...', '...kddk...', 'kkkkddkkkk', 'kddddddddk', 'kddddddddk', 'kkkkddkkkk', '...kddk...', '...kddk...', '...kkkk...'],
    lock: ['..kkkkkk..', '.kggggggk.', 'kggkkkkggk', 'kgk....kgk', 'kkkkkkkkkk', 'kyyyyyyyyk', 'kyyykkyyyk', 'kyyykkyyyk', 'kyyyyyyyyk', 'kkkkkkkkkk'],
    tick: ['.........kk', '........knk', '.......knnk', 'kk....knnk.', 'knk..knnk..', 'knnkknnk...', '.knnnnk....', '..knnk.....', '...kk......'],
    pin: ['.kkk.', 'kywyk', 'kyyyk', 'kyoyk', '.kkk.', '..g..', '..g..']
  };
  function icon(name, k, css) { var rows = ICON[name], h = rows.length, w = 0, c, x, i, j; rows.forEach(function (r) { w = Math.max(w, r.length); }); c = cv(w, h); x = c.getContext('2d'); for (j = 0; j < h; j++) for (i = 0; i < rows[j].length; i++) { var q = PAL[rows[j][i]]; if (q) { x.fillStyle = q; x.fillRect(i, j, 1, 1); } } c.className = 'rr-cv'; c.style.cssText = 'width:' + w * k + 'px;height:' + h * k + 'px;' + (css || ''); return c; }
  function el(cls, css, html) { var d = document.createElement('div'); d.className = cls || ''; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function btn(fr, css, html, sz) { var d = el('rr-btn rr-tap', css + ';border-image-source:' + frame(fr)), i = el('rr-c', 'position:absolute;inset:-12px;font-size:' + (sz || 30) + 'px;color:#fff;gap:10px;white-space:nowrap', html); d.appendChild(i); d.inn = i; return d; }
  function later(ms, fn) { var id = setTimeout(function () { fn(); }, ms); timers.push(id); return id; }
  function wig(d) { if (!d) return; d.classList.remove('rr-wig'); void d.offsetWidth; d.classList.add('rr-wig'); }
  function q$(s) { return root ? root.querySelector(s) : null; }
  function T() { return frozen !== null ? frozen : performance.now() - t0; }
  function fmt(n) { try { if (api && api.fmt) return api.fmt(n); } catch (e) { } return String(n); }
  function snd(n, v, p) { try { if (api && api.snd) api.snd(n, v === undefined ? 1 : v, p === undefined ? 1 : p); } catch (e) { } }

  // ---------- the state, read from the api every time
  function rods() { return (api && api.rods) || []; }
  function ups() { return (api && api.upgrades) || []; }
  function wallet() { return (api && api.wallet ? +api.wallet() : 0) || 0; }
  function eq() { var e = api && api.equipped ? +api.equipped() : 0; return rods()[e] ? e : 0; }
  function own(i) { return !!(api && api.owned && api.owned[i]); }
  function base() { return (api && api.luckBase ? +api.luckBase() : 0) || 0; }
  function best() { var b = 0; rods().forEach(function (r, i) { if (own(i) && !r.rbx) b = i; }); return b; }
  function zname(i) { var n = ''; try { n = api.zoneName ? api.zoneName(i) : ''; } catch (e) { } return String(n || 'ZONE ' + (i + 1)).toUpperCase(); }
  function short(r) { return String(r.n).replace(/ ROD$/, ''); }
  /* 'hand' | 'owned' | 'buy' | 'dear' | 'lock' | 'rbx' */
  function rodState(i) { var r = rods()[i]; if (eq() === i) return 'hand'; if (own(i)) return 'owned'; if (r.rbx) return 'rbx'; if (wallet() >= r.price) return 'buy'; return i <= best() + 1 ? 'dear' : 'lock'; }
  function upState(i) { var u = ups()[i]; if (u.lv() >= u.max) return 'max'; return wallet() >= u.price() ? 'buy' : 'dear'; }
  function stateOf(key) { return key.charAt(0) === 'r' ? rodState(+key.slice(1)) : upState(+key.slice(1)); }
  function priceOf(key) { return key.charAt(0) === 'r' ? rods()[+key.slice(1)].price : ups()[+key.slice(1)].price(); }
  /* THE ONE NEXT: the cheapest useful thing you can pay for; if nothing, the cheapest thing, with how much is missing. Never Robux, never a locked shape. */
  function pickNext() {
    var c = [], w = wallet(), can, b = best();
    rods().forEach(function (r, i) { if (!own(i) && !r.rbx && i > b && rodState(i) !== 'lock') c.push({ key: 'r' + i, p: r.price }); });
    ups().forEach(function (u, i) { if (u.lv() < u.max) c.push({ key: 'u' + i, p: u.price() }); });
    c.sort(function (a, d) { return a.p - d.p; }); can = c.filter(function (q) { return q.p <= w; });
    if (can.length) return { key: can[0].key, need: 0 }; if (c.length) return { key: c[0].key, need: c[0].p - w }; return { key: null, need: 0 };
  }
  function pageOf(key) { return key && key.charAt(0) === 'u' ? 1 : 0; }

  // ---------- THE ART. Everything is drawn in art pixels (one art pixel = 4 screen pixels), on one 274 x 68 window.
  function tip(r) { var k = r.n; if (tipC[k]) return tipC[k]; var rows = r.tipS[0], pal = r.tipS[1], h = rows.length, w = rows[0].length, c = cv(w, h), x = c.getContext('2d'), i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (pal[rows[j][i]]) { x.fillStyle = pal[rows[j][i]]; x.fillRect(i, j, 1, 1); } return (tipC[k] = c); }
  function hue(v) { return 'hsl(' + (Math.floor(((v % 360) + 360) % 360 / 30) * 30) + ',95%,66%)'; }
  function px(x, a, b, w, h, c) { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); }
  /* what a rod gives off, at its tip: the same four ideas as on the pier (sparks, a lamp, gold dust, colours) */
  function aura(x, r, tx, ty, t) {
    var i, f = Math.floor(t / 130);
    if (r.aura === 'spark') { for (i = 0; i < 3; i++) { var ph = (f + i * 5) % 9; if (ph < 3) px(x, tx + Math.round(Math.sin(i * 9 + Math.floor(t / 900)) * 6), ty - 3 + Math.round(Math.cos(i * 5 + Math.floor(t / 900)) * 5), 1, 1 + (i % 2), i ? '#FFF26A' : '#FFFFFF'); } }
    if (r.aura === 'glow') { var g = f % 4 < 2 ? 5 : 6; [[-g, 0], [g, 0], [0, -g], [0, g - 1], [-g + 1, -g + 1], [g - 1, -g + 1]].forEach(function (p, j) { px(x, tx + p[0], ty - 3 + p[1], 1, 1, j % 2 ? '#8CFFE0' : '#DFFFF6'); }); }
    if (r.aura === 'gold') { for (i = 0; i < 4; i++) { var gp = ((t / 900 + i * .25) % 1); if (gp < .8) px(x, tx - 5 + i * 3, ty + Math.round(gp * 12), 1, 1, gp < .4 ? '#FFF6C8' : '#FFD24A'); } }
    if (r.aura === 'prism') { for (i = 0; i < 5; i++) px(x, tx - 6 + ((f + i * 3) % 13), ty - 7 + ((i * 5 + f) % 9), 1, 1, hue(t / 6 + i * 70)); }
  }
  /* THE TOP RODS ARE SHOWPIECES (owner, 2026-12-14: "people like COOL stuff, we dont want to be ALL bland for really good stuff"). The common rods
     stay plain on purpose: a stick, a wrap, a small ornament. A rod whose aura is 'glow', 'gold' or 'prism' gets a HEAD of its own shape that moves,
     light of its own colour on the wall, a body detail, and one line of story. Keyed on the aura kind, never on a rod's name. */
  var STORY = { glow: 'ITS LAMP WAS CUT FROM AN ANGLER FISH IN THE TRENCH. IT STILL HUNTS.', gold: "THE SEA KING'S OWN FORK. HIS SERPENT NEVER LET GO OF IT.", prism: 'GROWN, NOT MADE: ONE CRYSTAL FROM THE RAINBOW REEF.' };
  var TRIDENT = ['Y....Y....Y', 'Y....Y....Y', 'YH...Y...HY', '.Y...H...Y.', '.YY..Y..YY.', '..YYYHYYY..', '....YRY....', '....DYD....'], CRYSTAL = ['....W....', '...WCW...', '..WCCMW..', '.WCCMMMW.', 'WCCCMMMPW', '.WCMMMPW.', '.WCMMPPW.', '..WMPPW..', '..WMPW...', '...WPW...', '....W....'];
  function stamp(x, c, dx, dy) { var o = cv(c.width + 2, c.height + 2), q = o.getContext('2d'); [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (a) { q.drawImage(c, a[0], a[1]); }); q.globalCompositeOperation = 'source-in'; q.fillStyle = OUT; q.fillRect(0, 0, o.width, o.height); x.drawImage(o, dx - 1, dy - 1); x.drawImage(c, dx, dy); }
  function rowsCv(rows, pal) { var c = cv(rows[0].length, rows.length), q = c.getContext('2d'), i, j; for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) if (pal[rows[j][i]]) { q.fillStyle = pal[rows[j][i]]; q.fillRect(i, j, 1, 1); } return c; }
  /* the head of a rod, its base at (cx, y). Returns the point its light comes from. */
  function head(x, r, cx, y, t) {
    var f = Math.floor(t / 160), c, q;
    if (r.aura === 'glow') {      /* an angler's arm bends over and a lamp swings from it */
      var sw = Math.round(Math.sin(t / 520) * 1.4), on = f % 5 !== 0; c = cv(15, 16); q = c.getContext('2d');
      [[3, 15], [3, 14], [3, 13], [3, 12], [3, 11], [4, 10], [4, 9], [5, 8], [6, 7], [7, 6], [8, 6], [9, 6], [10, 7], [11, 8]].forEach(function (p, i) { q.fillStyle = i % 4 === 2 ? '#8CFFE0' : '#2E6AD8'; q.fillRect(p[0], p[1] - 6, 1, 1); if (i < 5) q.fillRect(p[0] - 1, p[1] - 6, 1, 1); });
      q.fillStyle = '#8CFFE0'; q.fillRect(1, 5, 1, 2); q.fillRect(0, 6, 1, 2); q.fillRect(5, 7, 1, 1);      /* a fin on the arm */
      q.fillStyle = '#C9CFDA'; q.fillRect(11 + sw, 3, 1, 3); q.fillStyle = '#0B2A66'; q.fillRect(9 + sw, 6, 5, 7); q.fillStyle = on ? '#8CFFE0' : '#3FB8A8'; q.fillRect(10 + sw, 7, 3, 5); q.fillStyle = on ? '#FFFFFF' : '#DFFFF6'; q.fillRect(11 + sw, 8, 1, 3); q.fillStyle = '#0B2A66'; q.fillRect(10 + sw, 13, 3, 1); q.fillRect(11 + sw, 14, 1, 1);
      stamp(x, c, cx - 3, y - 9); return [cx + 8 + sw, y];
    }
    if (r.aura === 'gold') { c = rowsCv(TRIDENT, { Y: '#FFD24A', H: '#FFF6C8', R: (f % 6) < 2 ? '#FFFFFF' : '#FF3C6E', D: '#C8861A' }); stamp(x, c, cx - 5, y - 7); return [cx, y - 4]; }
    if (r.aura === 'prism') { var h0 = t / 7; c = rowsCv(CRYSTAL, { W: '#FFFFFF', C: hue(h0), M: hue(h0 + 90), P: hue(h0 + 180) }); q = c.getContext('2d'); q.fillStyle = '#FFFFFF'; q.fillRect(3 + (f % 3), 3 + (f % 3), 1, 2); stamp(x, c, cx - 4, y - 10 + Math.round(Math.sin(t / 450))); return [cx, y - 6]; }
    var tp = tip(r); stamp(x, tp, cx - Math.floor(tp.width / 2), y - tp.height + 1); return [cx, y - tp.height + 4];
  }
  /* what a top rod gives off, drawn over everything (never on a dark shape) */
  function showOff(x, r, lx, ly, t) {
    var i;
    if (r.aura === 'glow') for (i = 0; i < 3; i++) { var b = ((t / 1500 + i * .37) % 1); x.globalAlpha = 1 - b; px(x, lx - 2 + i * 2 + Math.round(Math.sin(b * 9 + i)), ly - 2 - b * 16, 1, 1, '#DFFFF6'); x.globalAlpha = 1; }
    else if (r.aura === 'prism') for (i = 0; i < 3; i++) { var a = t / 600 + i * 2.094, sx2 = lx + Math.round(Math.cos(a) * 8), sy2 = ly + Math.round(Math.sin(a) * 5); px(x, sx2, sy2 - 1, 1, 3, hue(t / 5 + i * 120)); px(x, sx2 - 1, sy2, 3, 1, '#FFFFFF'); }
    else aura(x, r, lx, ly, t);
  }
  /* a rod standing in the rack: the handle in its cup at (cx, by). sil: the same shape, dark. Drawn on a strip of its own so the dark shape is exact. */
  var strip = null;
  function rodV(x, r, cx, by, t, sil) {
    var top = r.aura === 'gold' ? 2 : r.aura === 'glow' || r.aura === 'prism' ? 1 : 0, th0 = 3 + Math.round((r.th || 1) * 1.4), len = 40 + Math.round((r.th || 1) * 4) + (r.aura === 'gold' ? 5 : 0), j, pass, g, light, M = 22;
    if (!strip) strip = cv(44, H); g = strip.getContext('2d'); g.clearRect(0, 0, 44, H);
    function th(j2) { return j2 < 9 ? th0 : j2 < 22 ? th0 - 1 : j2 < len - 9 ? 2 : 1; }
    for (pass = 0; pass < 2; pass++) for (j = 0; j < len; j++) {
      var w = th(j), x0 = M - Math.floor(w / 2), y = by - 1 - j;
      if (!pass) { px(g, x0 - 1, y - 1, w + 2, 3, OUT); continue; }
      px(g, x0, y, w, 1, r.prism ? hue(j * 11 + t / 12) : (j < 8 || j % 7 === 3) ? r.wrap : r.c); if (w > 1 && j >= 8 && j % 7 !== 3 && !r.prism) px(g, x0, y, 1, 1, 'rgba(255,255,255,.28)');
    }
    px(g, M + 1, by - 16, 5, 6, OUT); px(g, M + 2, by - 15, 3, 4, r.wrap); px(g, M + 3, by - 14, 1, 2, r.prism ? hue(t / 8) : r.c);      /* the reel */
    [22, 31, len - 6].forEach(function (q) { px(g, M + 1, by - q, 1, 1, '#FFE27A'); });
    if (r.aura === 'gold') { for (j = 10; j < len - 5; j++) { var a = j * .62 - t / 420, off = Math.round(Math.sin(a) * 3); if (Math.cos(a) > -.25) { px(g, M + off - 1, by - 2 - j, 4, 3, OUT); } } for (j = 10; j < len - 5; j++) { var a2 = j * .62 - t / 420, off2 = Math.round(Math.sin(a2) * 3); if (Math.cos(a2) > -.25) { px(g, M + off2, by - 1 - j, 2, 1, j % 3 ? '#E8344E' : '#FFD24A'); } }      /* the serpent coils up the shaft and never stops */
      var ah = (len - 5) * .62 - t / 420, hx = M + Math.round(Math.sin(ah) * 3); px(g, hx - 2, by - len + 2, 5, 4, OUT); px(g, hx - 1, by - len + 3, 3, 2, '#E8344E'); px(g, hx + 1, by - len + 3, 1, 1, (t % 2600) < 150 ? '#E8344E' : '#FFFFFF'); }
    if (r.aura === 'glow') [[-3, 20], [3, 27], [-3, 33]].forEach(function (q) { px(g, M + q[0] - 1, by - q[1] - 1, 3, 4, OUT); px(g, M + q[0], by - q[1], 1, 2, '#8CFFE0'); });      /* fins */
    if (r.aura === 'prism') [[-3, 14, 3], [3, 22, 4], [-3, 30, 3], [2, 37, 2]].forEach(function (q, i) { px(g, M + q[0] - 1, by - q[1] - q[2] - 1, 3, q[2] + 2, OUT); px(g, M + q[0], by - q[1] - q[2], 1, q[2], i % 2 ? '#FFFFFF' : hue(t / 6 + i * 80)); });      /* crystals grow out of it */
    light = head(g, r, M, by - len + top, t);
    if (sil) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0B1A20'; g.fillRect(0, 0, 44, H); g.globalCompositeOperation = 'source-over'; }
    x.drawImage(strip, cx - M, 0); if (!sil) showOff(x, r, cx + light[0] - M, light[1], t);
  }
  /* the light a top rod throws on the wall and on its neighbours: wider than its slot on purpose */
  function wallLight(x, r, cx, t) {
    var i, f = Math.floor(t / 260);
    if (r.aura === 'glow') { for (i = 0; i < 5; i++) { x.globalAlpha = (.07 + (f % 2) * .02) * (5 - i) / 2.2; px(x, cx - 10 - i * 3, 4, 20 + i * 6 + 8, 30 - i * 3, '#8CFFE0'); } }
    else if (r.aura === 'gold') { for (i = 0; i < 4; i++) { x.globalAlpha = .09 + (f % 3 === i % 3 ? .05 : 0); px(x, cx - 6 - i * 4, 4, 12 + i * 8, H - 12, '#FFD24A'); } }
    else if (r.aura === 'prism') { for (i = 0; i < 6; i++) { x.globalAlpha = .2; var bx = cx - 20 + ((i * 7 + f * 2) % 40); px(x, bx, 4 + (i % 2) * 3, 3, H - 12, hue(i * 60 + t / 10)); } }
    x.globalAlpha = 1;
  }
  /* the rod in the hero's hands: a bent line from the hand (hx, hy) to the tip (tx, ty), the fishing line falling from the tip to the water */
  function rodH(x, r, hx, hy, tx, ty, wy, t) {
    var n = 90, i, pass, qx = hx + (tx - hx) * .45, qy = ty - 6, sway = Math.round(Math.sin(t / 700)), light;
    for (pass = 0; pass < 2; pass++) for (i = 0; i <= n; i++) {
      var p = i / n, u = 1 - p, X = Math.round(u * u * hx + 2 * u * p * qx + p * p * tx), Y = Math.round(u * u * hy + 2 * u * p * qy + p * p * (ty + sway)), w = p < .22 ? 3 : p < .7 ? 2 : 1;
      if (!pass) px(x, X - 1, Y - 1, 3, w + 2, OUT); else px(x, X, Y, 1, w, r.prism ? hue(i * 5 + t / 12) : (p < .16 || i % 13 === 6) ? r.wrap : r.aura === 'gold' && i % 9 < 3 ? '#E8344E' : r.c);
    }
    px(x, hx + 3, hy - 1, 5, 5, OUT); px(x, hx + 4, hy, 3, 3, r.wrap); px(x, hx + 5, hy + 1, 1, 1, r.prism ? hue(t / 8) : r.c);
    light = head(x, r, tx, ty + sway, t); var lx = r.aura === 'glow' ? light[0] : tx, ly = r.aura === 'glow' ? ty + sway + 6 : ty + sway;
    px(x, lx, ly, 1, wy - ly, r.prism ? hue(t / 6) : '#FFF3D6'); px(x, lx - 1, wy - 1, 3, 2, '#E8442E'); px(x, lx - 1, wy - 1, 3, 1, '#FFFFFF'); showOff(x, r, light[0], light[1], t);
  }
  function disc(x, cx, cy, r, c) { var X, Y; x.fillStyle = c; for (Y = -r; Y <= r; Y++) for (X = -r; X <= r; X++) if (X * X + Y * Y <= r * r + r * .6) x.fillRect(cx + X, cy + Y, 1, 1); }
  /* the two charms hang from a beam over the hero's head (they stay when the rod changes, so they live with the hero, not on the rack). lv 0 = not bought yet: dull. */
  var CH = [[212, 21], [229, 21]];
  var CHARM = {
    luck: function (x, cx, cy, lv, t) {      /* FISHERMAN'S EYE: a glass eye in a brass ring; it looks about and blinks */
      var on = lv > 0, f = Math.floor(t / 900) % 6, dx = on ? [0, 1, 0, -1, 0, 0][f] : 0, bl = on && (t % 3100) < 160;
      px(x, cx, 8, 1, cy - 14, '#E8D2A0'); disc(x, cx, cy, 7, OUT); disc(x, cx, cy, 6, on ? '#D9A84A' : '#7C8696'); disc(x, cx, cy, 4, OUT); disc(x, cx, cy, 3, on ? '#F4FBFF' : '#B4BCCB'); px(x, cx - 5, cy - 5, 2, 1, on ? '#FFF6C8' : '#C4CCD8');
      if (bl) { px(x, cx - 3, cy, 7, 1, OUT); return; }
      disc(x, cx + dx, cy, 2, on ? '#1F9F90' : '#56606E'); px(x, cx + dx, cy, 1, 1, OUT); px(x, cx + dx - 1, cy - 1, 1, 1, '#FFFFFF');
    },
    beli: function (x, cx, cy, lv, t) {      /* LUCKY HOOK: a gold hook; once bought a coin hangs on its point */
      var on = lv > 0, c = on ? '#FFD24A' : '#9AA4B4', hi = on ? '#FFF6C8' : '#D4DCE8', lo = on ? '#C8861A' : '#56606E', S2 = [[-1, -7, 2, 12], [-1, 4, 2, 3], [0, 6, 6, 2], [4, 2, 2, 5], [5, 0, 2, 3]];
      px(x, cx, 8, 1, cy - 16, '#E8D2A0'); disc(x, cx, cy - 8, 2, OUT); px(x, cx, cy - 8, 1, 1, c);
      S2.forEach(function (q) { px(x, cx + q[0] - 1, cy + q[1] - 1, q[2] + 2, q[3] + 2, OUT); }); S2.forEach(function (q) { px(x, cx + q[0], cy + q[1], q[2], q[3], c); });
      px(x, cx - 1, cy - 7, 1, 12, hi); px(x, cx + 1, cy + 7, 4, 1, lo); px(x, cx + 5, cy, 2, 1, hi);
      if (on) { var b = Math.floor(t / 300) % 2; disc(x, cx + 6, cy - 3 + b, 2, OUT); disc(x, cx + 6, cy - 3 + b, 1, '#FFC440'); if ((t % 1700) < 200) { px(x, cx - 4, cy - 3, 1, 3, '#FFFFFF'); px(x, cx - 5, cy - 2, 3, 1, '#FFFFFF'); } }
    }
  };
  function drawWall(x) {
    var Q = rng(9), i, X;
    px(x, 0, 0, WALL, H, '#27434E'); for (X = 0; X < WALL; X += 14) { px(x, X, 0, 1, H, '#1A313A'); px(x, X + 1, 0, 1, H, '#2E4E5A'); }
    for (i = 0; i < 70; i++) px(x, Math.floor(Q() * (WALL - 3)), Math.floor(Q() * (H - 10)), 1, 2 + Math.floor(Q() * 5), Q() < .5 ? '#213A44' : '#2E4E5A');
    px(x, 0, 0, WALL, 3, '#152830'); px(x, 0, 3, WALL, 1, '#1A313A');
    px(x, 0, H - 7, WALL, 7, '#8A5A2E'); px(x, 0, H - 7, WALL, 1, '#C08A4C'); px(x, 0, H - 6, WALL, 1, '#A8733E'); px(x, 0, H - 2, WALL, 2, '#3A2413'); for (X = 9; X < WALL; X += 23) px(x, X, H - 5, 1, 3, '#4A2C13');
    px(x, WALL - 2, 0, 2, H - 7, '#152830');
  }
  function drawSea(x, t) {
    var X0 = WALL, wv = Math.floor(t / 500) % 2, i;
    [['#FF9A5A', 0, 10], ['#FFB060', 10, 9], ['#FFC870', 19, 9], ['#FFDE8E', 28, 8], ['#FFEEB4', 36, 8]].forEach(function (b) { px(x, X0, b[1], W - X0, b[2], b[0]); });
    disc(x, 258, 30, 7, '#FFF6D0'); disc(x, 258, 30, 5, '#FFFFFF'); px(x, 214, 9, 12, 2, '#FFD9A0'); px(x, 218, 7, 8, 2, '#FFD9A0'); px(x, 236, 16, 9, 2, '#FFE6B8');
    px(x, X0, 44, W - X0, 2, '#B4623A'); px(x, 240, 41, 14, 3, '#C87848'); px(x, 244, 39, 6, 2, '#C87848');      /* the far shore */
    px(x, X0, 46, W - X0, H - 46, '#2FB5C8'); px(x, X0, 46, W - X0, 1, '#C8F6FF'); px(x, X0, 54, W - X0, H - 54, '#1E96B4');
    for (i = 0; i < 7; i++) px(x, X0 + 4 + ((i * 23 + wv * 3) % (W - X0 - 8)), 48 + (i * 5) % 18, 4, 1, i % 2 ? '#7FE0EE' : '#C8F6FF');
    px(x, 251, 46, 14, 1, '#FFF6D0'); px(x, 254, 48, 8, 1, '#FFE9A0');
    /* the pier: the deck runs out from the shed, two posts */
    px(x, X0, 55, 44, 4, '#8A5A2E'); px(x, X0, 55, 44, 1, '#C08A4C'); px(x, X0, 58, 44, 1, '#3A2413'); px(x, X0 + 43, 55, 1, 4, '#3A2413');
    [X0 + 8, X0 + 34].forEach(function (p) { px(x, p, 59, 5, H - 59, '#5A3618'); px(x, p, 59, 1, H - 59, '#7C4F29'); px(x, p + 4, 59, 1, H - 59, '#2A1808'); });
  }
  /* the ship's cat of the pier (the same eleven rows as on the main screen) sits beside the hero and blinks */
  var CAT = ['........K..K', '.......KOKOK', '.......KOOOK', '.......KGOGK', 'K......KOWOK', 'KK....KOOOK.', '.K..KKOOOOK.', '.KKKOOOOOOK.', '..KOOOOWWOK.', '..KOOOOWWOK.', '..KKKKKKKKK.'], catC = null;
  function drawCat(x, t, cheer) { var i, j, pal = { K: '#0A1226', O: '#E8862A', W: '#FFF3E0', G: '#7CF29A' }; if (!catC) { catC = cv(12, 11); var q = catC.getContext('2d'); for (j = 0; j < 11; j++) for (i = 0; i < 12; i++) if (pal[CAT[j][i]]) { q.fillStyle = pal[CAT[j][i]]; q.fillRect(i, j, 1, 1); } }
    var cx = WALL + 4, cy = 44 - (cheer ? Math.abs(Math.round(Math.sin(t / 120) * 3)) : 0); x.drawImage(catC, cx, cy); if ((t % 3400) < 130 && !cheer) { px(x, cx + 8, cy + 3, 1, 1, '#E8862A'); px(x, cx + 10, cy + 3, 1, 1, '#E8862A'); } }
  function drawHero(x, t, cheer, ox) {      /* ox: art pixels cut off on the left, for a canvas that shows only the pier (the Auto pop-up) */
    var ax = WALL + 30, ay = 55, P = window.PEOPLE, hop = cheer ? -Math.abs(Math.round(Math.sin(t / 110) * 2)) : 0;
    if (P && P.loaded && P.draw) {
      try { if (!heroH) heroH = P.avatar(window.PLAYER && window.PLAYER.look, Object.assign({}, window.PLAYER && window.PLAYER.gear, { hat: null })); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); P.draw(x, heroH, (ax - (ox || 0)) * 4, (ay + hop) * 4, { size: 'small', anim: cheer ? 'cheer' : 'sit', tick: Math.floor(t / 200), k: 4 }); x.restore(); return [ax + 7, ay - 7 + hop]; } catch (e) { x.restore(); }
    }
    /* stand-in when the shared hero is not loaded (a harness): a small seated figure */
    px(x, ax - 4, ay - 17 + hop, 9, 9, OUT); px(x, ax - 3, ay - 16 + hop, 7, 7, '#F2B88A'); px(x, ax - 3, ay - 16 + hop, 7, 2, '#E2283A'); px(x, ax + 1, ay - 12 + hop, 1, 1, OUT);
    px(x, ax - 4, ay - 8 + hop, 9, 8, OUT); px(x, ax - 3, ay - 8 + hop, 7, 6, '#F4F8FF'); px(x, ax - 3, ay - 2 + hop, 10, 2, '#2A46B0'); px(x, ax + 6, ay - 2 + hop, 2, 6, '#2A46B0'); return [ax + 5, ay - 6 + hop];
  }
  function slotX(i) { return RX + i * SLOT + SLOT / 2; }
  function draw() {
    if (!sx || !root) return; var x = sx, t = T(), rs = rods(), us = ups(), i, cheer = t - cheerAt < 1300, hold = sel && sel.charAt(0) === 'r' && rodState(+sel.slice(1)) !== 'lock' ? +sel.slice(1) : eq();
    x.setTransform(4, 0, 0, 4, 0, 0); x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H); drawWall(x); drawSea(x, t);
      rs.forEach(function (r, i2) { var cx = slotX(i2), st = rodState(i2), on = sel === 'r' + i2;      /* the back board of a slot says its state before any word does */
        if (st === 'hand') { px(x, cx - 12, 5, 24, H - 13, '#FFD24A'); px(x, cx - 11, 6, 22, H - 14, '#17303A'); px(x, cx - 11, 6, 22, 1, '#C8861A'); }
        else if (on) px(x, cx - 12, 5, 24, H - 13, '#33606E'); else if (st === 'lock') px(x, cx - 12, 5, 24, H - 13, '#20363F'); });
      rs.forEach(function (r, i2) { if (r.aura && rodState(i2) !== 'lock') wallLight(x, r, slotX(i2), t + i2 * 300); });
      /* the rack: a rail with a clip for every rod, a shelf of cups under it */
      px(x, 0, 27, WALL - 2, 3, OUT); px(x, 0, 27, WALL - 2, 2, '#A8733E'); px(x, 0, 27, WALL - 2, 1, '#C99A5A');
      rs.forEach(function (r, i2) { var cx = slotX(i2), st = rodState(i2); px(x, cx - 4, H - 11, 9, 4, OUT); px(x, cx - 3, H - 10, 7, 3, '#5A3618'); px(x, cx - 3, H - 10, 7, 1, '#8A5A2E');
        rodV(x, r, cx, H - 8, t + i2 * 400, st === 'lock'); px(x, cx - 3, 26, 2, 5, st === 'lock' ? '#3A4A52' : '#FFD24A'); px(x, cx + 2, 26, 2, 5, st === 'lock' ? '#3A4A52' : '#FFD24A'); px(x, cx - 3, 30, 7, 1, st === 'lock' ? '#3A4A52' : '#C8861A');
        if (sel === 'r' + i2) [[cx - 13, 4, 4, 1], [cx - 13, 4, 1, 4], [cx + 10, 4, 4, 1], [cx + 13, 4, 1, 4], [cx - 13, H - 9, 4, 1], [cx - 13, H - 12, 1, 4], [cx + 10, H - 9, 4, 1], [cx + 13, H - 12, 1, 4]].forEach(function (q) { px(x, q[0], q[1], q[2], q[3], '#FFE9B8'); }); });
    /* the beam the charms hang from, over the hero */
    px(x, WALL - 2, 5, 40, 4, OUT); px(x, WALL - 2, 6, 39, 2, '#8A5A2E'); px(x, WALL - 2, 6, 39, 1, '#C08A4C');
    us.forEach(function (u, i2) { var c = CH[i2] || CH[0], on = sel === 'u' + i2; (CHARM[u.kind] || CHARM.luck)(x, c[0], c[1], u.lv(), t + i2 * 500);
      if (on) [[c[0] - 9, 11, 4, 1], [c[0] - 9, 11, 1, 4], [c[0] + 6, 11, 4, 1], [c[0] + 9, 11, 1, 4], [c[0] - 9, 31, 4, 1], [c[0] - 9, 28, 1, 4], [c[0] + 6, 31, 4, 1], [c[0] + 9, 28, 1, 4]].forEach(function (q) { px(x, q[0], q[1], q[2], q[3], '#FFFFFF'); }); });
    drawCat(x, t, cheer); var hand = drawHero(x, t, cheer); x.setTransform(4, 0, 0, 4, 0, 0); if (rs[hold]) rodH(x, rs[hold], hand[0], hand[1], W - 14, 20, 47, t);
    /* the show after a purchase: the slot flashes, sparks fly */
    for (i = fxs.length - 1; i >= 0; i--) { var f = fxs[i], a = (t - f.t) / 700, k; if (a >= 1 || a < 0) { fxs.splice(i, 1); continue; }
      if (a < .25) { x.globalAlpha = a < .1 ? .8 : .4; px(x, f.x - f.w, f.y0, f.w * 2, f.h, '#FFFFFF'); x.globalAlpha = 1; }
      for (k = 0; k < 12; k++) { var an = k / 12 * 6.283, d = 4 + a * 22; px(x, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * .8 + a * a * 8, k % 3 ? 1 : 2, k % 3 ? 1 : 2, k % 2 ? f.c : '#FFFFFF'); } }
  }
  function loop() { raf = requestAnimationFrame(loop); if (frozen === null) draw(); }

  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #2A1A0C,-3px 0 #2A1A0C,0 3px #2A1A0C,0 -3px #2A1A0C,3px 3px #2A1A0C,-3px 3px #2A1A0C,3px -3px #2A1A0C,-3px -3px #2A1A0C,0 6px #2A1A0C,3px 6px #2A1A0C,-3px 6px #2A1A0C';
    var OL2 = '2px 0 #0A1024,-2px 0 #0A1024,0 2px #0A1024,0 -2px #0A1024,2px 2px #0A1024,-2px 2px #0A1024,2px -2px #0A1024,-2px -2px #0A1024,0 4px #0A1024';
    var s = document.createElement('style'); s.id = 'rr-style'; s.textContent = [
      ".rr-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#2A1A0C;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.78);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".rr-root *{box-sizing:border-box}.rr-cv{image-rendering:pixelated;display:block;flex:none}.rr-a{position:absolute}.rr-px{image-rendering:pixelated}",
      ".rr-c{display:flex;align-items:center;justify-content:center}.rr-tap{cursor:pointer}.rr-ol{text-shadow:" + OL + "}.rr-ol2{text-shadow:" + OL2 + "}",
      ".rr-board{position:absolute;left:40px;top:8px;width:1200px;height:632px;image-rendering:pixelated}.rr-first{animation:rr-in .2s steps(5) 1 both}",
      ".rr-btn{position:absolute;border:12px solid transparent;border-image-slice:4 fill;border-image-width:12px;image-rendering:pixelated}.rr-btn.rr-tap:active{transform:translateY(4px)}",
      ".rr-tab{position:absolute;top:22px;height:52px;image-rendering:pixelated;background-size:100% 100%;font-size:30px;white-space:nowrap;padding-bottom:8px;gap:8px}.rr-tab.rr-on{top:18px}",
      ".rr-win{position:absolute;left:48px;top:80px;width:1104px;height:280px;background:#1A0E06;padding:4px}.rr-scene{width:1096px;height:272px;image-rendering:pixelated;display:block}",
      ".rr-plk{position:absolute;top:364px;height:84px;image-rendering:pixelated;background-size:100% 100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;white-space:nowrap;padding-bottom:4px}.rr-plk.rr-sel{top:360px;outline:4px solid #FFE9B8;outline-offset:-4px}",
      ".rr-plk.rr-nextp{outline:4px solid #FFD24A;outline-offset:-4px;animation:rr-pulse .8s steps(2) infinite}",
      ".rr-nm{font-size:26px;color:#FFE9B8;letter-spacing:0}.rr-st{font-size:24px;display:flex;align-items:center;gap:6px;height:24px}",
      ".rr-next{position:absolute;z-index:3;width:104px;height:44px;image-rendering:pixelated;background-size:100% 100%;font-size:28px;color:#2A1A0C;white-space:nowrap;padding-bottom:6px;animation:rr-bob .68s steps(2) infinite;pointer-events:none}",
      ".rr-q{position:absolute;z-index:2;font-size:44px;color:#8FB4BC;pointer-events:none;width:112px;text-align:center}",
      ".rr-hit{position:absolute;top:0;height:272px;cursor:pointer}",
      ".rr-paper{position:absolute;image-rendering:pixelated;background-size:100% 100%}",
      ".rr-name{position:absolute;left:28px;top:8px;font-size:40px;white-space:nowrap;display:flex;align-items:center;gap:16px}.rr-chip{font-size:24px;background:#1F7F78;color:#FFFFFF;padding:2px 10px 4px}.rr-chip.rr-g{background:#C8861A}.rr-chip.rr-d{background:#5E4C36}",
      ".rr-ln{position:absolute;left:28px;height:30px;font-size:28px;color:#4A2C13;display:flex;align-items:center;gap:10px;white-space:nowrap;letter-spacing:0}.rr-ln b{font-weight:400;color:#1F6F3A;font-size:32px}.rr-ln i{font-style:normal;color:#8A6A44}",
      ".rr-stamp{position:absolute;right:28px;top:40px;width:340px;height:72px;font-size:36px;color:#8A5A12;border:4px solid #8A5A12;transform:rotate(-3deg)}",
      ".rr-note{position:absolute;right:28px;width:340px;text-align:center;font-size:22px;color:#6B4322;white-space:nowrap}",
      ".rr-wig{animation:rr-wig .36s steps(8) 1}.rr-pop{animation:rr-pop .26s steps(6) 1}.rr-pulse{animation:rr-pulse .8s steps(4) infinite}.rr-shake{animation:rr-shake .3s steps(6) 1}",
      ".rr-float{position:absolute;z-index:9;font-size:48px;color:#FFE27A;pointer-events:none;white-space:nowrap;animation:rr-float 1.1s steps(18) 1 both}",
      ".rr-frozen *{animation-play-state:paused!important}",
      "@keyframes rr-in{0%{transform:translateY(-24px)}60%{transform:translateY(4px)}100%{transform:translateY(0)}}",
      "@keyframes rr-bob{50%{transform:translateY(-4px)}}@keyframes rr-pulse{50%{filter:brightness(1.3)}}",
      "@keyframes rr-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}",
      "@keyframes rr-pop{0%{transform:scale(1.5)}60%{transform:scale(.92)}100%{transform:scale(1)}}",
      "@keyframes rr-shake{0%,100%{transform:translate(0,0)}25%{transform:translate(-4px,4px)}50%{transform:translate(4px,-4px)}75%{transform:translate(-4px,0)}}",
      "@keyframes rr-float{0%{transform:translateY(0) scale(.6);opacity:1}20%{transform:translateY(-24px) scale(1.15);opacity:1}80%{opacity:1}100%{transform:translateY(-72px) scale(1);opacity:0}}"
    ].join('\n'); document.head.appendChild(s);
  }

  function coinTxt(n, k) { var s = document.createElement('span'); s.style.cssText = 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap'; s.appendChild(icon('coin', k || 3)); s.insertAdjacentHTML('beforeend', '<span>' + fmt(n) + '</span>'); return s; }
  function signature() { var nx = pickNext(); return [page, sel, eq(), nx.key, fmt(nx.need), fmt(wallet())].concat(rods().map(function (r, i) { return rodState(i); }), ups().map(function (u, i) { return upState(i) + u.lv(); }), sel ? [stateOf(sel)] : []).join('|'); }
  var EXTRA = { bubble: 'THE GOLDEN BUBBLE COMES TWICE AS OFTEN', cool: 'THE LINE COMES BACK 30% FASTER', floor: 'THE HOOK NEVER STOPS IN THE SHALLOWS', special: 'SPECIAL FISH TWICE AS OFTEN', pay: 'EVERY FISH PAYS x1.5 DOUBLOONS' };
  function extra(r) { var k; for (k in EXTRA) if (r[k]) return k === 'cool' ? 'THE LINE COMES BACK ' + Math.round((1 - r.cool) * 100) + '% FASTER' : k === 'pay' ? 'EVERY FISH PAYS x' + r.pay + ' DOUBLOONS' : EXTRA[k]; return r.price === 0 && !r.rbx ? 'THE ROD YOU START WITH' : ''; }
  function ln(ct, y, ic, html) { var d = el('rr-ln', 'top:' + y + 'px'); d.appendChild(icon(ic, 3)); d.insertAdjacentHTML('beforeend', '<span>' + html + '</span>'); ct.appendChild(d); }

  function render() {
    if (!root) return; var old = board, rs = rods(), us = ups(), nx = pickNext(), r = null, n, i;
    if (!sel || !stateOf0(sel)) sel = first && nx.key ? nx.key : 'r' + eq();
    sig = signature();
    board = el('rr-board' + (first ? ' rr-first' : ''), 'background:' + wood(300, 158) + ' 0 0/100% 100%'); first = false; if (old) root.removeChild(old); root.insertBefore(board, root.firstChild); r = board;
    board.onclick = function (e) { e.stopPropagation(); };
    // ---- the head: two paper tabs, the name plank, the purse, the X
    r.appendChild(el('rr-a rr-ol2', 'left:56px;top:34px;font-size:26px;color:#FFE9B8;white-space:nowrap', 'TAP A ROD TO TRY IT'));
    r.appendChild(el('rr-a rr-px', 'left:400px;top:-8px;width:400px;height:72px;background:' + wood(100, 18) + ' 0 0/100% 100%', '<div class="rr-c rr-ol" style="height:100%;font-size:52px;color:#FFD24A">ROD RACK</div>'));
    var xb = btn(F_X, 'right:28px;top:16px;width:56px;height:56px', 'X', 36); xb.className += ' rr-x'; xb.onclick = function () { snd('ui_tap'); shut(); }; r.appendChild(xb);
    var pu = el('rr-btn rr-purse', 'left:848px;top:18px;width:236px;height:52px;border-image-source:' + frame(F_NAVY)), pi = el('rr-c', 'position:absolute;inset:-12px;gap:10px;font-size:34px;color:#FFE9A0;white-space:nowrap'); pi.appendChild(icon('coin', 3)); pi.insertAdjacentHTML('beforeend', '<span class="rr-pn">' + fmt(wallet()) + '</span>'); pu.appendChild(pi); r.appendChild(pu);
    // ---- the window: the shed wall with the rack, the hero on the pier
    var win = el('rr-win'); if (!scene) { scene = cv(W * 4, H * 4); scene.className = 'rr-scene'; sx = scene.getContext('2d'); } win.appendChild(scene); r.appendChild(win);
    var items = rs.map(function (q, i2) { return 'r' + i2; }).concat(us.map(function (q, i2) { return 'u' + i2; })); n = items.length;
    items.forEach(function (key, j) {
      var isRod = key.charAt(0) === 'r', ix = +key.slice(1), st = stateOf(key), cxp = isRod ? slotX(ix) * 4 : (CH[ix] || CH[0])[0] * 4, wd = isRod ? SLOT * 4 : 68, on = sel === key, nm, s2, tone, p, pl = isRod ? 52 + cxp - wd / 2 + 2 : 52 + WALL * 4 + 2 + ix * 148, pw = isRod ? wd - 4 : 144;
      var hit = el('rr-hit', 'left:' + (4 + cxp - wd / 2) + 'px;width:' + wd + 'px' + (isRod ? '' : ';height:132px')); hit.setAttribute('data-key', key); hit.onclick = function () { choose(key); }; win.appendChild(hit);
      if (st === 'lock') win.appendChild(el('rr-q rr-ol2', 'left:' + (4 + cxp - 56) + 'px;top:112px', '?'));
      if (nx.key === key) win.appendChild(el('rr-next rr-c', 'left:' + (4 + cxp - 52) + 'px;top:' + (isRod ? -22 : 0) + 'px;background-image:' + paper(26, 11, 'gold', 4), 'NEXT'));
      tone = st === 'hand' ? 'gold' : on ? 'sel' : st === 'lock' ? 'dim' : 'wood';
      p = el('rr-plk rr-tap' + (on ? ' rr-sel' : '') + (nx.key === key && !on ? ' rr-nextp' : ''), 'left:' + pl + 'px;width:' + pw + 'px;background-image:' + plank(Math.round(pw / 4), 21, tone)); p.setAttribute('data-key', key); p.setAttribute('data-state', st);
      nm = el('rr-nm' + (st === 'hand' ? '' : ' rr-ol2'), st === 'hand' ? 'color:#2A1A0C' : st === 'lock' ? 'color:#8FB4BC' : '', st === 'lock' ? '???' : isRod ? short(rs[ix]) : (us[ix].short || us[ix].n) + ' LV ' + us[ix].lv()); p.appendChild(nm);
      s2 = el('rr-st' + (st === 'hand' ? '' : ' rr-ol2'));
      if (st === 'hand') { s2.style.color = '#2A1A0C'; s2.textContent = 'IN HAND'; }
      else if (st === 'owned') { s2.style.color = '#B8FFF2'; s2.appendChild(icon('tick', 2)); s2.insertAdjacentHTML('beforeend', '<span>OWNED</span>'); }
      else if (st === 'buy') { s2.style.color = '#7CF29A'; s2.appendChild(coinTxt(priceOf(key), 2)); }
      else if (st === 'dear') { s2.style.cssText = 'color:#FF9A8A;font-size:22px;letter-spacing:0'; s2.textContent = 'NEED ' + fmt(priceOf(key) - wallet()); }
      else if (st === 'lock') { s2.style.color = '#8FB4BC'; s2.appendChild(icon('lock', 2)); s2.insertAdjacentHTML('beforeend', '<span>LOCKED</span>'); }
      else if (st === 'rbx') { s2.style.color = '#7CF29A'; s2.textContent = 'R$ ' + rs[+key.slice(1)].rbx; }
      else if (st === 'max') { s2.style.color = '#FFE27A'; s2.textContent = 'MAX'; }
      p.appendChild(s2);
      p.onclick = function () { choose(key); }; r.appendChild(p);
    });
    if (sel.charAt(0) === 'r' && stateOf(sel) !== 'lock' && STORY[rs[+sel.slice(1)].aura]) win.appendChild(el('rr-a rr-c rr-ol2', 'left:4px;bottom:4px;width:' + (WALL * 4 - 8) + 'px;height:28px;font-size:24px;letter-spacing:0;color:#FFE9B8;white-space:nowrap;pointer-events:none;background:rgba(26,14,6,.82)', '"' + STORY[rs[+sel.slice(1)].aura] + '"'));
    // ---- a chip in the hero's corner: is this the rod in the hand, or a rod being tried
    var hold = sel.charAt(0) === 'r' && stateOf(sel) !== 'lock' ? +sel.slice(1) : eq(), trying = hold !== eq();
    win.appendChild(el('rr-a rr-c', 'right:6px;bottom:4px;height:28px;padding:0 8px 3px;font-size:22px;white-space:nowrap;border:4px solid #05070F;pointer-events:none;' + (trying ? 'background:#1F7F78;color:#FFFFFF' : 'background:#FFD24A;color:#2A1A0C'), trying ? 'HOW IT WILL LOOK' : 'IN YOUR HANDS NOW'));
    // ---- the counter: the chosen thing in plain words, and ONE button
    var st = stateOf(sel), isNext = nx.key === sel, ct = el('rr-paper rr-counter', 'left:52px;top:456px;width:1104px;height:164px;background-image:' + paper(274, 39, st === 'hand' ? 'gold' : 'card', 9)), nmEl, bt = null, price = 0; r.appendChild(ct);
    function chip(c, t) { return '<span class="rr-chip ' + c + '">' + t + '</span>'; }
    if (sel.charAt(0) === 'r') {
      var ri = +sel.slice(1), rd = rs[ri], cur = rs[eq()], l0 = base() + cur.luck, l1 = base() + rd.luck, ex = extra(rd), y = 50; price = rd.price;
      if (st === 'lock') {
        nmEl = el('rr-name', '', '<span>???</span>' + chip('rr-d', 'LOCKED')); ct.appendChild(nmEl);
        ln(ct, 50, 'lock', 'A BETTER ROD HANGS HERE.'); ln(ct, 81, 'plus', 'BUY THE <b style="color:#4A2C13;font-size:28px">' + rs[ri - 1 > best() + 1 ? best() + 1 : ri - 1].n + '</b> TO SEE ' + (ri - 1 > best() + 1 ? 'MORE.' : 'IT.'));
      } else {
        nmEl = el('rr-name', '', '<span>' + rd.n + '</span>' + (st === 'hand' ? chip('rr-g', 'IN YOUR HANDS') : st === 'owned' ? chip('', 'YOU OWN IT') : isNext ? chip('rr-g', nx.need ? 'NEXT GOAL' : 'NEXT: CHEAPEST YOU CAN BUY') : st === 'dear' ? chip('rr-d', 'TOO DEAR') : '')); ct.appendChild(nmEl);
        ln(ct, y, 'luck', st === 'hand' || l0 === l1 ? 'LUCK ' + l1 + ': <i>BETTER FISH MORE OFTEN</i>' : 'LUCK ' + l0 + ' &gt; <b' + (l1 > l0 ? '' : ' style="color:#A8301C"') + '>' + l1 + '</b>: ' + (l1 > l0 ? 'BETTER FISH MORE OFTEN' : '<i>LESS THAN NOW</i>')); y += 31;
        ln(ct, y, 'down', st === 'hand' || cur.line === rd.line ? 'THE HOOK CAN REACH ' + zname(rd.line) : 'THE HOOK CAN REACH ' + zname(cur.line) + ' &gt; <b>' + zname(rd.line) + '</b>'); y += 31;
        if (ex) ln(ct, y, 'plus', ex);
      }
      if (st === 'buy') { bt = btn(F_GOLD, 'right:28px;top:30px;width:340px;height:92px', '', 44); bt.inn.style.color = '#3A1A02'; bt.inn.innerHTML = '<span>BUY</span>'; bt.inn.appendChild(coinTxt(price, 4)); bt.className += ' rr-pulse'; }
      else if (st === 'dear') { bt = btn(F_OFF, 'right:28px;top:44px;width:340px;height:78px', '', 32); bt.inn.style.color = '#FFB8A8'; bt.inn.innerHTML = '<span>NEED ' + fmt(price - wallet()) + ' MORE</span>'; var pr = el('rr-note rr-c', 'top:12px;gap:8px;font-size:26px', '<span>COSTS</span>'); pr.appendChild(coinTxt(price, 2)); ct.appendChild(pr); }
      else if (st === 'owned') { bt = btn(F_GO, 'right:28px;top:36px;width:340px;height:92px', 'USE THIS ROD', 40); bt.inn.className += ' rr-ol2'; bt.className += ' rr-pulse'; }
      else if (st === 'rbx') { bt = btn(F_RBX, 'right:28px;top:14px;width:340px;height:84px', 'GET IT · R$ ' + rd.rbx, 40); bt.inn.className += ' rr-ol2'; ct.appendChild(el('rr-note', 'top:108px', 'MOCK-UP: NO ROBUX IS SPENT HERE')); }
      else if (st === 'hand') ct.appendChild(el('rr-stamp rr-c', '', 'IN YOUR HANDS'));
    } else {
      var ui = +sel.slice(1), u = us[ui], lv = u.lv(), mx = lv >= u.max, bl = base() + rs[eq()].luck; price = u.price();
      nmEl = el('rr-name', '', '<span>' + u.n + '</span>' + chip(mx ? 'rr-g' : 'rr-d', mx ? 'MAX LEVEL' : 'LEVEL ' + lv + ' OF ' + u.max) + (isNext ? chip('rr-g', nx.need ? 'NEXT GOAL' : 'NEXT: CHEAPEST YOU CAN BUY') : '')); ct.appendChild(nmEl);
      if (u.kind === 'luck') ln(ct, 50, 'luck', mx ? 'LUCK ' + bl + ': <i>BETTER FISH MORE OFTEN</i>' : 'LUCK ' + bl + ' &gt; <b>' + (bl + u.step) + '</b>: BETTER FISH MORE OFTEN');
      else ln(ct, 50, 'coin', mx ? 'EVERY FISH PAYS +' + Math.round(lv * u.step * 100) + '% DOUBLOONS' : 'EVERY FISH PAYS +' + Math.round(lv * u.step * 100) + '% &gt; <b>+' + Math.round((lv + 1) * u.step * 100) + '%</b> DOUBLOONS');
      ln(ct, 81, 'plus', 'WORKS WITH EVERY ROD: <i>IT STAYS WHEN YOU CHANGE ROD</i>');
      if (st === 'buy') { bt = btn(F_GOLD, 'right:28px;top:30px;width:340px;height:92px', '', 44); bt.inn.style.color = '#3A1A02'; bt.inn.innerHTML = '<span>BUY</span>'; bt.inn.appendChild(coinTxt(price, 4)); bt.className += ' rr-pulse'; }
      else if (st === 'dear') { bt = btn(F_OFF, 'right:28px;top:44px;width:340px;height:78px', '', 32); bt.inn.style.color = '#FFB8A8'; bt.inn.innerHTML = '<span>NEED ' + fmt(price - wallet()) + ' MORE</span>'; var pr2 = el('rr-note rr-c', 'top:12px;gap:8px;font-size:26px', '<span>COSTS</span>'); pr2.appendChild(coinTxt(price, 2)); ct.appendChild(pr2); }
      else ct.appendChild(el('rr-stamp rr-c', '', 'MAX LEVEL'));
    }
    if (bt) { bt.className += ' rr-main'; bt.onclick = function () { press(bt); }; ct.appendChild(bt); }
    if (frozen !== null) draw();
  }
  function stateOf0(key) { var i = +key.slice(1); return key.charAt(0) === 'r' ? !!rods()[i] : !!ups()[i]; }
  function choose(key) { if (sel === key) { wig(q$('.rr-plk[data-key="' + key + '"]')); snd('ui_tap', .4, 1.3); return; } snd(stateOf(key) === 'lock' ? 'ding' : 'ui_tap', stateOf(key) === 'lock' ? .5 : 1, stateOf(key) === 'lock' ? .7 : 1); sel = key; render(); }
  function shut() { var a = api; RODRACK.close(); try { if (a && a.onClose) a.onClose(); } catch (e) { if (window.console) console.error(e); } }
  function celebrate(key, word, col) {
    var isRod = key.charAt(0) === 'r', j = +key.slice(1), c = isRod ? [slotX(j), 30] : (CH[j] || CH[0]), w = q$('.rr-win'), p = q$('.rr-plk[data-key="' + key + '"]');
    fxs.push({ t: T(), x: c[0], y: c[1], w: isRod ? 12 : 9, y0: isRod ? 5 : 11, h: isRod ? H - 13 : 21, c: col || '#FFD24A' }); cheerAt = T();
    if (w) { w.classList.remove('rr-shake'); void w.offsetWidth; w.classList.add('rr-shake'); } if (p) p.classList.add('rr-pop');
    if (board && word) { var f = el('rr-float rr-ol', 'left:' + (52 + c[0] * 4 - 150) + 'px;top:' + (isRod ? 150 : 190) + 'px;width:300px;text-align:center', word); board.appendChild(f); later(1150, function () { if (f.parentNode) f.parentNode.removeChild(f); }); }
  }
  /* THE ONE BUTTON. The state changes at once (closing in the middle loses nothing); the show is garnish. */
  function press(btnEl) {
    if (!api || !sel) return false; var st = stateOf(sel), ok = false, isRod = sel.charAt(0) === 'r', i = +sel.slice(1), key = sel;
    if (isRod) {
      var rd = rods()[i], l0 = base() + rods()[eq()].luck;
      if (st === 'owned') { try { if (api.onUse) api.onUse(i); } catch (e) { if (window.console) console.error(e); } snd('ui_tap', .5); render(); cheerAt = T(); var p0 = q$('.rr-plk[data-key="' + key + '"]'); if (p0) p0.classList.add('rr-pop'); return true; }
      if (st !== 'buy' && st !== 'rbx') { snd('ding', .5, .7); wig(btnEl); wig(q$('.rr-purse')); return false; }
      try { ok = !!api.onBuyRod(i); } catch (e2) { if (window.console) console.error(e2); }
      if (!ok) { snd('ding', .5, .7); wig(btnEl); return false; }
      snd('unlock', .7); render(); celebrate(key, rd.luck + base() > l0 ? 'LUCK +' + (rd.luck + base() - l0) + '!' : rd.n + '!', rd.prism ? '#FF7AD9' : rd.c); return true;
    }
    if (st !== 'buy') { snd('ding', .5, .7); wig(btnEl); wig(q$('.rr-purse')); return false; }
    var u = ups()[i]; try { ok = !!api.onBuyUp(u.id); } catch (e3) { if (window.console) console.error(e3); }
    if (!ok) { snd('ding', .5, .7); wig(btnEl); return false; }
    snd('unlock', .6); render(); celebrate(key, u.kind === 'luck' ? 'LUCK +' + u.step + '!' : '+' + Math.round(u.step * 100) + '% DOUBLOONS!', '#FFD24A'); return true;
  }
  function tick() { if (!root) return; var s = signature(); if (s !== sig) render(); }

  var RODRACK = window.RODRACK = {
    open: function (h, a) {
      RODRACK.close(); style(); host = h; api = a || {}; first = true; sel = null; page = 0; fxs = []; cheerAt = -1e9; t0 = performance.now(); frozen = null;
      root = el('rr-root'); root.onclick = function () { snd('ui_tap'); shut(); }; host.appendChild(root); render(); draw(); raf = requestAnimationFrame(loop); poll = setInterval(tick, 400);
    },
    close: function () { if (!root) return; cancelAnimationFrame(raf); clearInterval(poll); timers.forEach(clearTimeout); timers = []; if (root.parentNode) root.parentNode.removeChild(root); root = null; board = null; api = null; host = null; },
    isOpen: function () { return !!root; },
    refresh: function () { if (root) render(); },
    art: { rodV: rodV, rodH: rodH, charm: CHARM, wood: wood, paper: paper, plank: plank, frame: frame, drawWall: drawWall, drawSea: drawSea, drawHero: drawHero, icon: icon },
    test: {
      state: function () { var nx = pickNext(); return { open: !!root, page: page, sel: sel, selState: sel ? stateOf(sel) : null, next: nx.key, need: nx.need, rods: rods().map(function (r, i) { return rodState(i); }), ups: ups().map(function (u, i) { return upState(i); }), hold: sel && sel.charAt(0) === 'r' && rodState(+sel.slice(1)) !== 'lock' ? +sel.slice(1) : eq() }; },
      pick: function (key) { choose(key); }, press: function () { return press(q$('.rr-main')); }, next: function () { return pickNext(); },
      seek: function (ms) { frozen = ms === null || ms === undefined ? null : +ms; if (root) root.classList.toggle('rr-frozen', frozen !== null); if (frozen !== null) draw(); },
      minFont: function () { var m = 999; if (!root) return m; Array.prototype.forEach.call(root.querySelectorAll('*'), function (e) { var own2 = Array.prototype.some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }); if (own2) m = Math.min(m, parseFloat(getComputedStyle(e).fontSize)); }); return m; },
      words: function () { return root ? root.innerText.split(/\s+/).filter(Boolean).length : 0; }
    }
  };
})();
