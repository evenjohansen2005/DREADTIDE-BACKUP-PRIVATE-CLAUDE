/* DAILY: THE DEEP HAUL (final of brief 284, from concept 274-A). Part 1 of 2: DAILYKIT, the pixel helpers, the words and THE BUTTON. No sounds, no web requests.
   One art canvas of 640 x 292 art px shown at 2x (the game's 2-screen-px grid) in the shell's body (1280 x 584); words and buttons are DOM on top.
   The reward list is the real one of daily round 4 (KNOB.prize in pages/daily/daily.js): data copied here, mock player.
   Address switches: ?day=1..7  ?total=n (claims ever; 14 = the DEEP-SEA day, 29 = the KRAKEN'S day)  ?claimed=1  ?still=1 (ambient clock stands still)
   Robots: T274.state(), T274.seek(ms) (freeze the claim film at ms), T274.claim(), T274.end() */
(function () {
  'use strict';
  var K = window.DAILYKIT = {}, q = K.q = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (m, k, v) { q[k] = +v; });
  var INK = '#1A0F14';
  K.INK = INK;
  /* gems: KNOB, placeholder. The economy gives 50 free gems a day (DECISIONS, THE ECONOMY CALLS); the daily hands out a part of them: 120 in a full week. No dice any more. */
  /* 289 (+ the coordinator's 286 addition): the week, the month (day 15, day 30), the gems by road week and the HOARDS come from window.REWARDS286
     (rewards-286.js = a copy of docs/atlas/economy/rewards-286.json). NO WEAPONS and no weapon chests (DECISIONS 287): a daily chest is a HOARD of fixed items, paid
     at the tap into PLAYER.items (fxkit/game/DATA-CONTRACT.md). 'N HOURS OF AFK GAIN' pays N x the AFK rate (PLAYER.afkPerHour, else the file's placeholder). */
  var RW = window.REWARDS286, RD = K.RD = RW.daily;
  K.CHKEY = { 'REGULAR': 'regular', 'GOLD': 'gold', 'DIAMOND': 'diamond', 'RUBY': 'ruby', 'DEEP-SEA': 'deepsea', "KRAKEN'S": 'kraken' };
  K.HOARD = {}; Object.keys(RD.hoards).forEach(function (n) { K.HOARD[K.CHKEY[n]] = RD.hoards[n].items; });
  K.afk = function () { var P = window.PLAYER; return (P && +P.afkPerHour) || AFK0; };   /* 310-C: the fight writes PLAYER.afkPerHour (ECONOMY CALLS 10); a new game starts at state.js's measured default; never the old 50,000 placeholder */
  var AFK0 = 2900;   /* the same number as state.js new-game PLAYER.afkPerHour: 15% of the measured doubloons per active hour at waves 1-5 */
  K.DAYS = [1, 2, 3, 4, 5, 6, 7].map(function (d) { var w = RD.week[d], it = w.items[0];
    return it.kind === 'hoard' ? { chest: K.CHKEY[it.chest], gemsW: w.gems, extra3: w.extra_from_week3 || null } : { luck: it.x, min: it.min, gemsW: w.gems }; });
  function monthOf(n) { var o = { hoard: null, gems: 0 }; (RD.month[n] ? RD.month[n].items : []).forEach(function (it) { if (it.kind === 'hoard') o.hoard = K.CHKEY[it.chest]; else if (it.kind === 'gems') o.gems += it.n; }); return o; }
  K.M15 = monthOf('15'); K.M30 = monthOf('30');
  /* gems follow the ROAD week (claims 1-7 week 1, 8-14 week 2, 15+ week 3; every later road: week 3) */
  K.gemWeek = function (total) { return total >= 30 ? 2 : total < 7 ? 0 : total < 14 ? 1 : 2; };
  /* words for a list of items: long = the pay-off line, short = the tips and the left panel */
  K.ITEMID = { grade_reroll: 'reroll', fruit_reroll: 'roll_fruit', crew_reroll: 'roll_crew', lock: 'lock', sure_hammer: 'hammer', black_pearl: 'black_pearl' };
  K.itemWord = function (it, short) { var n = it.n || 1, s = n > 1 ? 'S' : '';
    switch (it.kind) { case 'gain_hours': return it.h + (short ? ' H AFK: ' : (it.h > 1 ? ' HOURS' : ' HOUR') + ' OF AFK GAIN: ') + String(Math.round(it.h * K.afk())).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (short ? '' : ' DOUBLOONS');   /* 310-C: the real amount */ case 'luck': return 'LUCK x' + it.x + (short ? ' ' : ' FOR ') + it.min + ' MIN';
      case 'grade_reroll': return n + ' GRADE REROLL' + s; case 'fruit_reroll': return n + ' FRUIT REROLL' + s; case 'crew_reroll': return n + ' CREW REROLL' + s; case 'lock': return n + ' LOCK CHARM' + s;
      case 'sure_hammer': return n + ' SURE HAMMER' + s; case 'black_pearl': return n + ' BLACK PEARL' + s; case 'gems': return it.n + ' GEMS'; default: return (it.kind || '').toUpperCase(); } };
  K.line = function (items, short) { return (items || []).map(function (it) { var w = K.itemWord(it, short); return short ? w.replace(/ /g, '\u00A0') : w; }).join(short ? ' · ' : ' + '); };   /* short: no break inside one item */
  K.itemId = function (it) { return it.kind === 'luck' ? 'luck_x' + it.x + '_' + it.min + 'm' : K.ITEMID[it.kind] || null; };
  /* c = the name colour, g = the two stops of its candy card, tier = how big the show is. A chest holds a HOARD (K.HOARD), never a weapon (DECISIONS 287). */
  K.CH = {
    regular: { n: 'REGULAR CHEST', s: 'REGULAR', c: '#F0D8A8', g: ['#C98A4A', '#7A4426'], tier: 0 },
    gold: { n: 'GOLD CHEST', s: 'GOLD', c: '#FFD23C', g: ['#FFD23C', '#F0781E'], tier: 1 },
    diamond: { n: 'DIAMOND CHEST', s: 'DIAMOND', c: '#A8E4FF', g: ['#7FE0FF', '#3A6EE0'], tier: 2 },
    ruby: { n: 'RUBY CHEST', s: 'RUBY', c: '#FF5A78', g: ['#FF5A78', '#A81E8A'], tier: 3 },
    deepsea: { n: 'DEEP-SEA CHEST', s: 'DEEP-SEA', c: '#3CE0C4', g: ['#19D3C5', '#0B2A66'], tier: 4 },
    kraken: { n: "KRAKEN'S CHEST", s: "KRAKEN'S", c: '#F06AC0', g: ['#B060FF', '#4C1E82'], tier: 5 } };
  K.LUCK = { c: '#C8FF5A', g: ['#9CF23C', '#12B4A0'] };
  /* a LUCK prize is a timed luck potion (LUCK xN for M min, it runs only while you fight): an item luck_x<N>_<M>m in PLAYER.items (REWARDS286 units.luck) */
  K.fmt = function (n) { return n >= 1e6 ? (Math.round(n / 1e4) / 100) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'K' : n >= 1e4 ? (Math.round(n / 100) / 10) + 'K' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };   /* 310-C: amounts under 10,000 (the real day-1 AFK pay) are exact, never rounded up */
  function hash(a, b) { var h = (a * 374761393 + (b || 0) * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  K.hash = hash;
  K.ease = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  K.cl = function (u) { return Math.max(0, Math.min(1, u)); };

  /* ---------- the state (mock player) ---------- */
  var S = K.S = { day: Math.max(1, Math.min(7, q.day || 3)), claimed: !!q.claimed, phase: 'main', paid: null };
  S.total = q.total !== undefined ? q.total : S.day - 1; S.streak = S.day - 1;
  K.reward = function (dayIdx, total) {          /* what one day gives: the week list, or the KRAKEN'S CHEST on day 30 of 30, plus the DEEP-SEA CHEST on day 15 */
    var d = K.DAYS[dayIdx], gw = K.gemWeek(total), pos = (total + 1) % 30, own = [], r = { day: dayIdx + 1, gems: d.gemsW[gw] };
    if (d.chest) { own = K.HOARD[d.chest].concat(d.extra3 && gw === 2 ? d.extra3 : []); } else own = [{ kind: 'luck', x: d.luck, min: d.min }];
    r.items = own.slice(); r.inside = d.chest ? K.line(own) : 'FOR ' + d.min + ' MIN OF FIGHTING'; r.insideS = d.chest ? K.line(own, true) : d.min + ' MIN OF FIGHTING';
    if (pos === 0) { r.chest = K.M30.hoard; r.items = r.items.concat(K.HOARD[r.chest]); r.gems += K.M30.gems; r.inside = K.line(K.HOARD[r.chest]); r.insideS = K.line(K.HOARD[r.chest], true); r.dayOwn = K.line(own, true); }   /* the KRAKEN'S day: its hoard, and the week day's own items are paid too */
    else if (d.chest) r.chest = d.chest; else { r.luck = d.luck; r.min = d.min; }
    if (pos === 15) { r.extra = K.M15.hoard; r.items = r.items.concat(K.HOARD[r.extra]); r.gems += K.M15.gems; r.extraInside = K.line(K.HOARD[r.extra]); }
    r.coins = 0; r.items.forEach(function (it) { if (it.kind === 'gain_hours') r.coins += it.h * K.afk(); });
    r.tier = r.chest ? K.CH[r.chest].tier : (r.luck >= 2 ? 2 : r.luck >= 1.5 ? 1 : 0);
    r.name = r.chest ? K.CH[r.chest].n : 'LUCK x' + r.luck; r.short = r.chest ? K.CH[r.chest].s : 'LUCK x' + r.luck;
    r.col = r.chest ? K.CH[r.chest].c : K.LUCK.c; r.grad = r.chest ? K.CH[r.chest].g : K.LUCK.g;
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
  var GEMB = ['...mmmmmm...', '..mwwmmmMM..', '.mwwmmmmmMM.', '.mmmmmmmMMM.', '..mmmmmmMM..', '..mmmmmMMM..', '...mmmmMM...', '....mmMM....', '.....mM.....'];   /* the shell's gem, same shape */
  K.GEM = K.sprite(14, 11, function (x, y) { var c = (GEMB[y - 1] || '')[x - 1]; return c === 'm' ? '#FF5A9A' : c === 'w' ? '#FFD8E8' : c === 'M' ? '#C22A6E' : null; }, '#4A0A2A');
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
  /* "+100K  +10 GEMS" with the coin and the gem: the one concrete line of what you get (the coin only when doubloons are paid) */
  K.getLine = function (parent, r, o) { var e = K.txt(parent, null, o); if (r.coins > 0) { K.ico(e, K.COIN, o.ik || 3); mk('i', '', e).textContent = '+' + K.fmt(r.coins) + '   '; } K.ico(e, K.GEM, o.ik || 3); mk('i', '', e).textContent = '+' + r.gems + (o.long ? ' GEMS' : ''); return e; };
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
  K.mount = function (o) { o = o || {}; var st = document.getElementById('stage'); SHELL.mount({ page: 'daily', stage: st, fit: true, body: true, title: 'DAILY', persist: !!o.persist }); if (!document.getElementById('dailycss')) { var s = mk('style', '', document.head); s.id = 'dailycss'; s.textContent = CSS; }
    var body = SHELL.body; body.style.background = '#05040C'; var c = mk('canvas', '', body); c.width = 640; c.height = 292; c.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated';
    K.cvEl = c; K.g = c.getContext('2d'); K.g.imageSmoothingEnabled = false; K.ui = mk('div', '', body); K.ui.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px'; K.pay = mk('div', '', body); K.pay.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;pointer-events:none';
    CHEST4.bake(); return K.g; };
  K.boot = function (fn, o) { var g = K.mount(o), go = function () { PEOPLE.ready(function () { fn(g); }); }; Promise.race([document.fonts.load("32px 'Jersey 25'"), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(go, go); };
  /* a small picture of a prize for lists (16 x 14 art px): the chest in its own two colours, or the horseshoe */
  var MINI = { regular: ['#8A92AA', '#8A4222'], gold: ['#F2A81D', '#8E2E1E'], diamond: ['#E8F2FF', '#3A6EC0'], ruby: ['#F2A81D', '#B81838'], deepsea: ['#CFA22E', '#0E5460'], kraken: ['#F2A81D', '#4C2A82'] }, minis = {};
  K.mini = function (r) { var key = r.chest || 'luck'; if (minis[key]) return minis[key];
    if (r.chest) { var f = MINI[r.chest][0], p = MINI[r.chest][1]; return minis[key] = K.sprite(18, 16, function (x, y) { if (x < 1 || x > 16 || y < 2 || y > 14) return null; if (y === 2 && (x < 3 || x > 14)) return null; if (y === 3 && (x < 2 || x > 15)) return null;
        if (x >= 8 && x <= 9 && y >= 6 && y <= 9) return '#E8F0FF'; if (y === 7 || y === 6) return K.mix(f, '#000000', 0.25); if (x <= 2 || x >= 15 || y <= 3 || y >= 13) return f; if (x >= 7 && x <= 10 && y >= 5 && y <= 10) return f; return y < 6 ? K.mix(p, '#FFFFFF', 0.18) : p; }); }
    return minis[key] = K.sprite(16, 16, function (x, y) { var dx = x - 7.5, dy = y - 8.5, d = Math.sqrt(dx * dx + dy * dy), ax = Math.abs(dx); var on = dy >= 0 ? (d >= 3 && d <= 6.6) : (y >= 1 && ax >= 3 && ax <= 6.6); if (!on) return null; return dx < -3 ? '#FFE46A' : dx > 3 ? '#D88A10' : '#FFC21E'; }, '#3A1A04'); };
  K.clearUI = function () { K.ui.innerHTML = ''; };

})();

/* DAILY: THE DEEP HAUL. Part 2 of 2: the page. A cut through the sea under our ship. Today's prize hangs on the winch chain in a shaft of light, tomorrow's hangs
   under a marker buoy, the month's two far prizes lie on the sea bed (DEEP-SEA CHEST day 15, KRAKEN'S CHEST day 30, straight under the hook). One lime button:
   HAUL IT UP! The winch pulls the prize through the surface and swings it onto our deck beside the captain, where it slams and its name lands.
   EVERY PRIZE HAS ITS OWN HAUL (the KIND table below). ONE PIXEL SIZE: the whole picture is one 640 x 292 art canvas shown at 2x; nothing is ever scaled.
   Address: ?day=1..7 ?total=n (claims before today: 14 = the DEEP-SEA day, 29 = the KRAKEN'S day) ?claimed=1 ?still=1 ?fresh=1 (no save) ?alt=1 (the other take on the
   main screen: the week's prizes heaped on the sea bed) ?dev=1 (test buttons). Robots: PAGE_DAILY.test = { state, seek, claim, end, film, zones }. */
(function () {
  'use strict';
  var K = window.DAILYKIT, q = K.q, INK = K.INK, S = K.S, bg = null, ship = null, me = null, fishS = null, goldF = null, weed = null, jelly = null, buoyS = null, shard = null;
  var SURF = 102, OFF = 8, CX = 404, TY = 194, BX = 548, BY = 194, KR = [404, 286], DS = [270, 284], DECK = 82, LAND = 296, CAP = 190, ALT = !!q.alt, OVER = q.day !== undefined || q.total !== undefined || q.claimed !== undefined;
  var WATER = [[102, '#46AFC6'], [114, '#2C8CB2'], [128, '#1F6C9C'], [156, '#175284'], [190, '#113E6A'], [224, '#0C2B50'], [256, '#081C3A']];
  /* EVERY PRIZE ITS OWN HAUL. a = the held breath before the pull (ms), r = the pull, hold = how long the name stands, dip = how deep the ship sits, n = splash drops.
     What happens on the way up is in fxBack / fxFront / rise below, one branch per kind. */
  var KIND = {
    regular: { a: 350, r: 900, hold: 1900, dip: 1, n: 22, shake: 2 },      /* a quick, clean pull */
    luck: { a: 450, r: 1250, hold: 2400, dip: 1, n: 26, shake: 2 },        /* a ring of golden fish swims it up; the LUCK number climbs on the deck */
    gold: { a: 450, r: 1150, hold: 2200, dip: 2, n: 34, shake: 3 },        /* it sheds gold all the way up and the splash is coins */
    diamond: { a: 550, r: 1400, hold: 2500, dip: 2, n: 40, shake: 4 },     /* the water turns cold: ice plates close the surface and the chest breaks through */
    ruby: { a: 900, r: 2000, hold: 2900, dip: 4, n: 60, shake: 5 },        /* a red heartbeat in the deep, two heaves, a column of water, gold rain */
    deepsea: { a: 1000, r: 1900, hold: 3200, dip: 3, n: 50, shake: 5 },    /* the lights go out: it comes up glowing, jellyfish beside it */
    kraken: { a: 1500, r: 5600, hold: 4200, dip: 6, n: 90, shake: 8 } };   /* THE EVENT: storm, an eye opens, the arms pull it back twice, then it tears free */
  function kindOf(r) { return r.luck ? 'luck' : r.chest; }
  function sameDay(ms) { if (!ms) return false; var a = new Date(ms), b = new Date(); return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate(); }
  /* the streak rule (REWARDS286 daily.streak): ONE save a week, refilled every Monday 00:00 UTC (never more than 1). A missed day with the save: the week waits,
     the save is used. Without it: the week goes back to DAY 1; the road (claims ever: day 15 and 30) and everything claimed are kept. Runs once per missed gap. */
  function utcDay(ms) { return Math.floor(ms / 864e5); }
  function streakRule(D) { var now = utcDay(Date.now()), wk = Math.floor((now + 3) / 7);   /* day 0 (1 Jan 1970) was a Thursday: +3 makes the week start on Monday */
    if (D.saveWeek !== wk) { D.saveWeek = wk; D.saves = Math.min(K.RD.streak.saves_per_week || 1, 1); }
    if (!D.last) return; var gap = now - utcDay(D.last); if (gap <= 1) return;
    if (gap === 2 && D.saves > 0) { D.saves--; D.last = (now - 1) * 864e5 + 1; D.saved = (D.saved || 0) + 1; }   /* the week waits: the save bridges the missed day */
    else { D.streak = 0; D.last = 0; }   /* back to DAY 1; D.total (the road) is kept */
    try { PLAYER.changed('daily'); } catch (e) { } }
  function initState() { var D = PLAYER.daily = PLAYER.daily || { streak: 0, total: 0, last: 0 };
    if (OVER) { S.day = Math.max(1, Math.min(7, q.day || 3)); S.total = q.total !== undefined ? q.total : S.day - 1; S.claimed = !!q.claimed; S.streak = S.day - 1; }
    else { streakRule(D); var done = sameDay(D.last), st = Math.max(0, D.streak - (done ? 1 : 0)), tt = Math.max(0, D.total - (done ? 1 : 0)); S.claimed = done; S.day = st % 7 + 1; S.total = tt; S.streak = st; }
    S.phase = 'main'; S.paid = null; }
  function back() { if (q.still) return '23H 00M'; var n = new Date(), m = Math.ceil((Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1) - n.getTime()) / 60000); return Math.floor(m / 60) + 'H ' + ('0' + (m % 60)).slice(-2) + 'M'; }
  function todayPos(r) { return r.chest === 'kraken' ? KR : [CX, TY]; }
  function disc(g, x, y, r, col) { g.fillStyle = col; x = Math.round(x); y = Math.round(y); for (var dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) { var hw = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); if (hw > 0 || r < 1.5) g.fillRect(x - hw, y + dy, hw * 2 + 1, 1); } }

  function bake() {
    bg = K.cv(640, 292); var g = bg.getContext('2d'), i, x, y;
    [[0, '#3A2A6A'], [20, '#6A3A7E'], [40, '#B8527A'], [60, '#F08A5A'], [78, '#FFC86A']].forEach(function (b, j, a) { g.fillStyle = b[1]; g.fillRect(0, b[0], 640, (a[j + 1] ? a[j + 1][0] : SURF) - b[0]); });
    [[20, '#6A3A7E'], [40, '#B8527A'], [60, '#F08A5A'], [78, '#FFC86A']].forEach(function (b, j) { g.fillStyle = b[1]; for (x = 0; x < 640; x += 12) { var up = Math.floor(K.hash(x, j + 40) * 3) * 2; g.fillRect(x, b[0] - up, 12, up); } });
    g.fillStyle = '#FFF0A8'; for (y = 0; y < 28; y++) { var hw = Math.round(Math.sqrt(28 * 28 - (28 - y) * (28 - y))); g.fillRect(586 - hw, SURF - 28 + y, hw * 2, 1); } g.fillStyle = '#FFFFFF'; g.fillRect(574, SURF - 16, 24, 16);
    function cloud(cx, cy, w, col) { g.fillStyle = col; g.fillRect(cx - w, cy, w * 2, 4); g.fillRect(cx - w + 8, cy - 4, w * 2 - 20, 4); g.fillRect(cx - w + 20, cy - 8, w - 8, 4); }
    cloud(60, 30, 44, '#7A4486'); cloud(470, 62, 40, '#D8688A'); cloud(150, 58, 30, '#C85A82'); cloud(610, 56, 26, '#FF9A6A');
    g.fillStyle = '#5A3A72'; for (x = 0; x < 70; x++) { var hh = Math.round(12 * Math.sin(x / 70 * 3.14) + 3 * Math.sin(x / 9)); g.fillRect(430 + x, SURF - Math.max(0, hh), 1, Math.max(0, hh)); }
    WATER.forEach(function (b, j, a) { g.fillStyle = b[1]; g.fillRect(0, b[0], 640, (a[j + 1] ? a[j + 1][0] : 292) - b[0]); });
    WATER.forEach(function (b, j) { if (!j) return; g.fillStyle = b[1]; for (x = 0; x < 640; x += 8) { var up = Math.floor(K.hash(x, j) * 3) * 2; g.fillRect(x, b[0] - up, 8, up); } });
    function shaft(x0, x1, x2, x3, yb, a) { g.fillStyle = 'rgba(200,246,255,' + a + ')'; for (y = SURF; y < yb; y += 2) { var u = (y - SURF) / (yb - SURF); g.fillRect(Math.round((x0 + (x2 - x0) * u) / 2) * 2, y, Math.round(((x1 + (x3 - x1) * u) - (x0 + (x2 - x0) * u)) / 2) * 2, 2); } }
    shaft(350, 458, 300, 508, 250, 0.10); shaft(374, 434, 344, 464, 230, 0.10); shaft(120, 150, 60, 110, 200, 0.05); shaft(530, 566, 510, 590, 210, 0.07);
    function bed(x) { return 14 + Math.round(5 * Math.sin(x / 37) + 4 * Math.sin(x / 11 + 2) + (x < 200 ? (200 - x) / 18 : 0)); }
    g.fillStyle = '#050E22'; for (x = 0; x < 640; x += 2) g.fillRect(x, 292 - bed(x), 2, bed(x));
    g.fillStyle = '#0D2A48'; for (x = 0; x < 640; x += 2) if (K.hash(x, 77) > 0.45) g.fillRect(x, 292 - bed(x), 2, 2);
    g.fillStyle = '#03081A'; [[8, 30, 26], [596, 40, 34], [196, 16, 18], [500, 22, 16]].forEach(function (r) { for (x = 0; x < r[1]; x += 2) { var rh = Math.round(r[2] * Math.sin((x + 1) / r[1] * 3.14)); g.fillRect(r[0] + x, 292 - rh, 2, rh); } });
    /* our ship from the side, bow to the right (sprite rows are baked for the water line at SURF) */
    ship = K.sprite(340, 100, function (x, y) { var X = x + 20, Y = y - 12, top = X < 96 ? 24 : 36, bot = 82, W = 56; if (X > 318) top = 36 - Math.round((X - 318) * 0.22); if (X < 74) bot = 82 - Math.round(Math.pow((74 - X) / 44, 1.6) * 34); if (X > 282) bot = 82 - Math.round(Math.pow((X - 282) / 70, 2) * 50);
      if (X < 30 || X > 352 || Y < top || Y > bot) return null;
      var dxp, on = false; [112, 160, 208, 256].forEach(function (px) { dxp = (X - px) * (X - px) + (Y - 49) * (Y - 49); if (dxp < 7) on = 1; else if (dxp < 14) on = on || 2; }); if (Y < W - 2 && on === 1) return '#1A1024'; if (Y < W - 2 && on === 2) return '#FFC440';
      if (X < 96 && Y >= 29 && Y <= 33 && ((X - 40) % 14) < 8 && X > 40 && X < 90) return '#FFE89A';
      if (Y - top < 2) return '#F4C46A'; if (Y - top < 3) return '#B8762E'; if (Y >= 40 && Y <= 42 && Y < W) return '#FFC440'; if (Y === 43 && Y < W) return '#C8780E';
      var seam = (Y % 6) === 0, shade = (Math.floor(Y / 6) % 2); if (Y >= W) { if (Y > bot - 3) return '#1C2C46'; return seam ? '#22344E' : shade ? '#34506E' : '#2C4462'; } return seam ? '#5E2C12' : shade ? '#9A5226' : '#8A481F'; });
    function fish(c) { return K.sprite(11, 7, function (x, y) { var b = (x - 6) * (x - 6) / 16 + (y - 3) * (y - 3) / 6 < 1, tl = x < 3 && Math.abs(y - 3) <= x + 1; return b || tl ? (c ? (y < 3 ? '#FFE46A' : '#FFC21E') : '#0C2B50') : null; }, c ? '#8A4A08' : false); }
    fishS = fish(false); goldF = fish(true);
    weed = [0, 1].map(function (f) { return K.sprite(9, 30, function (x, y) { var c = 4 + Math.round(Math.sin(y / 5 + f * 1.6) * 2 * (1 - y / 30)); return Math.abs(x - c) <= (y > 22 ? 1 : 0.6) ? (y < 8 ? '#1E7A6A' : '#125A5A') : null; }, '#04101E'); });
    jelly = [0, 1].map(function (f) { return K.sprite(17, 24, function (x, y) { var dx = x - 8; if (y < 10) { var r = f ? 7.5 : 6.5; if (dx * dx / (r * r) + (y - 9) * (y - 9) / 64 <= 1) return y < 4 ? '#E8FFF9' : dx < -2 ? '#9CF6E8' : '#3CE0C4'; return null; } if (y < 23 && (Math.abs(dx) === 5 || Math.abs(dx) === 2 || dx === 0) && ((y + (f ? 1 : 0) + Math.abs(dx)) % 4 < 3)) return '#3CE0C4'; return null; }, '#06383A'); });
    buoyS = K.sprite(18, 30, function (x, y) { if (x >= 8 && x <= 9 && y < 12) return '#6A3A1A'; if (y >= 1 && y <= 7 && x >= 10 && x <= 16 - Math.abs(y - 4)) return '#FFE23C'; if (y >= 12 && y <= 27) { var ins = y < 14 ? 14 - y : y > 25 ? y - 25 : 0; if (x >= 2 + ins && x <= 15 - ins) return (y >= 17 && y <= 21) ? (x < 6 ? '#FFFFFF' : '#E8E0D0') : (x < 6 ? '#FF6A5A' : '#D8322E'); } return null; });
    shard = K.sprite(7, 7, function (x, y) { return Math.abs(x - 3) + Math.abs(y - 3) <= 3 ? (x + y < 5 ? '#FFFFFF' : '#A8E4FF') : null; }, '#2A5A9A');
  }

  /* ---------- small drawn parts ---------- */
  function chain(g, x0, y0, x1, y1, jit) { var d = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = Math.floor(d / 5); for (var i = 0; i < n; i++) { var u = i / n, x = Math.round(x0 + (x1 - x0) * u) + (jit && (i % 2) ? jit : 0), y = Math.round(y0 + (y1 - y0) * u), deep = y > SURF; g.fillStyle = INK; g.fillRect(x - 3, y, 6, 6); g.fillStyle = i % 2 ? (deep ? '#8AA6C8' : '#D8DCEC') : (deep ? '#5E7EA6' : '#A8AEC8'); if (i % 2) g.fillRect(x - 1, y + 1, 2, 4); else g.fillRect(x - 2, y + 1, 4, 4); } }
  function sling(g, x, yHook, w, yTop) { var n = Math.max(1, yTop - yHook); for (var i = 0; i < n; i += 2) { var u = i / n, dx = Math.round(u * w / 2 / 2) * 2; g.fillStyle = INK; g.fillRect(x - dx - 3, yHook + i, 4, 3); g.fillRect(x + dx - 1, yHook + i, 4, 3); g.fillStyle = '#E8C888'; g.fillRect(x - dx - 2, yHook + i, 2, 2); g.fillRect(x + dx, yHook + i, 2, 2); }
    g.fillStyle = INK; g.fillRect(x - 5, yHook - 6, 10, 8); g.fillStyle = '#FFC440'; g.fillRect(x - 4, yHook - 5, 8, 6); g.fillStyle = '#FFF0A8'; g.fillRect(x - 4, yHook - 5, 3, 2); }
  function beam(g, x, y, w, h, c) { g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = c || '#7A4420'; g.fillRect(x, y, w, h); g.fillStyle = '#A8642E'; g.fillRect(x, y, w, 1); }
  function drawShip(g, dy, crank) { g.save(); g.translate(0, OFF); g.drawImage(ship, 40, 26 + dy);
    beam(g, 216, -OFF, 6, 74 + OFF + dy, '#6A3A1A'); beam(g, 166, 8 + dy, 106, 4, '#6A3A1A'); g.fillStyle = INK; g.fillRect(171, 11 + dy, 96, 10); g.fillStyle = '#F4E6C8'; g.fillRect(172, 12 + dy, 94, 8); g.fillStyle = '#C8B48E'; for (var i = 0; i < 6; i++) g.fillRect(180 + i * 16, 12 + dy, 2, 8); g.fillStyle = '#FFFFFF'; g.fillRect(172, 12 + dy, 94, 2);
    beam(g, 368, 42 + dy, 5, 32); beam(g, 368, 38 + dy, 40, 5); beam(g, 373, 60 + dy, 4, 4); beam(g, 378, 54 + dy, 4, 4); beam(g, 383, 48 + dy, 4, 4);
    g.fillStyle = INK; g.fillRect(398, 36 + dy, 12, 12); g.fillStyle = '#FFC440'; g.fillRect(399, 37 + dy, 10, 10); g.fillStyle = '#8A4A08'; g.fillRect(402, 40 + dy, 4, 4);
    g.fillStyle = INK; g.fillRect(142, 58 + dy, 22, 16); g.fillStyle = '#8A90B0'; g.fillRect(143, 59 + dy, 20, 14); g.fillStyle = '#C8CCE0'; for (i = 0; i < 4; i++) g.fillRect(145 + i * 5, 59 + dy + ((i + crank) % 2), 2, 13);
    var ca = crank * 0.785, hx = Math.round(153 + Math.cos(ca) * 8), hy = Math.round(65 + dy + Math.sin(ca) * 8); g.fillStyle = INK; g.fillRect(Math.min(152, hx - 1), Math.min(64 + dy, hy - 1), Math.abs(hx - 152) + 4, Math.abs(hy - 64 - dy) + 4); g.fillStyle = '#FFC440'; g.fillRect(hx - 1, hy - 1, 4, 4); g.restore(); }
  /* the day numbers on the week plate: 5 x 7 pixel figures on the same art grid as everything else (no font text on the plate) */
  var DIG = ['..#...##....#....#....#....#...###.', '.###.#...#....#...#...#...#...#####', '####.....#....#.###.....#....#####.', '...#...##..#.#.#..#.#####...#....#.', '######....####.....#....##...#.###.', '.###.#....#....####.#...##...#.###.', '#####....#...#...#....#....#....#..'];
  function digit(g, n, x, y, col) { var m = DIG[n - 1]; g.fillStyle = col; for (var r = 0; r < 7; r++) for (var cc = 0; cc < 5; cc++) if (m[r * 5 + cc] === '#') g.fillRect(x + cc, y + r, 1, 1); }
  function bubbles(g, t, x, y, n, seed, spread) { for (var i = 0; i < n; i++) { var per = 2600 + K.hash(seed, i) * 2400, age = (t + K.hash(seed + 1, i) * per) % per, by = y - age * 0.045, bx = x + (K.hash(seed + 2, i) - 0.5) * spread + Math.round(Math.sin(age / 300 + i) * 2); if (by < SURF + 2) continue; var big = K.hash(seed + 3, i) > 0.6; g.fillStyle = 'rgba(210,246,255,.75)'; g.fillRect(Math.round(bx / 2) * 2, Math.round(by / 2) * 2, big ? 4 : 2, big ? 4 : 2); } }
  /* one arm of the Kraken: a thick tube from the sea bed to a tip, in the chest's own tentacle colours */
  function arm(g, bx, by, tx, ty, t, r0, seed) { var n = 44, P = [], i, mx = (bx + tx) / 2 + Math.sin(t / 700 + seed) * 22, my = (by + ty) / 2 + 10; for (i = 0; i <= n; i++) { var u = i / n, v = 1 - u, w = Math.sin(u * 5 + t / 380 + seed) * 7 * u * v * 2.4; P.push([v * v * bx + 2 * v * u * mx + u * u * tx + w, v * v * by + 2 * v * u * my + u * u * ty, r0 * v + 2.4 * u]); }
    P.forEach(function (p) { disc(g, p[0], p[1], p[2] + 1.2, '#1E0620'); }); P.forEach(function (p) { disc(g, p[0], p[1], p[2], '#A82A80'); }); P.forEach(function (p) { disc(g, p[0] + p[2] * 0.4, p[1] + p[2] * 0.3, p[2] * 0.55, '#6A1658'); }); P.forEach(function (p) { if (p[2] > 3) disc(g, p[0] - p[2] * 0.4, p[1] - p[2] * 0.3, Math.max(1, p[2] * 0.3), '#DC58A6'); });
    for (i = 3; i < n; i += 4) { g.fillStyle = '#FFA8D4'; g.fillRect(Math.round(P[i][0] + P[i][2] * 0.5), Math.round(P[i][1]), 2, 2); } }
  function eye(g, x, y, open, lookY, t) { if (open <= 0.16) return;   /* never a thin line: shut is gone */ var h = Math.max(1, Math.round(21 * open)), w = 50; K.glow(g, x, y, 100, 56, '255,210,60', 0.06 * open, 4); for (var dy = -h; dy <= h; dy++) { var hw = Math.round(w * Math.sqrt(Math.max(0, 1 - dy * dy / (h * h + 0.01)))); g.fillStyle = '#12040E'; g.fillRect(x - hw - 2, y + dy, hw * 2 + 4, 1); }
    for (dy = -h + 1; dy <= h - 1; dy++) { hw = Math.round((w - 2) * Math.sqrt(Math.max(0, 1 - dy * dy / ((h - 1) * (h - 1) + 0.01)))); g.fillStyle = Math.abs(dy) > h * 0.55 ? '#FF8A2A' : '#FFD23C'; g.fillRect(x - hw, y + dy, hw * 2, 1); }
    var ph = Math.min(h - 2, 16), py = y + Math.round(lookY * 3); g.fillStyle = '#12040E'; for (dy = -ph; dy <= ph; dy++) { hw = Math.round(6 * Math.sqrt(Math.max(0, 1 - dy * dy / (ph * ph + 0.01)))) + 1; g.fillRect(x - hw + Math.round(Math.sin(t / 900) * 2), py + dy, hw * 2, 1); } g.fillStyle = '#FFFFFF'; if (h > 6) g.fillRect(x - 18, y - Math.round(h * 0.5), 6, 4); }
  function bolt(g, x, seed) { var y = 0, cx = x; g.fillStyle = '#E4D8FF'; while (y < SURF - 4) { var nx = cx + Math.round((K.hash(seed, y) - 0.5) * 30), st = 10 + Math.round(K.hash(seed + 1, y) * 8); for (var i = 0; i < st; i += 2) { var xx = Math.round((cx + (nx - cx) * i / st) / 2) * 2; g.fillRect(xx - 3, y + i, 8, 2); } cx = nx; y += st; } }
  function splash(g, x, s, n, w, tall, coin) { if (s < 0 || s > 1300) return; for (var i = 0; i < n; i++) { var dir = (K.hash(i, 51) - 0.5) * 2, vx = dir * (0.05 + K.hash(i, 52) * 0.08), vy = -(0.16 + K.hash(i, 53) * (0.14 + tall * 0.06)), px = x + dir * w + vx * s, py = SURF + 4 + vy * s + 0.00042 * s * s; if (py > SURF + 8) continue; var sz = K.hash(i, 54) > 0.5 ? 4 : 2;
        if (coin && i % 3 === 0) g.drawImage(K.COIN, Math.round(px / 2) * 2, Math.round(py / 2) * 2); else { g.fillStyle = K.hash(i, 55) > 0.4 ? '#FFFFFF' : '#9EE6F4'; g.fillRect(Math.round(px / 2) * 2, Math.round(py / 2) * 2, sz, sz); } }
    if (tall > 1) { /* the column of water: three tones of foam cut in 2 px rows, a foam head, drops thrown off it */ var ch = Math.round(Math.sin(K.cl(s / 800) * 3.1416) * 24 * tall), bw = 12 + tall * 4, yy;
      for (yy = 0; yy < ch; yy += 2) { var cu = yy / ch, hw = Math.round((bw * (1 - Math.pow(cu, 1.6)) + 3 + Math.sin(yy * 0.9 + s / 90) * 2 + (K.hash(yy, 91) - 0.5) * 4) / 2) * 2, Y = SURF - yy; g.fillStyle = '#5EC4E0'; g.fillRect(x - hw - 2, Y, hw * 2 + 4, 2); if (hw > 2) { g.fillStyle = '#BFF0FA'; g.fillRect(x - hw + 2, Y, hw * 2 - 4, 2); } if (hw > 6) { g.fillStyle = '#FFFFFF'; g.fillRect(x - hw + 4, Y, hw, 2); } }
      if (ch > 6) for (i = 0; i < 7; i++) { var ca = i / 7 * 6.28 + s / 300; disc(g, x + Math.cos(ca) * bw * 0.5, SURF - ch + Math.sin(ca) * 4, 4 + (i % 3), i % 3 === 0 ? '#BFF0FA' : '#FFFFFF'); }
      for (i = 0; i < 18; i++) { var da = s - K.hash(i, 95) * 500; if (da < 0 || da > 800) continue; var px2 = x + (K.hash(i, 96) - 0.5) * 0.25 * da, py2 = SURF - ch * 0.9 - 0.08 * da + 0.0004 * da * da; if (py2 < SURF) { g.fillStyle = i % 2 ? '#FFFFFF' : '#9EE6F4'; g.fillRect(Math.round(px2 / 2) * 2, Math.round(py2 / 2) * 2, i % 3 ? 2 : 4, i % 3 ? 2 : 4); } } }
    var fw = Math.min(w * 1.6 + 20, w * 0.6 + s * 0.3), fa = 1 - K.cl((s - 500) / 600); g.fillStyle = 'rgba(255,255,255,' + fa + ')'; for (i = 0; i < 9; i++) { var fx = x - fw + i * fw / 4.5 + (i % 2) * 4; g.fillRect(Math.round(fx / 2) * 2, SURF - 2 - (i % 3) * 2, Math.max(6, Math.round(fw / 6 / 2) * 2), 4 + (i % 2) * 2); } }

  /* ---------- the words on the page ---------- */
  var el = {}, zones = [], tipT = 0;
  function tip(str, col) { if (!el.tip) return; el.tip.textContent = str; el.tip.style.display = ''; el.tip.style.color = col || '#FFFFFF'; clearTimeout(tipT); tipT = setTimeout(function () { if (el.tip) el.tip.style.display = 'none'; }, 2800); S.lastTip = str; }
  function sayPrize(d, lead) { return lead + ': ' + d.name + ' · ' + d.insideS + (d.extra ? ' · ' + K.CH[d.extra].s : '') + ' · +' + d.gems + ' GEMS'; }
  function build() { K.clearUI(); zones = []; var ui = K.ui, r = K.today(), n = K.tomorrow(), c = S.claimed, show = c ? n : r, week0 = S.total - (S.day - 1), tot = S.total + (c ? 1 : 0), i;
    K.txt(ui, 'DAY ' + S.day, { x: 44, y: 256, size: 72, col: '#FFE08A', st: 8 });
    var stn = S.streak + (c ? 1 : 0); el.streak = K.sticker(ui, c ? 'CLAIMED!' : (stn > 0 ? 'STREAK ' + stn + '!' : 'FIRST DAY!'), { x: 240, y: 268, size: 30, rot: -5, bg: c ? '#5CE06A' : '#FF4A8A', col: c ? '#06280E' : '#FFFFFF' });
    if (c) K.txt(ui, 'TOMORROW:', { x: 46, y: 326, size: 28, col: '#BFE8FF' });
    K.txt(ui, show.name + (c ? '' : '!'), { x: 44, y: c ? 354 : 330, size: 54, col: show.col, st: 7 });
    K.getLine(ui, show, { x: 46, y: c ? 412 : 390, size: 34, long: true });
    var fl = !c, two = false; if (fl) { var f = K.txt(ui, r.insideS, { x: 46, y: 430, size: 24, col: '#E8F4FF' }); if (r.insideS.length > 30) { f.style.whiteSpace = 'normal'; f.style.width = '380px'; f.style.fontSize = '22px'; f.style.lineHeight = '24px'; two = r.insideS.length > 34; } f.id = 'inside'; }   /* what the hoard holds (no weapons) */
    if (c) el.btn = K.button(ui, { x: 40, y: 460, w: 372, h: 84, label: 'BACK IN ' + back(), look: 'dull', size: 42 });
    else el.btn = K.button(ui, { x: 40, y: two ? 482 : 464, w: 372, h: two ? 94 : 104, label: 'HAUL IT UP!', look: 'lime', go: true, size: 60, onClick: claim });
    el.btn.id = 'claim'; el.backTxt = c ? back() : null;
    el.tip = K.txt(ui, '', { x: 640, y: 214, size: 26, align: 'c', st: 5 }); el.tip.style.display = 'none'; el.tip.id = 'tip';
    if (ALT) { /* the other take: the rest of the week heaped on the sea bed, the month as pips in the sky */
      K.txt(ui, 'DAY ' + (S.total + 1) + ' OF 30', { x: 860, y: 14, size: 28, col: '#FFE08A' });
      altRow().forEach(function (o) { K.sticker(ui, o.i === S.day % 7 && !c ? 'TOMORROW' : 'DAY ' + (o.i + 1), { x: o.x * 2 - 40, y: 498 - (o.k % 2) * 8, size: 22, rot: o.k % 2 ? 3 : -3, bg: o.i === S.day % 7 && !c ? '#FFE23C' : '#FFFFFF', col: '#1A1430' }); zones.push({ id: 'day' + (o.i + 1), x0: o.x - 40, y0: 210, x1: o.x + 40, y1: 290, tap: (function (d, i) { return function () { tip(sayPrize(d, 'DAY ' + (i + 1)), d.col); }; })(o.d, o.i) }); });
    } else {
      for (i = 0; i < 7; i++) { var d = K.reward(i, week0 + i), done = i + 1 < S.day || (c && i + 1 === S.day);
        zones.push({ id: 'week' + (i + 1), x0: 424 + i * 30, y0: 4, x1: 454 + i * 30, y1: 44, tap: (function (d, i, done) { return function () { tip(sayPrize(d, 'DAY ' + (i + 1)) + (done ? ' · CLAIMED' : ''), d.col); }; })(d, i, done) }); }
      var bx = c ? K.reward((S.day + 1) % 7, S.total + 2) : n; K.sticker(ui, c ? 'DAY ' + bx.day : 'TOMORROW', { x: BX * 2 + 8, y: BY * 2 + 10, size: 24, rot: -4, bg: '#FFE23C' });
      zones.push({ id: 'buoy', x0: BX - 50, y0: SURF - 10, x1: BX + 50, y1: BY + 6, tap: function () { tip(sayPrize(bx, c ? 'DAY ' + bx.day : 'TOMORROW'), bx.col); } });
      if (c) K.sticker(ui, 'TOMORROW', { x: 560, y: 246, size: 34, rot: -6, bg: '#FFE23C' });
      if (r.chest !== 'kraken' || c) { K.sticker(ui, 'DAY 30', { x: KR[0] * 2 + 70, y: 414, size: 24, rot: -4, bg: '#F06AC0', col: '#2A0624' }); zones.push({ id: 'kraken', x0: KR[0] - 74, y0: 200, x1: KR[0] + 74, y1: 292, tap: function () { tip("DAY 30: KRAKEN'S CHEST · " + K.line(K.HOARD.kraken, true), '#F06AC0'); } }); }
      if (tot % 30 < 15) { K.sticker(ui, 'DAY 15', { x: DS[0] * 2 - 96, y: 410, size: 24, rot: 4, bg: '#3CE0C4', col: '#04282A' }); zones.push({ id: 'deep', x0: DS[0] - 48, y0: 204, x1: DS[0] + 48, y1: 292, tap: function () { tip('DAY 15: DEEP-SEA CHEST · ' + K.line(K.HOARD.deepsea, true), '#3CE0C4'); } }); }
    }
    var tp = todayPos(show); zones.push({ id: 'today', x0: tp[0] - 50, y0: tp[1] - 90, x1: tp[0] + 50, y1: tp[1] + 4, tap: function () { if (!S.claimed) claim(); else tip(sayPrize(n, 'TOMORROW'), n.col); } });
    zones.push({ id: 'captain', x0: CAP - 18, y0: 12, x1: CAP + 18, y1: DECK, tap: function () { S.cheer = performance.now(); tip(S.claimed ? 'SEE YOU TOMORROW, CAPTAIN!' : 'MISS A DAY: ONE SAVE A WEEK KEEPS YOUR WEEK'); } });
    if (SHELL.dev) { var x = 430; [['DAY -', -1], ['DAY +', 1], ['KRAKEN', 'k'], ['DEEP', 'd'], ['UNCLAIM', 0]].forEach(function (b) { K.button(ui, { x: x, y: 540, w: 150, h: 44, label: b[0], look: 'gold', size: 24, onClick: function () { var d = S.day, tt = S.total; if (b[1] === 'k') tt = 29; else if (b[1] === 'd') tt = 14; else if (b[1]) { d = (d - 1 + b[1] + 7) % 7 + 1; tt = d - 1; } location.search = '?dev=1&fresh=1&day=' + d + '&total=' + tt; } }).classList.add('my-test'); x += 158; }); }
  }
  function altRow() { var out = [], c = S.claimed, week0 = S.total - (S.day - 1), list = []; for (var i = 0; i < 7; i++) if (i + 1 > S.day) list.push(i); var n = list.length, x0 = 250, x1 = 590, step = n > 1 ? Math.min(90, (x1 - x0) / (n - 1)) : 0; list.forEach(function (i, k) { out.push({ i: i, k: k, x: Math.round(x0 + 40 + k * step - (n > 4 ? 40 : 0)), d: K.reward(i, week0 + i) }); }); return out; }

  /* ---------- the film: one segment per prize hauled (day 15 has two) ---------- */
  var t0 = -1, frozen = null, segs = [], tAmb0 = performance.now(), payEl = null, coinsDone = false;
  function tcNow() { return frozen !== null ? frozen : S.phase !== 'claim' ? -1 : performance.now() - t0; }
  function plan(list) { var t = 0; list.forEach(function (s) { var k = KIND[kindOf(s.r)]; s.k = k; s.t0 = t; s.tA = t + k.a; s.tSurf = s.tA + k.r; s.tUp = s.tSurf + 420; s.tSw = s.tUp + 620; s.hit = s.tSw + 110; s.out = s.hit + k.hold; s.end = s.out + 560; t = s.end + 150; }); return list; }
  function claim() { if (S.claimed || S.phase !== 'main') return false; var r = K.today(), P = window.PLAYER; S.phase = 'claim'; t0 = performance.now(); coinsDone = false; S.r = r;
    segs = [{ r: r, from: todayPos(r) }]; if (r.extra) { var c = K.CH[r.extra]; segs.push({ r: { chest: r.extra, name: c.n, col: c.c, inside: r.extraInside, tier: c.tier, extra2: true }, from: DS }); } plan(segs);
    /* paid at the tap: nothing is lost if the page closes mid-film */
    var got = {}; P.items = P.items || {}; r.items.forEach(function (it) { var id = K.itemId(it); if (!id) return; got[id] = (got[id] || 0) + (it.n || 1); P.items[id] = (+P.items[id] || 0) + (it.n || 1); }); try { P.changed('items'); } catch (e) { }
    S.paid = { day: r.day, coins: r.coins, gems: r.gems, chest: r.chest || null, luck: r.luck || null, extra: r.extra || null, items: got };
    if (!OVER && !q.fresh) { var D = P.daily; D.streak = (D.streak || 0) + 1; D.total = (D.total || 0) + 1; D.last = Date.now(); } try { P.changed('daily'); } catch (e) { }
    K.ui.style.pointerEvents = 'none'; return true; }
  function payCoins() { if (coinsDone) return; coinsDone = true; var r = S.r; try { if (frozen !== null || q.still) { PLAYER.beli += r.coins; PLAYER.gems += r.gems; PLAYER.changed('beli'); } else { if (r.coins > 0) SHELL.coins(LAND * 2, DECK * 2, r.coins, 'beli', { n: 8 + 3 * r.tier }); SHELL.coins(LAND * 2 + 40, DECK * 2, r.gems, 'gems', { n: 5 }); } } catch (e) { PLAYER.beli += r.coins; PLAYER.gems += r.gems; } }
  function end() { if (S.phase !== 'claim') return; payCoins(); S.phase = 'after'; S.claimed = true; t0 = -1; frozen = null; K.pay.innerHTML = ''; payEl = null; K.ui.style.opacity = 1; K.ui.style.pointerEvents = ''; K.cvEl.style.transform = ''; build(); }   /* 289: nothing waits in the fight any more (a hoard is paid at once), so no FIGHT badge */
  /* where the prize is at film time tc: { x, y, ph: 'a'|'r'|'up'|'sw'|'drop'|'deck'|'out', u, held } */
  function riseE(kind, u) { if (kind === 'ruby') return u < 0.4 ? 0.42 * K.ease(u / 0.4) : u < 0.55 ? 0.42 - 0.06 * Math.sin((u - 0.4) / 0.15 * 3.1416) : 0.42 + 0.58 * Math.pow((u - 0.55) / 0.45, 1.6);
    if (kind === 'kraken') { /* up, PULLED BACK, up further, PULLED BACK, held, then it tears free */ if (u < 0.16) return 0.26 * K.ease(u / 0.16); if (u < 0.26) return 0.26 - 0.2 * K.ease((u - 0.16) / 0.1); if (u < 0.44) return 0.06 + 0.46 * K.ease((u - 0.26) / 0.18); if (u < 0.56) return 0.52 - 0.34 * K.ease((u - 0.44) / 0.12); if (u < 0.8) return 0.18 + 0.05 * Math.sin((u - 0.56) / 0.24 * 12.56); return 0.18 + 0.82 * Math.pow((u - 0.8) / 0.2, 2.2); }
    if (kind === 'diamond') return u < 0.82 ? 0.9 * K.ease(u / 0.82) : u < 0.9 ? 0.9 : 0.9 + 0.1 * (u - 0.9) / 0.1;      /* it knocks on the ice from below, then breaks through */
    return u * u; }
  function grabbed(u) { return (u > 0.12 && u < 0.27) || (u > 0.4 && u < 0.8); }
  function posOf(s, tc) { var H = K.prizeH(s.r), kind = kindOf(s.r), topY = SURF + 24, x = s.from[0], y = s.from[1], ph, u = 0;
    if (tc < s.tA) { ph = 'a'; u = (tc - s.t0) / s.k.a; y += Math.round(Math.sin(u * 3.1416) * 3); }
    else if (tc < s.tSurf) { ph = 'r'; u = (tc - s.tA) / s.k.r; var e = riseE(kind, u); y = Math.round(s.from[1] + (topY - s.from[1]) * e); x = Math.round(s.from[0] + (CX - s.from[0]) * K.ease(Math.min(1, e * 1.5))); }
    else if (tc < s.tUp) { ph = 'up'; u = (tc - s.tSurf) / 420; x = CX; y = Math.round(topY + (DECK - 14 - topY) * K.ease(u)); }
    else if (tc < s.tSw) { ph = 'sw'; u = (tc - s.tUp) / 620; x = Math.round(CX + (LAND - CX) * K.ease(u)); y = DECK - 14 - Math.round(Math.sin(u * 3.1416) * 6); }
    else if (tc < s.hit) { ph = 'drop'; u = (tc - s.tSw) / 110; x = LAND; y = Math.round(DECK - 14 + 14 * u * u); }
    else if (tc < s.out) { ph = 'deck'; x = LAND; y = DECK; }
    else { ph = 'out'; u = K.ease((tc - s.out) / 520); var to = s.r.chest ? [55, 330] : [CAP, DECK - 30]; x = Math.round(LAND + (to[0] - LAND) * u); y = Math.round(DECK + (to[1] - DECK) * u - Math.sin(u * 3.1416) * 40); }
    return { x: x, y: y, ph: ph, u: u, H: H, kind: kind }; }

  function draw(g, t, tc) {
    var c = S.claimed, r = K.today(), nx = K.tomorrow(), i, seg = null, p = null, kind = null, k = null;
    if (tc >= 0) { for (i = 0; i < segs.length; i++) if (tc >= segs[i].t0) seg = segs[i]; p = posOf(seg, tc); kind = p.kind; k = seg.k; }
    var s = seg ? tc - seg.hit : -1, sSurf = seg ? tc - seg.tSurf : -1, rising = seg && (p.ph === 'a' || p.ph === 'r'), under = seg && tc < seg.tSurf + 200;
    var shipDy = Math.floor(t / 900) % 2, crank = Math.floor(t / 600) % 8, capAnim = 'idle', dark = 0, storm = 0, yank = false;
    if (seg) { crank = rising || p.ph === 'up' ? Math.floor(tc / 80) % 8 : crank; if (p.ph === 'r') shipDy = 1 + Math.min(k.dip, 2);
      if (kind === 'kraken') { var ku = p.ph === 'r' ? p.u : p.ph === 'a' ? 0 : 1; yank = p.ph === 'r' && ((ku > 0.16 && ku < 0.26) || (ku > 0.44 && ku < 0.56)); if (yank) { shipDy = k.dip + (Math.floor(tc / 50) % 2); capAnim = 'stagger'; } storm = p.ph === 'a' ? K.cl(p.u * 1.5) : tc < seg.hit ? 1 : 1 - K.cl(s / 900); dark = p.ph === 'a' ? K.cl(p.u) * 0.55 : under ? 0.55 : 0.55 * (1 - K.cl((tc - seg.tSurf - 200) / 500)); }
      if (kind === 'deepsea') dark = p.ph === 'a' ? K.cl(p.u * 1.3) * 0.6 : under ? 0.6 : 0.6 * (1 - K.cl((tc - seg.tSurf - 200) / 500));
      if (s >= 0 && s < 260) shipDy = 1 + Math.round(k.dip * (1 - s / 260)); if (p.ph === 'deck') capAnim = 'victory'; }
    if (S.cheer && performance.now() - S.cheer < 1200) capAnim = 'victory';
    g.drawImage(bg, 0, 0);
    /* the KRAKEN'S day: the sky goes to storm, two filled bolts */
    if (storm > 0) { g.fillStyle = 'rgba(22,10,44,' + (storm * 0.72) + ')'; g.fillRect(0, 0, 640, SURF); if (seg && p.ph === 'r') { [[0.17, 120, 3], [0.45, 500, 9], [0.8, 300, 5]].forEach(function (b) { var bt = (p.u - b[0]) * k.r; if (bt >= 0 && bt < 180) { g.fillStyle = 'rgba(150,120,255,' + (0.3 * (1 - bt / 180)) + ')'; g.fillRect(0, 0, 640, SURF); bolt(g, b[1], b[2]); } }); } }
    g.fillStyle = '#E8FFF9'; for (i = 0; i < 26; i++) { var gx = (i * 53 + Math.floor(t / 700 + i) % 3 * 6) % 640; g.fillRect(gx, SURF + (i % 3) * 4, 10 + (i % 4) * 4, 2); }
    [[30, 0], [228, 1], [612, 0], [492, 1], [176, 0]].forEach(function (w, j) { g.drawImage(weed[(Math.floor(t / 800) + w[1]) % 2], w[0], 252 + (j % 2) * 6); });
    for (i = 0; i < 5; i++) { var per = 26000 + i * 7000, fu = ((t + i * 9000) % per) / per, fx = Math.round((i % 2 ? 1 - fu : fu) * 700 - 30), fy = 124 + i * 30 + Math.round(Math.sin(t / 900 + i) * 3); g.save(); if (i % 2) { g.translate(fx + 11, fy); g.scale(-1, 1); g.drawImage(fishS, 0, 0); } else g.drawImage(fishS, fx, fy); g.restore(); }
    var tot = S.total + (c ? 1 : 0), hauling = seg ? seg.r.chest : null, show = c ? nx : r, sp = todayPos(show), krToday = !c && r.chest === 'kraken';
    if (ALT) { var row = altRow(); for (i = row.length - 1; i >= 0; i--) { var o = row[i]; K.prize(g, o.d, o.x, 284 - (i % 2) * 4, { dim: ['#081C3A', Math.min(0.5, 0.12 + i * 0.09)] }); }
      for (i = 0; i < 30; i++) { var X = 426 + i * 7, dn = i < tot; g.fillStyle = INK; g.fillRect(X, 26, 6, 12); g.fillStyle = dn ? '#FFC440' : i === tot && !c ? '#C8FF5A' : i === 14 ? '#3CE0C4' : i === 29 ? '#F06AC0' : '#2A2450'; g.fillRect(X + 1, 27, 4, 10); } }
    else {
      /* the month's two far prizes on the sea bed */
      if (tot % 30 < 15 && hauling !== 'deepsea' && !(S.phase === 'claim' && S.r.extra && tc > segs[1].t0)) K.prize(g, { chest: 'deepsea' }, DS[0], DS[1], { dim: ['#081C3A', 0.4] });
      if (!krToday && hauling !== 'kraken') { K.glow(g, KR[0], 250, 96, 44, '240,106,192', Math.floor(t / 500) % 2 ? 0.09 : 0.07, 4); K.prize(g, { chest: 'kraken' }, KR[0], KR[1], { dim: ['#081C3A', 0.34] }); K.orbit(g, KR[0], 246, 70, 28, t * 0.6, 4, '#F06AC0'); }
      /* tomorrow's prize under its marker buoy (after the claim: the day after) */
      var bx = c ? K.reward((S.day + 1) % 7, S.total + 2) : nx, bob = Math.floor(t / 700) % 2; g.drawImage(buoyS, BX - 9, SURF - 24 + bob); g.fillStyle = INK; g.fillRect(BX - 2, SURF + 5, 4, BY - K.prizeH(bx) - SURF - 10); g.fillStyle = '#E8C888'; g.fillRect(BX - 1, SURF + 5, 2, BY - K.prizeH(bx) - SURF - 10);
      sling(g, BX, BY - K.prizeH(bx) - 6, K.prizeW(bx) - 14, BY - K.prizeH(bx) + 4); K.prize(g, bx, BX, BY, { dim: ['#175284', 0.22] });
      /* the week on a plate in the sky */
      g.fillStyle = INK; g.fillRect(420, 2, 218, 44); g.fillStyle = '#FFC440'; g.fillRect(422, 4, 214, 40); g.fillStyle = '#101838'; g.fillRect(424, 6, 210, 36); var week0 = S.total - (S.day - 1);
      for (i = 0; i < 7; i++) { var wx = 424 + i * 30, d = K.reward(i, week0 + i), done = i + 1 < S.day || (c && i + 1 === S.day), now = i + 1 === S.day && !c; if (now) { g.fillStyle = Math.floor(t / 400) % 2 ? '#C8FF5A' : '#4CCB18'; g.fillRect(wx, 6, 30, 36); g.fillStyle = '#16305A'; g.fillRect(wx + 2, 8, 26, 32); } else if (i % 2) { g.fillStyle = '#16204A'; g.fillRect(wx, 6, 30, 36); }
        g.save(); if (done) g.globalAlpha = 0.4; g.drawImage(K.mini(d), wx + 6, 8); g.restore(); if (done) g.drawImage(K.TICK, wx + 8, 10); digit(g, i + 1, wx + 12, 30, now ? '#C8FF5A' : done ? '#8A96C8' : '#FFFFFF'); } }
    /* the lights go out under water (DEEP-SEA, KRAKEN'S); what glows is drawn after this */
    if (dark > 0) { g.fillStyle = 'rgba(2,5,18,' + dark + ')'; g.fillRect(0, SURF, 640, 292 - SURF); }
    if (seg && kind === 'kraken' && tc < seg.tSurf + 900) { var ku2 = p.ph === 'a' ? 0 : p.ph === 'r' ? p.u : 1, op = p.ph === 'a' ? K.cl(p.u * 2 - 0.8) : ku2 < 0.8 ? 1 : Math.max(0, 1 - (ku2 - 0.8) * 8); eye(g, 150, 196, op * (ku2 > 0.56 && ku2 < 0.8 ? 0.55 + 0.45 * Math.abs(Math.sin(tc / 200)) : 1), (p.y - 200) / 100, t); }
    /* the pay-off dims the sea and lifts wedges of light behind the deck */
    var dimA = seg && tc >= seg.tSw ? K.cl((tc - seg.tSw) / 200) * (tc > seg.out ? 1 - K.cl((tc - seg.out) / 400) : 1) : 0, col = seg ? seg.r.col : '#FFFFFF', tier = seg ? seg.r.tier : 0;
    K.ui.style.opacity = seg ? Math.max(0, 1 - K.cl(tc / 300)) : 1;
    if (dimA > 0) { g.fillStyle = 'rgba(6,5,18,' + (dimA * 0.3) + ')'; g.fillRect(0, 0, 640, SURF); g.fillStyle = 'rgba(6,5,18,' + (dimA * 0.8) + ')'; g.fillRect(0, SURF, 640, 292 - SURF); }
    if (seg && s >= 0 && tc < seg.out + 200) { var ra = K.cl(s / 160) * (1 - K.cl((tc - seg.out) / 200)), Hh = p.H; K.rays(g, LAND, DECK - Hh / 2, t / 2600, col, ra * 0.55, 9 + tier * 2, 30, 420); K.rays(g, LAND, DECK - Hh / 2, -t / 1900 + 1, '#FFFFFF', ra * 0.18, 7 + tier, 30, 220 + tier * 30); }
    drawShip(g, shipDy, crank);
    if (me) PEOPLE.draw(g, me, CAP, DECK + shipDy, { size: 'stage', anim: capAnim, tick: Math.floor(t / 100), k: 1 });
    /* the Kraken's arms: they wave on the sea bed, GRAB the chest while it is pulled back, and fall away when it tears free */
    if (seg && kind === 'kraken' && tc < seg.tSurf + 700) { var ku3 = p.ph === 'a' ? 0 : p.ph === 'r' ? p.u : 1, gr = p.ph === 'r' && grabbed(ku3), rel = ku3 >= 0.8 ? K.cl((ku3 - 0.8) * 6 + (tc - seg.tSurf > 0 ? 1 : 0)) : 0, rise0 = p.ph === 'a' ? K.cl(p.u * 1.4) : 1;
      [[300, 300, -36, 0.5], [520, 300, 36, 2.1], [236, 300, -70, 3.3], [590, 300, 80, 4.6]].forEach(function (A, j) { var restX = A[0] + A[2] * 0.3 + Math.sin(t / 600 + A[3]) * 14, restY = 292 - (70 + j * 12) * rise0 * (1 - rel * 0.7), tx = restX, ty = restY; if (gr && j < 2) { tx = p.x + (j ? 34 : -34); ty = p.y - 30; } else if (j < 2 && p.ph === 'r' && ku3 < 0.8) { tx = restX + (p.x + (j ? 40 : -40) - restX) * 0.6; ty = restY + (p.y - 10 - restY) * 0.6; } arm(g, A[0], A[1], tx, ty, t, 13 - j * 1.5, A[3]); }); }
    /* today's prize: at rest on its hook, or in the film */
    if (!seg) { if (!ALT || true) { var hTop = sp[1] - K.prizeH(show); chain(g, CX, 48 + OFF + shipDy, CX, hTop - 14, 0); sling(g, CX, hTop - 12, K.prizeW(show) - 14, hTop + 6);
        if (!c) K.glow(g, sp[0], sp[1] - K.prizeH(show) / 2, K.prizeW(show) * 1.15, K.prizeH(show) * 1.2, '255,246,176', 0.075, 5);
        K.prize(g, show, sp[0], sp[1] + (c || krToday ? 0 : Math.round(Math.sin(t / 700))), { dim: c ? ['#175284', 0.26] : null, glow: !c && Math.floor(t / 450) % 2 ? '#FFFFFF' : !c ? '#FFF6B0' : null });
        if (!c) { K.orbit(g, sp[0], sp[1] - K.prizeH(show) / 2, K.prizeW(show) * 0.72, K.prizeH(show) * 0.6, t, 8, show.col); bubbles(g, t, sp[0], sp[1] - K.prizeH(show), 7, 5, K.prizeW(show)); } } }
    else { var hTop2 = p.y - p.H, R = seg.r, W = K.prizeW(R), jit = rising ? (Math.floor(tc / 45) % 2 ? 1 : -1) : 0, gap = p.ph === 'a' ? (p.u > 0.5 ? 1 : 0) : p.ph === 'deck' ? 0 : 1, sq = 0;
      if (p.ph !== 'out' && p.ph !== 'deck' && p.ph !== 'drop') { chain(g, CX, 48 + OFF + shipDy, p.x, hTop2 - 14, jit); sling(g, p.x, hTop2 - 12, W - 14, hTop2 + 6); } else chain(g, CX, 48 + OFF + shipDy, CX, 64 + OFF, 0);
      /* behind the prize, by kind */
      if (rising || p.ph === 'up') {
        if (kind === 'ruby') { var beat = Math.abs(Math.sin(tc / 260)); K.glow(g, p.x, p.y - p.H / 2, 110 + beat * 30, 80 + beat * 20, '255,46,99', 0.07 + beat * 0.05, 5); if (p.ph === 'a') for (i = 0; i < 3; i++) { var rs = (tc - seg.t0) - i * 280; if (rs > 0 && rs < 420) K.ring(g, p.x, p.y - p.H / 2, 30 + rs * 0.2, '#FF5A78', 4); } }
        if (kind === 'deepsea') { K.glow(g, p.x, p.y - p.H / 2, 120, 90, '25,211,197', 0.1, 5); for (i = 0; i < 34; i++) { var a = t / 500 + i * 0.7, rr = 40 + (i * 13 % 50); K.star(g, p.x + Math.cos(a) * rr, p.y - p.H / 2 + Math.sin(a * 1.3) * rr * 0.6 + (i % 5) * 6, i % 4 === 0 ? 1 : 0, i % 2 ? '#3CE0C4' : '#E8FFF9'); } [[-70, 10, 0], [66, -14, 1], [-40, 60, 1]].forEach(function (j) { g.drawImage(jelly[(Math.floor(t / 400) + j[2]) % 2], p.x + j[0] - 8, Math.max(SURF + 4, p.y - p.H / 2 + j[1] + Math.round(Math.sin(t / 500 + j[0]) * 4))); }); }
        if (kind === 'kraken') K.glow(g, p.x, p.y - p.H / 2, 120, 80, '240,106,192', 0.1, 5);
        if (kind === 'diamond') { K.glow(g, p.x, p.y - p.H / 2, 130, 90, '200,240,255', 0.09, 5); for (i = 0; i < 26; i++) { var born = seg.tA + K.hash(i, 71) * k.r, age = tc - born; if (age < 0 || age > 1100) continue; var e0 = riseE(kind, (born - seg.tA) / k.r), y0 = seg.from[1] + (SURF + 24 - seg.from[1]) * e0; g.drawImage(shard, Math.round(p.x + (K.hash(i, 72) - 0.5) * W * 1.5) - 3, Math.round(y0 - p.H * K.hash(i, 73) + age * 0.012)); } }
        if (kind === 'gold') { K.glow(g, p.x, p.y - p.H / 2, 110, 80, '255,210,60', 0.09, 5); for (i = 0; i < 30; i++) { born = seg.tA + K.hash(i, 71) * k.r; age = tc - born; if (age < 0 || age > 1400) continue; e0 = riseE(kind, (born - seg.tA) / k.r); y0 = seg.from[1] + (SURF + 24 - seg.from[1]) * e0; var cy = y0 - 6 + age * 0.05; if (cy < 286 && cy > SURF + 4) g.drawImage(K.COIN, Math.round(p.x + (K.hash(i, 72) - 0.5) * W + Math.sin(age / 200 + i) * 3) - 4, Math.round(cy)); } }
        if (kind === 'luck') { K.glow(g, p.x, p.y - p.H / 2, 100, 80, '200,255,90', 0.09, 5); }
        if (kind === 'regular') K.glow(g, p.x, p.y - p.H / 2, 90, 70, '255,246,176', 0.07, 4); }
      /* bubbles on the way up */
      if (rising) { g.fillStyle = '#E8FFF9'; for (i = 0; i < 20 + tier * 6; i++) { born = seg.tA + K.hash(i, 41) * k.r; age = tc - born; if (age < 0 || age > 900) continue; e0 = riseE(kind, (born - seg.tA) / k.r); y0 = seg.from[1] + (SURF + 24 - seg.from[1]) * e0; var bxx = p.x + (K.hash(i, 42) - 0.5) * W * 1.3, byy = y0 + 4 + age * 0.02, sz = K.hash(i, 43) > 0.6 ? 4 : 2; if (byy > SURF + 2 && byy < 290) g.fillRect(Math.round(bxx / 2) * 2, Math.round(byy / 2) * 2, sz, sz); } }
      if (kind === 'diamond' && tc > seg.tA + k.r * 0.5 && sSurf < 0) { /* ice closes the surface over it */ var iu = K.cl((tc - seg.tA - k.r * 0.5) / (k.r * 0.3)), iw = Math.round(70 * iu); g.fillStyle = '#2A5A9A'; g.fillRect(CX - iw - 2, SURF - 4, iw * 2 + 4, 10); g.fillStyle = '#E8F8FF'; g.fillRect(CX - iw, SURF - 2, iw * 2, 6); g.fillStyle = '#A8E4FF'; for (i = -iw; i < iw; i += 14) g.fillRect(CX + i, SURF + 2, 8, 2); if (p.u > 0.82) { g.fillStyle = '#2A5A9A'; for (i = 0; i < 5; i++) g.fillRect(CX - 30 + i * 14 + (Math.floor(tc / 60) % 2) * 2, SURF - 2, 2, 6); } }
      if (s >= 0 && s < 180) sq = 0.22 * (1 - s / 180) * Math.cos(s / 30);
      var py = p.y + (p.ph === 'deck' ? shipDy : 0);
      K.prize(g, R, p.x, py, { gap: gap, gapCol: col, sy: Math.min(1.03, 1 - sq), sx: 1 + sq * 0.6, glow: (s >= 0 && s < 140) || (rising && Math.floor(tc / 300) % 2) ? '#FFFFFF' : null });
      if (kind === 'luck' && (rising || p.ph === 'up')) for (i = 0; i < 8; i++) { var fa = t / 300 + i * 0.785, fxx = p.x + Math.cos(fa) * 44, fyy = p.y - p.H / 2 + Math.sin(fa) * 26; if (fyy < SURF + 4) continue; g.save(); if (Math.sin(fa) > 0) { g.translate(Math.round(fxx) + 11, Math.round(fyy)); g.scale(-1, 1); g.drawImage(goldF, 0, 0); } else g.drawImage(goldF, Math.round(fxx), Math.round(fyy)); g.restore(); }
      /* the surface: every kind breaks it its own way */
      if (sSurf > -120) { var ss = sSurf + 120; splash(g, CX, ss, k.n, W / 2 + 8, kind === 'ruby' ? 2 : kind === 'kraken' ? 3 : kind === 'deepsea' ? 1.5 : 1, kind === 'gold');
        if (kind === 'diamond') for (i = 0; i < 22; i++) { var dvx = (K.hash(i, 81) - 0.5) * 0.5, dvy = -0.2 - K.hash(i, 82) * 0.22, sx2 = CX + dvx * ss, sy2 = SURF + dvy * ss + 0.0005 * ss * ss; if (sy2 < SURF + 6 && ss < 1200) g.drawImage(shard, Math.round(sx2) - 3, Math.round(sy2) - 3); }
        if (kind === 'deepsea') for (i = 0; i < 18; i++) { dvx = (K.hash(i, 81) - 0.5) * 0.4; dvy = -0.16 - K.hash(i, 82) * 0.2; sy2 = SURF + dvy * ss + 0.0004 * ss * ss; if (sy2 < SURF + 6 && ss < 1200) K.star(g, CX + dvx * ss, sy2, 1, '#3CE0C4'); }
        if (kind === 'kraken' && ss > 500 && ss < 1700) { /* one arm slaps the water after it */ var au = (ss - 500) / 1200; arm(g, 470, SURF + 30, 470 + 30 * Math.sin(au * 3.14), SURF + 10 - Math.sin(au * 3.1416) * 60, t, 7, 1.3); splash(g, 470, ss - 1300, 30, 20, 1, false); } }
      /* the slam on our deck */
      if (s >= 0 && s < 520) for (i = 0; i <= Math.min(3, 1 + (tier >> 1)); i++) { var rs2 = s - i * 90; if (rs2 > 0 && rs2 < 430) K.ring(g, LAND, DECK - 2, 30 + rs2 * (0.5 + tier * 0.07), rs2 < 220 ? '#FFFFFF' : col, 4); }
      if (s >= 0 && s < 600) { g.fillStyle = '#F4E6C8'; for (i = 0; i < 12 + tier * 4; i++) { var dir = i % 2 ? 1 : -1, spd = 0.06 + K.hash(i, 5) * 0.16, dx = LAND + dir * (W * 0.4 + s * spd), dy = DECK - 2 - Math.sin(Math.min(1, s / 500) * 3.14) * (4 + K.hash(i, 9) * 12); if (K.hash(i, 2) * 600 > s) g.fillRect(Math.round(dx / 2) * 2, Math.round(dy / 2) * 2, s < 300 ? 4 : 2, s < 300 ? 4 : 2); } }
      if ((tier >= 3 || kind === 'gold') && s >= 0 && tc < seg.out + 300) for (i = 0; i < (kind === 'gold' ? 14 : 16 + tier * 10); i++) { var bn = K.hash(i, 11) * (k.hold - 700), ag = s - bn; if (ag < 0 || ag > 1600) continue; var vx = (K.hash(i, 3) - 0.5) * 0.36, vy = -0.3 - K.hash(i, 4) * 0.2, cyy = DECK - p.H * 0.6 + vy * ag + 0.00042 * ag * ag; if (cyy < 288) g.drawImage(K.COIN, Math.round((LAND + vx * ag) / 2) * 2, Math.round(cyy / 2) * 2); }
      if (s >= 300 && tc < seg.out) K.orbit(g, LAND, DECK - p.H / 2, W * 0.72, p.H * 0.6, t, 6 + tier * 2, col);
      if (s >= 0 && s < 260) { g.fillStyle = col; g.globalAlpha = (1 - s / 260) * Math.min(0.6, 0.3 + 0.06 * tier); g.fillRect(0, 0, 640, 292); g.globalAlpha = 1; }
      var sh = 0; if (s >= 0 && s < 420) sh = Math.round(k.shake * Math.exp(-s / 160)); else if (yank) sh = 2; else if (sSurf > -60 && sSurf < 300) sh = Math.round(k.shake * 0.5 * Math.exp(-(sSurf + 60) / 150)); else if (kind === 'ruby' && rising) sh = Math.floor(tc / 70) % 2;
      K.cvEl.style.transform = sh ? 'translate(' + ((Math.floor(tc / 34) % 2 ? 1 : -1) * sh * 2) + 'px,' + ((Math.floor(tc / 46) % 2 ? 1 : -1) * sh * 2) + 'px)' : '';
      words(seg, tc, s);
      if (seg === segs[0] && s >= 1100) payCoins();
      if (tc >= segs[segs.length - 1].end && frozen === null) end(); }
    if (el.backTxt && !q.still) { var b = back(); if (b !== el.backTxt) { el.backTxt = b; el.btn.setLabel('BACK IN ' + b); } }
  }
  /* the words of the pay-off, under the ship: the NAME (a LUCK number climbs to its true value first), what is certain inside, what you got, where it went */
  function words(seg, tc, s) { var R = seg.r; if (!payEl || payEl.seg !== seg) { K.pay.innerHTML = ''; payEl = { seg: seg }; payEl.name = K.txt(K.pay, R.name + '!', { x: 640, y: 272, size: 88, col: R.col, align: 'c', st: 10, sh: 6 });
      if (R.inside) { var L = R.inside.length; payEl.floor = K.txt(K.pay, R.inside, { x: 640, y: 364, size: L > 70 ? 24 : L > 46 ? 30 : 36, align: 'c', col: '#E8F4FF' }); }   /* what the hoard holds: no weapons (DECISIONS 287) */
      if (!R.extra2) payEl.get = K.getLine(K.pay, R, { x: 640, y: 422, size: 46, align: 'c', long: true, ik: 4 });
      payEl.where = K.txt(K.pay, R.chest ? 'ALL OF IT IS IN YOUR HOLD NOW' : 'IT STARTS WHEN YOU FIGHT', { x: 640, y: 488, size: 28, col: '#D8DCF0', align: 'c' }); ['name', 'floor', 'get', 'where'].forEach(function (n) { if (payEl[n]) payEl[n].style.display = 'none'; }); }
    function show(e, on, pop) { if (!e) return; var was = e.style.display !== 'none'; e.style.display = on ? '' : 'none'; if (on && !was && pop) { e.classList.remove('kpop'); void e.offsetWidth; e.classList.add('kpop'); } }
    var live = tc < seg.out, n0 = 60;
    if (R.luck) { /* the number goes up and up, and stops on the true value */ var cu = K.cl((s - 60) / 800), v = 1 + (R.luck - 1) * cu, txt = cu < 1 ? 'LUCK x' + (Math.round(v * 20) / 20).toFixed(2) : R.name + '!'; if (payEl.name.textContent !== txt) { payEl.name.textContent = txt; if (cu >= 1) { payEl.name.classList.remove('kpop'); void payEl.name.offsetWidth; payEl.name.classList.add('kpop'); } } n0 = 60; }
    var d0 = R.luck ? 900 : 0; show(payEl.name, s >= n0 && live, true); show(payEl.floor, s >= 700 + d0 && live, true); show(payEl.get, s >= 1000 + d0 && live, true); show(payEl.where, s >= 1400 + d0 && live, false); }

  function tap(ev) { var b = K.cvEl.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 640, y = (ev.clientY - b.top) / b.height * 292;
    if (S.phase === 'claim') { /* skip after one second: straight to the slam of the prize that is on its way */ var tc = tcNow(), seg = null; segs.forEach(function (s) { if (tc >= s.t0) seg = s; }); if (frozen === null && tc - seg.t0 > 1000 && tc < seg.tSw) t0 -= (seg.tSw - tc); return; }
    for (var i = zones.length - 1; i >= 0; i--) { var z = zones[i]; if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) { z.tap(); return; } } }

  window.PAGE_DAILY = { test: { state: function () { return { day: S.day, total: S.total, streak: S.streak, claimed: S.claimed, phase: S.phase, paid: S.paid, beli: PLAYER.beli, gems: PLAYER.gems, items: PLAYER.items || {}, tc: tcNow(), tip: S.lastTip || '', alt: ALT, daily: PLAYER.daily }; },
      film: function () { return segs.map(function (s) { return { kind: kindOf(s.r), t0: s.t0, tA: s.tA, tSurf: s.tSurf, tSw: s.tSw, hit: s.hit, out: s.out, end: s.end }; }); }, plan: function (day, total) { return plan([{ r: K.reward(day - 1, total), from: [CX, TY] }])[0]; },
      zones: function () { return zones.map(function (z) { return { id: z.id, x: 60 * 0 + (z.x0 + z.x1), y: (z.y0 + z.y1) + 60, }; }); },
      seek: function (ms) { if (S.phase === 'main') claim(); frozen = ms; }, claim: claim, end: end, KIND: KIND } };

  K.boot(function (g) { bake(); try { me = PEOPLE.avatar(); } catch (e) { me = null; } initState(); build(); K.cvEl.style.cursor = 'pointer'; K.cvEl.parentNode.addEventListener('click', tap);
    function frame() { var t = q.still ? 4000 : performance.now() - tAmb0; try { draw(g, t, S.phase === 'claim' ? tcNow() : -1); } catch (e) { console.error(e && e.stack || e); } requestAnimationFrame(frame); } requestAnimationFrame(frame); window.READY = true; }, { persist: !q.fresh && !OVER });
})();
