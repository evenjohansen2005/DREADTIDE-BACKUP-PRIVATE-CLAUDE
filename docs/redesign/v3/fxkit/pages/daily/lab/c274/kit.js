/* K274: the shared kit of the three DAILY concepts of brief 274 (haul / chart / shareout). LAB ONLY. No sounds, no web requests.
   One art canvas of 640 x 292 art px shown at 2x (the game's 2-screen-px grid) in the shell's body (1280 x 584); words and buttons are DOM on top.
   The reward list is the real one of daily round 4 (KNOB.prize in pages/daily/daily.js): data copied here, mock player.
   Address switches: ?day=1..7  ?total=n (claims ever; 14 = the DEEP-SEA day, 29 = the KRAKEN'S day)  ?claimed=1  ?still=1 (ambient clock stands still)
   Robots: T274.state(), T274.seek(ms) (freeze the claim film at ms), T274.claim(), T274.end() */
(function () {
  'use strict';
  var K = window.K274 = {}, q = K.q = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (m, k, v) { q[k] = +v; });
  var INK = '#1A0F14';
  K.INK = INK;
  K.DAYS = [{ coins: 5e4, dice: 1, chest: 'regular' }, { coins: 1e5, dice: 2, luck: 1.25 }, { coins: 2.5e5, dice: 3, chest: 'gold' }, { coins: 4e5, dice: 4, luck: 1.5 },
    { coins: 7.5e5, dice: 5, chest: 'diamond' }, { coins: 1.25e6, dice: 6, luck: 2 }, { coins: 2.5e6, dice: 7, chest: 'ruby' }];
  /* c = the name colour, g = the two stops of its candy card, tier = how big the show is, floor = the certain rarity inside (MODEL4, as on the live daily page) */
  K.CH = {
    regular: { n: 'REGULAR CHEST', s: 'REGULAR', c: '#F0D8A8', g: ['#C98A4A', '#7A4426'], tier: 0 },
    gold: { n: 'GOLD CHEST', s: 'GOLD', c: '#FFD23C', g: ['#FFD23C', '#F0781E'], tier: 1 },
    diamond: { n: 'DIAMOND CHEST', s: 'DIAMOND', c: '#A8E4FF', g: ['#7FE0FF', '#3A6EE0'], tier: 2, floor: ['UNCOMMON', '#5CE06A'] },
    ruby: { n: 'RUBY CHEST', s: 'RUBY', c: '#FF5A78', g: ['#FF5A78', '#A81E8A'], tier: 3, floor: ['RARE', '#4AA0FF'] },
    deepsea: { n: 'DEEP-SEA CHEST', s: 'DEEP-SEA', c: '#3CE0C4', g: ['#19D3C5', '#0B2A66'], tier: 4, floor: ['EPIC', '#B060FF'] },
    kraken: { n: "KRAKEN'S CHEST", s: "KRAKEN'S", c: '#F06AC0', g: ['#B060FF', '#4C1E82'], tier: 5, floor: ['LEGENDARY', '#FFD23C'] } };
  K.LUCK = { c: '#C8FF5A', g: ['#9CF23C', '#12B4A0'] };
  K.LUCKN = 20;                                                       /* a luck prize lasts for the next 20 chests (round 4's KNOB.luckChests) */
  K.fmt = function (n) { return n >= 1e6 ? (Math.round(n / 1e4) / 100) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : '' + n; };
  function hash(a, b) { var h = (a * 374761393 + (b || 0) * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  K.hash = hash;
  K.ease = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  K.cl = function (u) { return Math.max(0, Math.min(1, u)); };

  /* ---------- the state (mock player) ---------- */
  var S = K.S = { day: Math.max(1, Math.min(7, q.day || 3)), claimed: !!q.claimed, phase: 'main', paid: null };
  S.total = q.total !== undefined ? q.total : S.day - 1; S.streak = S.day - 1;
  K.reward = function (dayIdx, total) {          /* what one day gives: the week list, or the KRAKEN'S CHEST on day 30 of 30, plus the DEEP-SEA CHEST on day 15 */
    var d = K.DAYS[dayIdx], r = { day: dayIdx + 1, coins: d.coins, dice: d.dice };
    if ((total + 1) % 30 === 0) r.chest = 'kraken'; else if (d.chest) r.chest = d.chest; else r.luck = d.luck;
    if ((total + 1) % 30 === 15) r.extra = 'deepsea';
    r.tier = r.chest ? K.CH[r.chest].tier : (r.luck >= 2 ? 2 : r.luck >= 1.5 ? 1 : 0);
    r.name = r.chest ? K.CH[r.chest].n : 'LUCK x' + r.luck; r.short = r.chest ? K.CH[r.chest].s : 'LUCK x' + r.luck;
    r.col = r.chest ? K.CH[r.chest].c : K.LUCK.c; r.grad = r.chest ? K.CH[r.chest].g : K.LUCK.g; r.floor = r.chest ? K.CH[r.chest].floor : null;
    r.big = r.luck ? (r.luck >= 2 ? 4 : 3) : r.tier >= 3 ? 3 : 2; return r; };
  K.today = function () { return K.reward(S.day - 1, S.total); };
  K.tomorrow = function () { return K.reward(S.day % 7, S.total + 1); };
  K.back = function () { return '23H 00M'; };                         /* MOCK: the real page counts down to the player's next day */

  /* ---------- pixel helpers ---------- */
  K.cv = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* a sprite from a function: fn(x, y) gives a colour or null; then a 1-px dark outline all round */
  K.sprite = function (w, h, fn, ink) { var c = K.cv(w, h), g = c.getContext('2d'), m = [], x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var col = fn(x, y); m.push(col || null); if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }
    if (ink !== false) { g.fillStyle = ink || INK; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { if (m[y * w + x]) continue; if ((x > 0 && m[y * w + x - 1]) || (x < w - 1 && m[y * w + x + 1]) || (y > 0 && m[(y - 1) * w + x]) || (y < h - 1 && m[(y + 1) * w + x])) g.fillRect(x, y, 1, 1); } }
    return c; };
  K.silOf = function (c, col) { var s = K.cv(c.width, c.height), g = s.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return s; };
  K.star = function (g, x, y, r, col) { x = Math.round(x); y = Math.round(y); g.fillStyle = col || '#FFFFFF'; if (r <= 0) { g.fillRect(x, y, 1, 1); return; } g.fillRect(x - r, y, 2 * r + 1, 1); g.fillRect(x, y - r, 1, 2 * r + 1); if (r >= 2) g.fillRect(x - 1, y - 1, 3, 3); };
  /* sparkles that orbit a hero object: n four-point stars on an ellipse, each twinkling */
  K.orbit = function (g, cx, cy, rx, ry, t, n, col) { for (var i = 0; i < n; i++) { var a = t / 1400 + i * 6.283 / n, tw = (Math.floor(t / 160) + i * 3) % 5, y = cy + Math.sin(a) * ry; K.star(g, cx + Math.cos(a) * rx, y, tw === 0 ? 3 : tw < 3 ? 2 : 1, i % 2 ? col || '#FFF6B0' : '#FFFFFF'); } };
  /* wedges of light, computed per 2 x 2 art px block (clean steps, the pixel look of round 4's rays) */
  var rayC = null;
  K.rays = function (g, cx, cy, ang, col, alpha, n, r0, rmax) { if (alpha <= 0.01) return; if (!rayC) rayC = K.cv(320, 146); var rg = rayC.getContext('2d'), im = rg.createImageData(320, 146), d = im.data, r = parseInt(col.slice(1, 3), 16), gg = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
    rmax = rmax || 360; for (var y = 0; y < 146; y++) for (var x = 0; x < 320; x++) { var dx = x * 2 + 1 - cx, dy = y * 2 + 1 - cy, rr = Math.sqrt(dx * dx + dy * dy); if (rr < r0 || rr > rmax) continue; var a = Math.atan2(dy, dx) + ang; a = ((a / 6.2832 * n) % 1 + 1) % 1; if (a > 0.5) continue; var i = (y * 320 + x) * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = rr < rmax * 0.4 ? 255 : rr < rmax * 0.7 ? 170 : 90; }
    rg.putImageData(im, 0, 0); g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = alpha; g.drawImage(rayC, 0, 0, 640, 292); g.restore(); };
  /* a soft pool of light in pixel steps: n flat ellipses, one inside the other */
  K.glow = function (g, cx, cy, rx, ry, rgb, a, n) { n = n || 4; for (var i = 0; i < n; i++) { var u = 1 - i / n, RX = rx * u, RY = ry * u; g.fillStyle = 'rgba(' + rgb + ',' + a + ')'; for (var y = -Math.round(RY / 2) * 2; y < RY; y += 2) { var hw = Math.round(RX * Math.sqrt(Math.max(0, 1 - (y + 1) * (y + 1) / (RY * RY))) / 2) * 2; if (hw > 0) g.fillRect(Math.round(cx / 2) * 2 - hw, Math.round(cy / 2) * 2 + y, hw * 2, 2); } } };
  /* a pixel ring (shock wave), 2 px thick */
  K.ring = function (g, cx, cy, r, col, th) { th = th || 2; g.fillStyle = col; var n = Math.max(12, Math.round(r * 3.2)); for (var i = 0; i < n; i++) { var a = i / n * 6.2832; g.fillRect(Math.round((cx + Math.cos(a) * r) / 2) * 2, Math.round((cy + Math.sin(a) * r * 0.5) / 2) * 2, th, th); } };
  /* two-stop candy card: flat diagonal bands (no smooth gradient), stepped corners, dark outline, light inner edge. Baked once per look. */
  function mix(a, b, u) { function p(s, i) { return parseInt(s.slice(i, i + 2), 16); } var o = '#'; [1, 3, 5].forEach(function (i) { var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * u); o += (v < 16 ? '0' : '') + v.toString(16); }); return o; }
  K.mix = mix;
  var cards = {};
  K.card = function (g, x, y, w, h, c1, c2, o) { o = o || {}; var key = [w, h, c1, c2, o.dull ? 1 : 0, o.rim || ''].join(), c = cards[key];
    if (!c) { c = cards[key] = K.cv(w, h); var cg = c.getContext('2d'), n = 6, R = [3, 2, 1, 1], yy, xx; if (o.dull) { c1 = mix(c1, '#26304E', 0.72); c2 = mix(c2, '#161C36', 0.72); }
      for (yy = 0; yy < h; yy++) { var ins = yy < 4 ? R[yy] : yy >= h - 4 ? R[h - 1 - yy] : 0; for (xx = ins; xx < w - ins; xx++) { var u = (xx + yy * 1.4) / (w + h * 1.4), bnd = Math.min(n - 1, Math.floor(u * n)), edge = yy < 2 || yy >= h - 2 || xx < ins + 2 || xx >= w - ins - 2, in2 = !edge && (yy < 4 || xx < ins + 4), in3 = !edge && (yy >= h - 4 || xx >= w - ins - 4);
        cg.fillStyle = edge ? (o.rim || INK) : in2 ? mix(mix(c1, c2, bnd / (n - 1)), '#FFFFFF', 0.45) : in3 ? mix(mix(c1, c2, bnd / (n - 1)), '#000000', 0.3) : mix(c1, c2, bnd / (n - 1)); cg.fillRect(xx, yy, 1, 1); } } }
    g.drawImage(c, Math.round(x), Math.round(y)); };
  /* twinkling specks on a card */
  K.specks = function (g, x, y, w, h, t, seed, n) { for (var i = 0; i < n; i++) { var px = x + 6 + hash(seed, i) * (w - 12), py = y + 6 + hash(seed + 7, i) * (h - 12), ph = (Math.floor(t / 220) + Math.floor(hash(seed + 3, i) * 9)) % 9; if (ph < 4) K.star(g, px, py, ph === 1 || ph === 2 ? 1 : 0, 'rgba(255,255,255,' + (ph === 1 || ph === 2 ? 0.9 : 0.6) + ')'); } };
  /* the shine sweep: a slanted band of light that crosses a card every `every` ms */
  K.shine = function (g, x, y, w, h, t, every) { var u = (t % every) / 700; if (u > 1) return; var sx = x - 40 + u * (w + 80); g.save(); g.beginPath(); g.rect(x + 2, y + 2, w - 4, h - 4); g.clip(); g.fillStyle = 'rgba(255,255,255,0.34)'; for (var yy = 0; yy < h; yy += 2) g.fillRect(Math.round((sx - yy * 0.6) / 2) * 2, y + yy, 18, 2); g.fillStyle = 'rgba(255,255,255,0.22)'; for (yy = 0; yy < h; yy += 2) g.fillRect(Math.round((sx - yy * 0.6) / 2) * 2 + 24, y + yy, 6, 2); g.restore(); };

  /* ---------- drawn things: the horseshoe (LUCK), coin, dice ---------- */
  var GOLD = ['#8A4A08', '#D88A10', '#FFC21E', '#FFE46A', '#FFF8D0'];
  K.SHOE = K.sprite(46, 48, function (x, y) { var cx = 22.5, cy = 27, dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), on = false, u = 0;
    if (dy >= 0) { if (d >= 10 && d <= 19) { on = true; u = (d - 10) / 9; } } else if (y >= 3) { var ax = Math.abs(dx), o = y < 8 ? 1.5 : 0; if (ax >= 10 - o && ax <= 19 + o) { on = true; u = (ax - 10) / 9; } }
    if (!on) return null; var hole = false; [[-14.5, -14], [-14.5, -4], [-12.5, 8], [14.5, -14], [14.5, -4], [12.5, 8], [0, 14.5], [-7, 12.5], [7, 12.5]].forEach(function (h) { if (Math.abs(dx - h[0]) < 1.3 && Math.abs(dy - h[1]) < 1.3) hole = true; });
    if (hole) return GOLD[0]; if (u > 0.82) return dx < 0 ? GOLD[3] : GOLD[1]; if (u < 0.2) return GOLD[1]; if (dx < -4 && u > 0.5 && u < 0.72) return GOLD[4]; return dx < 2 ? GOLD[2] : (u > 0.5 ? GOLD[2] : GOLD[1]); }, '#3A1A04');
  K.COIN = K.sprite(9, 9, function (x, y) { var dx = x - 4, dy = y - 4, d = dx * dx + dy * dy; if (d > 10.5) return null; if (Math.abs(dx) <= 0 && Math.abs(dy) <= 2) return GOLD[1]; return dx + dy < -2 ? GOLD[4] : dx + dy > 3 ? GOLD[1] : GOLD[2]; }, '#4A2402');
  K.DICE = K.sprite(11, 11, function (x, y) { if (x < 1 || y < 1 || x > 9 || y > 9) return null; if ((x === 1 || x === 9) && (y === 1 || y === 9)) return null; var pip = (x === 3 && y === 3) || (x === 7 && y === 7) || (x === 5 && y === 5) || (x === 7 && y === 3) || (x === 3 && y === 7); return pip ? '#28203C' : y > 8 || x > 8 ? '#C8CCE0' : '#FFFFFF'; }, '#1E1830');
  K.TICK = K.sprite(15, 13, function (x, y) { var on = (x >= 2 && x <= 12 && y >= 1 && y <= 11); if (!on) return null; var t = (y - 6 === x - 5 && x >= 4 && x <= 6) || (y - 5 === x - 5 && x >= 4 && x <= 6) || (y === 12 - x + 2 && x >= 6 && x <= 11) || (y === 12 - x + 1 && x >= 6 && x <= 11); return t ? '#FFFFFF' : y > 9 ? '#1E8A6A' : '#2EC090'; }, '#0A2A24');
  var shoeSil = {};
  /* draw a prize standing on (x, y) = the middle of its feet. o: k (whole art px), open, gap, gapCol, dim [colour, alpha], sx, sy, sil */
  K.prizeH = function (r) { if (!r.chest) return 46; var B = CHEST4.baked(r.chest); return CHEST4.GY - B.bbC.y0; };
  K.prizeW = function (r) { if (!r.chest) return 46; return CHEST4.baked(r.chest).bbC.w; };
  K.prize = function (g, r, x, y, o) { o = o || {}; var k = o.k || 1, sx = o.sx || 1, sy = o.sy || 1; g.imageSmoothingEnabled = false;
    if (r.chest) { var oo = { k: k, sx: sx, sy: sy, open: !!o.open, gap: o.gap || 0, gapCol: o.gapCol || '#FFF6B0', heap: o.open ? (o.heap === undefined ? -1 : o.heap) : undefined, rar: o.open ? -1 : 0 };
      if (o.glow) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { CHEST4.draw(g, r.chest, x + d[0] * k, y + d[1] * k, { k: k, sx: sx, sy: sy, sil: o.glow }); });
      if (o.sil) { CHEST4.draw(g, r.chest, x, y, { k: k, sx: sx, sy: sy, open: !!o.open, sil: o.sil }); return; }
      CHEST4.draw(g, r.chest, x, y, oo); if (o.dim) { g.save(); g.globalAlpha = o.dim[1]; CHEST4.draw(g, r.chest, x, y, { k: k, sx: sx, sy: sy, open: !!o.open, sil: o.dim[0] }); g.restore(); } return; }
    var w = Math.round(46 * k * sx), h = Math.round(48 * k * sy), X = Math.round(x - w / 2), Y = Math.round(y - h);
    function sil(col) { return shoeSil[col] || (shoeSil[col] = K.silOf(K.SHOE, col)); }
    if (o.glow) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(sil(o.glow), X + d[0] * k, Y + d[1] * k, w, h); });
    if (o.sil) { g.drawImage(sil(o.sil), X, Y, w, h); return; }
    g.drawImage(K.SHOE, X, Y, w, h); if (o.open) { g.save(); g.globalAlpha = 0.6; g.drawImage(sil('#26304E'), X, Y, w, h); g.restore(); }
    if (o.dim) { g.save(); g.globalAlpha = o.dim[1]; g.drawImage(sil(o.dim[0]), X, Y, w, h); g.restore(); } };

  /* ---------- words and buttons (DOM) ---------- */
  var CSS = "" +
    ".k{position:absolute;font-family:'Jersey 25',monospace;line-height:1;white-space:nowrap;color:#fff;letter-spacing:1px;-webkit-text-stroke:var(--st,6px) " + INK + ";paint-order:stroke fill;text-shadow:0 var(--sh,3px) 0 " + INK + ";pointer-events:none}" +
    ".k.c{transform:translateX(-50%)}.k.r{transform:translateX(-100%)}" +
    ".k i{font-style:normal}.k canvas{image-rendering:pixelated;vertical-align:-0.12em;margin:0 6px 0 0}" +
    ".kb{position:absolute;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}" +
    ".kb b{position:absolute;display:block}" +
    ".kb .in{position:absolute;left:0;top:0;right:0;bottom:0;transition:transform 0s}" +
    ".kb .lab{position:absolute;left:0;right:0;top:0;text-align:center;font-family:'Jersey 25',monospace;color:#fff;letter-spacing:2px;paint-order:stroke fill;white-space:nowrap}" +
    ".kb .lab canvas{image-rendering:pixelated;vertical-align:-0.1em;margin-right:10px}" +
    ".kb.dn .in{transform:translateY(6px)}.kb.dn .lip{opacity:0}" +
    ".kb.go{animation:kbhop 1.6s steps(1) infinite}@keyframes kbhop{0%{margin-top:0}6%{margin-top:-6px}12%{margin-top:-8px}18%{margin-top:-6px}24%{margin-top:0}30%{margin-top:2px}36%{margin-top:0}}" +
    ".kb .sw{position:absolute;top:0;bottom:0;width:36px;background:rgba(255,255,255,.55);transform:skewX(-24deg);animation:kbsw 3.2s steps(14) infinite}.kb .sw2{width:10px;margin-left:48px;background:rgba(255,255,255,.4)}@keyframes kbsw{0%{left:-90px}34%{left:110%}100%{left:110%}}" +
    ".kb.off{cursor:default}" +
    ".ks{position:absolute;font-family:'Jersey 25',monospace;line-height:1;white-space:nowrap;letter-spacing:1px;padding:3px 10px 4px;border:4px solid " + INK + ";box-shadow:0 4px 0 rgba(0,0,0,.45);pointer-events:none}" +
    ".kpop{animation:kpop .28s steps(4) both}@keyframes kpop{0%{transform:translateX(-50%) scale(1.5)}60%{transform:translateX(-50%) scale(.92)}100%{transform:translateX(-50%) scale(1)}}";
  function mk(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  K.mk = mk;
  /* words: o = { x, y, size, col, align: 'c'|'r', st (outline px), sh (drop px) } */
  K.txt = function (parent, str, o) { var e = mk('div', 'k' + (o.align ? ' ' + o.align : ''), parent); e.style.left = o.x + 'px'; e.style.top = o.y + 'px'; e.style.fontSize = o.size + 'px'; if (o.col) e.style.color = o.col; e.style.setProperty('--st', (o.st === undefined ? Math.max(4, Math.round(o.size / 9)) : o.st) + 'px'); e.style.setProperty('--sh', (o.sh === undefined ? Math.max(2, Math.round(o.size / 14)) : o.sh) + 'px'); if (str !== null) e.textContent = str; return e; };
  K.ico = function (parent, spr, k) { var c = mk('canvas', '', parent); c.width = spr.width; c.height = spr.height; c.getContext('2d').drawImage(spr, 0, 0); c.style.width = spr.width * k + 'px'; c.style.height = spr.height * k + 'px'; return c; };
  /* "+250K  +3" with the coin and the dice: the one concrete line of what you get */
  K.getLine = function (parent, r, o) { var e = K.txt(parent, null, o); K.ico(e, K.COIN, o.ik || 3); mk('i', '', e).textContent = '+' + K.fmt(r.coins) + '   '; K.ico(e, K.DICE, o.ik || 3); mk('i', '', e).textContent = '+' + r.dice + (o.long ? ' DICE' : ''); return e; };
  function stepPoly(w, h, n, s) { var p = [], i; function P(x, y) { p.push(x + 'px ' + y + 'px'); }
    for (i = 0; i < n; i++) { P((n - i) * s, i * s); P((n - i) * s, (i + 1) * s); } P(0, n * s); P(0, h - n * s);
    for (i = 0; i < n; i++) { P(i * s, h - (n - i) * s); P((i + 1) * s, h - (n - i) * s); } P(n * s, h); P(w - n * s, h);
    for (i = 0; i < n; i++) { P(w - (n - i) * s, h - i * s); P(w - (n - i) * s, h - (i + 1) * s); } P(w, h - n * s); P(w, n * s);
    for (i = 0; i < n; i++) { P(w - i * s, (n - i) * s); P(w - (i + 1) * s, (n - i) * s); } P(w - n * s, 0);
    return 'polygon(' + p.join(',') + ')'; }
  var LOOKS = { lime: { o: '#0E2A06', lip: '#1F7A10', face: '#4CCB18', gloss: '#8CF03A', hi: '#E8FFB8', tx: '#0E3A06' }, gold: { o: '#3A1A02', lip: '#B85E06', face: '#FFB21A', gloss: '#FFE05A', hi: '#FFF8C8', tx: '#4A2402' }, dull: { o: '#070A18', lip: '#141A34', face: '#28325A', gloss: '#34406C', hi: '#4A568A', tx: '#070A18' } };
  /* THE BUTTON (BUY-BUTTONS.md): a fat pill on the pixel grid: dark outline, a darker lip under it, a lighter gloss band on the top half, one highlight row,
     a shine sweep every 3.2 s, a little hop, and it goes DOWN when pressed. o = { x, y, w, h, label, look, size, icon, onClick, go } */
  K.button = function (parent, o) { var L = LOOKS[o.look || 'lime'], w = o.w, h = o.h, lipH = 12, e = mk('div', 'kb' + (o.go ? ' go' : '') + (o.look === 'dull' ? ' off' : ''), parent), fh = h - lipH;
    e.style.cssText = 'left:' + o.x + 'px;top:' + o.y + 'px;width:' + w + 'px;height:' + h + 'px';
    function layer(par, cls, x, y, ww, hh, col, n) { var b = mk('b', cls, par); b.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + ww + 'px;height:' + hh + 'px;background:' + col + ';clip-path:' + stepPoly(ww, hh, n, 4); return b; }
    layer(e, 'shd', 4, 8, w, h, 'rgba(0,0,0,.4)', 3);
    layer(e, 'lip', 0, 0, w, h, L.o, 3); layer(e, 'lip', 4, 4, w - 8, h - 8, L.lip, 3);
    var inn = mk('div', 'in', e); layer(inn, '', 0, 0, w, fh, L.o, 3); var face = layer(inn, '', 4, 4, w - 8, fh - 8, L.face, 3); face.style.overflow = 'hidden';
    var gl = mk('b', '', face); gl.style.cssText = 'left:0;top:0;right:0;height:' + Math.round((fh - 8) * 0.46 / 2) * 2 + 'px;background:' + L.gloss;
    var hi = mk('b', '', face); hi.style.cssText = 'left:12px;right:12px;top:4px;height:4px;background:' + L.hi;
    var lo = mk('b', '', face); lo.style.cssText = 'left:0;right:0;bottom:0;height:4px;background:' + L.lip;
    if (o.look !== 'dull') { mk('b', 'sw', face); mk('b', 'sw sw2', face); }
    var lab = mk('div', 'lab', inn), size = o.size || Math.round(fh * 0.62); lab.style.fontSize = size + 'px'; lab.style.lineHeight = (fh - 4) + 'px'; lab.style.webkitTextStroke = Math.max(4, Math.round(size / 9)) + 'px ' + L.tx; lab.style.textShadow = '0 3px 0 ' + L.tx; if (o.look === 'dull') lab.style.color = '#AEB8E0';
    if (o.icon) K.ico(lab, o.icon, o.ik || 3); mk('span', '', lab).textContent = o.label;
    e.addEventListener('pointerdown', function () { if (o.look !== 'dull') e.classList.add('dn'); }); ['pointerup', 'pointerleave'].forEach(function (n) { e.addEventListener(n, function () { e.classList.remove('dn'); }); });
    if (o.onClick) e.addEventListener('click', function (ev) { ev.stopPropagation(); o.onClick(); });
    e.setLabel = function (s) { lab.lastChild.textContent = s; }; return e; };
  /* a sticker slapped on a corner: a small turned label */
  K.sticker = function (parent, str, o) { var e = mk('div', 'ks', parent); e.textContent = str; e.style.left = o.x + 'px'; e.style.top = o.y + 'px'; e.style.fontSize = (o.size || 24) + 'px'; e.style.background = o.bg || '#FFE23C'; e.style.color = o.col || '#2A1404'; e.style.transform = 'rotate(' + (o.rot || 0) + 'deg)'; return e; };

  /* ---------- the stage ---------- */
  K.mount = function (o) { o = o || {}; var st = document.getElementById('stage'); SHELL.mount({ page: 'daily', stage: st, fit: true, body: true, title: 'DAILY' }); if (!document.getElementById('k274css')) { var s = mk('style', '', document.head); s.id = 'k274css'; s.textContent = CSS; }
    var body = SHELL.body; body.style.background = '#05040C'; var c = mk('canvas', '', body); c.width = 640; c.height = 292; c.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated';
    K.cvEl = c; K.g = c.getContext('2d'); K.g.imageSmoothingEnabled = false; K.ui = mk('div', '', body); K.ui.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px'; K.pay = mk('div', '', body); K.pay.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;pointer-events:none';
    CHEST4.bake(); return K.g; };
  K.boot = function (fn) { var g = K.mount(), go = function () { PEOPLE.ready(function () { fn(g); }); }; Promise.race([document.fonts.load("32px 'Jersey 25'"), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(go, go); };
  /* a small picture of a prize for lists (16 x 14 art px): the chest in its own two colours, or the horseshoe */
  var MINI = { regular: ['#8A92AA', '#8A4222'], gold: ['#F2A81D', '#8E2E1E'], diamond: ['#E8F2FF', '#3A6EC0'], ruby: ['#F2A81D', '#B81838'], deepsea: ['#CFA22E', '#0E5460'], kraken: ['#F2A81D', '#4C2A82'] }, minis = {};
  K.mini = function (r) { var key = r.chest || 'luck'; if (minis[key]) return minis[key];
    if (r.chest) { var f = MINI[r.chest][0], p = MINI[r.chest][1]; return minis[key] = K.sprite(18, 16, function (x, y) { if (x < 1 || x > 16 || y < 2 || y > 14) return null; if (y === 2 && (x < 3 || x > 14)) return null; if (y === 3 && (x < 2 || x > 15)) return null;
        if (x >= 8 && x <= 9 && y >= 6 && y <= 9) return '#E8F0FF'; if (y === 7 || y === 6) return K.mix(f, '#000000', 0.25); if (x <= 2 || x >= 15 || y <= 3 || y >= 13) return f; if (x >= 7 && x <= 10 && y >= 5 && y <= 10) return f; return y < 6 ? K.mix(p, '#FFFFFF', 0.18) : p; }); }
    return minis[key] = K.sprite(16, 16, function (x, y) { var dx = x - 7.5, dy = y - 8.5, d = Math.sqrt(dx * dx + dy * dy), ax = Math.abs(dx); var on = dy >= 0 ? (d >= 3 && d <= 6.6) : (y >= 1 && ax >= 3 && ax <= 6.6); if (!on) return null; return dx < -3 ? '#FFE46A' : dx > 3 ? '#D88A10' : '#FFC21E'; }, '#3A1A04'); };
  K.clearUI = function () { K.ui.innerHTML = ''; };

  /* ---------- the clock and the claim ---------- */
  var t0 = -1, frozen = null, fx = { coins: false }, onBuild = null, render = null, tAmb0 = performance.now();
  K.tc = function () { return frozen !== null ? frozen : t0 < 0 ? -1 : performance.now() - t0; };
  K.run = function (build, draw) { onBuild = build; render = draw; build(); function frame() { var t = q.still ? 4000 : performance.now() - tAmb0; try { render(K.g, t, S.phase === 'claim' ? K.tc() : -1); } catch (e) { console.error(e && e.stack || e); } requestAnimationFrame(frame); } requestAnimationFrame(frame); window.READY = true; };
  K.claim = function () { if (S.claimed || S.phase !== 'main') return false; var r = K.today(), P = window.PLAYER; S.phase = 'claim'; S.r = r; t0 = performance.now(); fx.coins = false;
    /* paid at the tap (nothing is lost if the page closes mid-film). MOCK player fields: chests, luckBoost, dice */
    if (r.chest) { P.chests = P.chests || {}; P.chests[r.chest] = (P.chests[r.chest] || 0) + 1; } if (r.extra) { P.chests = P.chests || {}; P.chests[r.extra] = (P.chests[r.extra] || 0) + 1; }
    if (r.luck) P.luckBoost = { x: r.luck, chests: K.LUCKN }; P.dice = (P.dice || 0) + r.dice; S.paid = { day: r.day, coins: r.coins, dice: r.dice, chest: r.chest || null, luck: r.luck || null, extra: r.extra || null };
    K.ui.style.pointerEvents = 'none'; return true; };
  function payCoins(x, y) { if (fx.coins) return; fx.coins = true; var r = S.r; try { if (frozen !== null) { PLAYER.beli += r.coins; PLAYER.changed('beli'); } else SHELL.coins(x, y, r.coins, 'beli', { n: 8 + 3 * r.tier }); } catch (e) { PLAYER.beli += r.coins; } }
  K.end = function () { if (S.phase !== 'claim') return; payCoins(640, 300); S.phase = 'after'; S.claimed = true; S.streak++; t0 = -1; frozen = null; K.pay.innerHTML = ''; payEl = null; K.ui.style.opacity = 1; K.ui.style.pointerEvents = ''; K.cvEl.style.transform = ''; if (S.r.chest) { try { SHELL.badge('fight', 1); } catch (e) { } } onBuild(); };
  window.T274 = { state: function () { return { day: S.day, total: S.total, claimed: S.claimed, phase: S.phase, paid: S.paid, beli: PLAYER.beli, chests: PLAYER.chests || {}, luck: PLAYER.luckBoost || null, tc: K.tc(), film: K.film || null }; },
    seek: function (ms) { if (S.phase === 'main') K.claim(); frozen = ms; }, claim: K.claim, end: K.end, play: function () { if (frozen !== null) { t0 = performance.now() - frozen; frozen = null; } } };

  /* ---------- THE PAY-OFF, shared by the three: from where the concept lets go of the prize (o.t0, o.from {x, y, k}) it JUMPS to the middle, grows, HANGS with its lid
     cracking light, SLAMS (squash, dust, shake, a flash in its colour), wedges of light turn, its NAME lands big, the one line of what you got, then it flies to where it
     is used. Everything grows with the tier (0 REGULAR ... 5 KRAKEN'S): size, hang, hold, rays, shake, flash, and from tier 3 a rain of gold. ---------- */
  var payEl = null;
  K.times = function (r, t0) { var tier = r.tier, jump = 380, hang = 240 + 110 * tier, drop = 100, hit = t0 + jump + hang + drop, hold = 1900 + 320 * tier; return { t0: t0, jump: jump, hang: hang, hit: hit, out: hit + hold, end: hit + hold + 650 }; };
  K.finale = function (g, t, tc, o) { var r = S.r, T = K.times(r, o.t0), tier = r.tier, big = r.big, H = K.prizeH(r), cx = 320, gy = Math.min(284, Math.round(176 + H * big / 2)), col = r.col; K.film = T;
    if (tc < o.t0) { K.ui.style.opacity = 1; return T; }
    var u, x, y, k = big, sx = 1, sy = 1, gap = 0, s = tc - T.hit, dimA = K.cl((tc - o.t0) / 260) * (tc > T.out ? 1 - K.cl((tc - T.out) / 500) : 1);
    K.ui.style.opacity = 1 - dimA;
    /* the scene dims (or floods with the card's own colours) */
    if (o.flood) { var n = 6, fa = dimA; K.ui.style.opacity = 1 - dimA; g.save(); g.globalAlpha = fa; for (var b = 0; b < n; b++) { g.fillStyle = K.mix(K.mix(r.grad[0], r.grad[1], b / (n - 1)), '#120A26', 0.5); g.fillRect(0, Math.round(b * 292 / n / 2) * 2, 640, Math.ceil(292 / n / 2) * 2 + 2); } g.restore(); if (fa > 0.5) K.specks(g, 0, 0, 640, 292, t, 99, 60); }
    else { g.fillStyle = 'rgba(6,5,18,' + (dimA * 0.74) + ')'; g.fillRect(0, 0, 640, 292); }
    if (s < 0 && tc > o.t0 + T.jump) K.rays(g, cx, gy - 34 - H * big / 2, t / 2600, o.flood ? '#FFFFFF' : col, 0.1, 9 + tier * 2, 20, 360);
    if (tc < o.t0 + T.jump) { u = (tc - o.t0) / T.jump; var e = K.ease(u); x = o.from.x + (cx - o.from.x) * e; y = o.from.y + (gy - 34 - o.from.y) * e - Math.sin(u * 3.1416) * 34; k = u < 0.5 ? o.from.k : big; }
    else if (s < -100) { u = (tc - o.t0 - T.jump) / T.hang; x = cx + (Math.floor(tc / 45) % 2 ? 1 : -1) * (u > 0.4 ? 1 : 0) * (1 + (tier > 2 ? 1 : 0)); y = gy - 34 - Math.round(Math.sin(u * 3.1416) * 4); gap = Math.round(u * (2 + tier * 0.6)); sy = 1 + 0.05 * u; sx = 1 - 0.04 * u; }
    else if (s < 0) { u = (s + 100) / 100; x = cx; y = gy - 34 + 34 * u * u; sy = 1.1; sx = 0.94; gap = 1; }
    else if (tc < T.out) { x = cx; y = gy; var sq = 0.24 * Math.exp(-s / 110) * Math.cos(s / 60); sy = 1 - sq; sx = 1 + sq * 0.8; var hv = Math.sin(t / 420); y = gy + (s > 700 ? Math.round(hv * 1.5) : 0); }
    else { u = K.ease((tc - T.out) / 520); var to = r.chest ? { x: 168, y: 330 } : { x: (K.luckPos || { x: 320 }).x, y: (K.luckPos || { y: -30 }).y }; x = cx + (to.x - cx) * u; y = gy + (to.y - gy) * u - Math.sin(u * 3.1416) * 30; k = u < 0.3 ? big : u < 0.62 ? Math.max(1, big - 1) : 1; }
    if (s >= 0 && tc < T.out + 200) { var ra = K.cl(s / 160) * (1 - K.cl((tc - T.out) / 200)); K.rays(g, cx, gy - H * big / 2, t / 2600, col, ra * 0.5, 9 + tier * 2, 20, 360); K.rays(g, cx, gy - H * big / 2, -t / 1900 + 1, '#FFFFFF', ra * 0.16, 7 + tier, 20, 200 + tier * 30); }
    if (s >= 0 && s < 520) { for (var rr = 0; rr <= Math.min(3, 1 + (tier >> 1)); rr++) { var rs = s - rr * 90; if (rs > 0 && rs < 430) K.ring(g, cx, gy - 4, 30 + rs * (0.55 + tier * 0.08), rs < 220 ? '#FFFFFF' : col, 4); } }
    /* dust on the slam */
    if (s >= 0 && s < 600) { g.fillStyle = '#F4E6C8'; for (var i = 0; i < 14 + tier * 4; i++) { var dir = i % 2 ? 1 : -1, sp = 0.08 + hash(i, 5) * 0.22, px = cx + dir * (K.prizeW(r) * big * 0.4 + s * sp), py = gy - 2 - Math.sin(Math.min(1, s / 500) * 3.14) * (6 + hash(i, 9) * 16), sz = s < 300 ? 4 : 2; if (hash(i, 2) * 600 > s) g.fillRect(Math.round(px / 2) * 2, Math.round(py / 2) * 2, sz, sz); } }
    /* the gold rain of the big ones */
    if (tier >= 3 && s >= 0 && tc < T.out + 300) { for (i = 0; i < 16 + tier * 10; i++) { var born = hash(i, 11) * (T.out - T.hit - 600), age = s - born; if (age < 0 || age > 1500) continue; var vx = (hash(i, 3) - 0.5) * 0.34, vy = -0.34 - hash(i, 4) * 0.22; px = cx + vx * age; py = gy - H * big * 0.6 + vy * age + 0.00042 * age * age; g.drawImage(K.COIN, Math.round(px / 2) * 2, Math.round(py / 2) * 2, 9 * (hash(i, 8) > 0.7 ? 2 : 1), 9 * (hash(i, 8) > 0.7 ? 2 : 1)); } }
    K.prize(g, r, Math.round(x), Math.round(y), { k: k, sx: sx, sy: sy, gap: gap, gapCol: col, glow: s >= 0 && s < 140 ? '#FFFFFF' : null });
    if (s >= 300 && tc < T.out) K.orbit(g, cx, gy - H * big / 2, K.prizeW(r) * big * 0.62, H * big * 0.42, t, 6 + tier * 2, col);
    if (s >= 0 && s < 260) { g.fillStyle = col; g.globalAlpha = (1 - s / 260) * Math.min(0.7, 0.36 + 0.07 * tier); g.fillRect(0, 0, 640, 292); g.globalAlpha = 1; }
    var sh = s >= 0 && s < 420 ? Math.round((2 + tier * 1.6) * Math.exp(-s / 160)) : 0; K.cvEl.style.transform = sh ? 'translate(' + ((Math.floor(tc / 34) % 2 ? 1 : -1) * sh * 2) + 'px,' + ((Math.floor(tc / 46) % 2 ? 1 : -1) * sh * 2) + 'px)' : '';
    if (big * H > 200 && s >= 900 && tc < T.out) { g.fillStyle = 'rgba(6,5,18,0.62)'; g.fillRect(0, 242, 640, 50); }
    /* the words */
    if (!payEl) { payEl = { name: K.txt(K.pay, r.name + '!', { x: 640, y: big === 3 ? 6 : 22, size: 84, col: col, align: 'c', st: 10, sh: 6 }) }; payEl.name.style.display = 'none';
      if (r.floor) { payEl.floor = K.txt(K.pay, null, { x: 640, y: big === 3 ? 92 : 108, size: 34, align: 'c' }); var f = mk('i', '', payEl.floor); f.textContent = r.floor[0]; f.style.color = r.floor[1]; mk('i', '', payEl.floor).textContent = ' OR BETTER INSIDE'; payEl.floor.style.display = 'none'; }
      else if (r.luck) { payEl.floor = K.txt(K.pay, 'FOR YOUR NEXT ' + K.LUCKN + ' CHESTS', { x: 640, y: 108, size: 34, align: 'c' }); payEl.floor.style.display = 'none'; }
      payEl.get = K.getLine(K.pay, r, { x: 640, y: 496, size: 44, align: 'c', long: true, ik: 4 }); payEl.get.style.display = 'none';
      if (r.extra) { payEl.extra = K.txt(K.pay, '+ ' + K.CH[r.extra].n + '!', { x: 640, y: 446, size: 40, col: K.CH[r.extra].c, align: 'c' }); payEl.extra.style.display = 'none'; }
      payEl.where = K.txt(K.pay, r.chest ? 'OPEN IT ON THE FIGHT PAGE' : 'YOUR LUCK IS UP', { x: 640, y: 546, size: 26, col: '#D8DCF0', align: 'c' }); payEl.where.style.display = 'none'; }
    function show(el, on, pop) { if (!el) return; var was = el.style.display !== 'none'; el.style.display = on ? '' : 'none'; if (on && !was && pop) { el.classList.remove('kpop'); void el.offsetWidth; el.classList.add('kpop'); } }
    var live = tc < T.out; show(payEl.name, s >= 60 && live, true); show(payEl.floor, s >= 700 && live, true); show(payEl.extra, s >= 900 && live, true); show(payEl.get, s >= 1000 && live, true); show(payEl.where, s >= 1400 && live, false);
    if (s >= 1150) payCoins(640, 60 + 510);
    if (tc >= T.end && frozen === null) K.end();
    return T; };
})();
