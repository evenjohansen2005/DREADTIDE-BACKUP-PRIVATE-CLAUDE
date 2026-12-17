/* THE QUEST BOARD of the Fishing page (owner, 2026-12-14: "A bounty / quest board. I like quest board. Make it so you have to open it atleast,
   so it doesnt cover alot of the page when not open.").
   One file, no dependencies: window.QUESTS = { init(api), event(name, data), open(host), close(), claimable() } plus the test hooks at the bottom.
   Closed, this module draws NOTHING (the page shows its own small QUESTS button with claimable() as the badge). Every selector starts with .qb- .
   The design came from lab/quests/ (variants.png: six boards, the pick and why in NOTES.md).

   WHAT IS ON THE BOARD
   - 3 QUICK papers. Claim one and it is torn off and a new one is pinned at once. No timers, nothing runs out.
   - 1 CAPTAIN'S ORDER: longer, and its reward is SEALED (wax). Breaking the seal is the reveal.
   - THE STAMP CARD: every claim is a stamp (an order is two, the first claim of a day is doubled); five stamps open a chest. A new card starts
     with one stamp already on it. Nothing is ever lost by staying away (no streak that breaks).
   - Surprises: about 1 claim in 6 is LUCKY (paid double, not announced); about 1 new paper in 8 is GOLDEN (pays x3; one is certain within 10).
   - SWAPS: tear a paper down for another one. One to start, one more with every chest, at most 3.
   Quests only ask for what the reached zones allow. ALL NUMBERS ARE PLACEHOLDERS (the knobs are in K below). */
(function () {
  'use strict';
  var api = null, sv = null, host = null, root = null, board = null, fx = null, timers = [], raf = 0, show = null, swapMode = false, styled = false, cache = {}, parts = [], last = 0, purseShown = 0, dirty = false, ate = 0;

  // ===================== KNOBS (placeholders: the economy is not designed) =====================
  var K = {
    scale: function (r) { return 1 + .25 * r; },          /* every pearl reward is multiplied by this (r = deepest zone reached) */
    lucky: 1 / 6,                                         /* the chance that a quick claim pays double */
    gold: 1 / 8, goldPity: 10, goldMult: 3,               /* a golden paper */
    stamps: 5, chestPearls: 200, chestBait: .35,          /* the stamp card */
    swapsStart: 1, swapsMax: 3,
    bait: 'lucky', baitName: 'LUCKY BAIT',                /* the bait id handed to onReward({ bait }) */
    heavy: [1, 2, 4, 8, 15, 25, 40, 60, 80, 100],         /* "land one over X kg", by deepest zone reached */
    haul: 40                                              /* "land X kg in all" = haul * (reached + 1) */
  };
  // =============================================================================================

  function R() { return api && api.rnd ? api.rnd() : Math.random(); }
  function ri(a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function r5(n) { return Math.max(5, Math.round(n / 5) * 5); }
  function reached() { var r = api ? (typeof api.reached === 'function' ? api.reached() : api.reached) : 0; return Math.max(0, Math.min((api && api.ZONE ? api.ZONE.length : 10) - 1, r | 0)); }
  function zn(z) { var n = api.ZONE[z] ? api.ZONE[z].n : 'SEA'; return /^THE /.test(n) ? n : 'THE ' + n; }
  function tierChip(t) { var T = api.TIER[t] || { n: '?', c: '#fff' }; return '<span class="qb-chip" style="color:' + T.c + '">' + T.n + '</span>'; }
  function fmt(n) { return api && api.fmt ? api.fmt(n) : String(n); }
  function snd(n, v, p) { try { if (api && api.snd) api.snd(n, v === undefined ? 1 : v, p === undefined ? 1 : p); } catch (e) { } }
  function now() { return api && api.now ? api.now() : Date.now(); }
  function fish(d) { return d && (d.kind === 'fish' || d.kind === undefined); }

  // ===================== THE QUEST TEMPLATES =====================
  // k: 'q' quick, 'o' captain's order. ok(r): may it be asked with r = deepest zone reached. make(r) -> the quest's own fields (need, z, tier, kg).
  // a(q), b(q): the two lines on the paper. ev(name, d, q) -> how much this event adds. base: pearls before K.scale (quick papers only).
  var T = {
    fishZone: { k: 'q', ic: 'fish', base: 30, ok: function () { return true; }, make: function (r) { return { need: ri(4, 6), z: ri(0, r) }; }, a: function (q) { return 'CATCH ' + q.need + ' FISH'; }, b: function (q) { return 'IN ' + zn(q.z); }, ev: function (n, d, q) { return n === 'catch' && fish(d) && d.zone === q.z ? 1 : 0; } },
    pop: { k: 'q', ic: 'bubble', base: 25, ok: function () { return true; }, make: function () { return { need: ri(8, 12) }; }, a: function (q) { return 'POP ' + q.need + ' BUBBLES'; }, b: function () { return 'ANY COLOUR'; }, ev: function (n) { return n === 'bubble' ? 1 : 0; } },
    goldb: { k: 'q', ic: 'goldb', base: 40, ok: function () { return true; }, make: function () { return { need: 1 }; }, a: function () { return 'POP A GOLD BUBBLE'; }, b: function () { return 'OR A RAINBOW ONE'; }, ev: function (n, d) { return n === 'bubble' && d && d.k >= 1 ? 1 : 0; } },
    sweep: { k: 'q', ic: 'bubble', base: 40, ok: function () { return true; }, make: function () { return { need: 1 }; }, a: function () { return 'CLEAN SWEEP'; }, b: function () { return 'POP EVERY BUBBLE OF ONE CAST'; }, ev: function (n) { return n === 'sweep' ? 1 : 0; } },
    great: { k: 'q', ic: 'star', base: 30, ok: function () { return true; }, make: function () { return { need: ri(3, 4) }; }, a: function (q) { return q.need + ' GREAT HOOKS'; }, b: function () { return 'OR BETTER'; }, ev: function (n, d) { return n === 'grade' && d && d.g >= 2 ? 1 : 0; } },
    hold: { k: 'q', ic: 'dive', base: 40, ok: function () { return api.ZONE.length > 1; }, make: function () { return { need: 2 }; }, a: function () { return 'DIVE AND HOLD ON'; }, b: function (q) { return q.need + ' TIMES'; }, ev: function (n, d) { return n === 'dive' && d && d.held ? 1 : 0; } },
    heavy: { k: 'q', ic: 'weight', base: 35, ok: function () { return true; }, make: function (r) { return { need: 1, kg: K.heavy[Math.min(r, K.heavy.length - 1)] }; }, a: function () { return 'LAND A BIG ONE'; }, b: function (q) { return 'OVER ' + q.kg + ' KG'; }, ev: function (n, d, q) { return n === 'catch' && fish(d) && d.kg >= q.kg ? 1 : 0; } },
    kinds: { k: 'q', ic: 'fish', base: 35, ok: function () { return true; }, make: function () { return { need: ri(3, 4), seen: [] }; }, a: function (q) { return q.need + ' DIFFERENT KINDS'; }, b: function () { return 'OF FISH'; }, ev: function (n, d, q) { if (n !== 'catch' || !fish(d) || q.seen.indexOf(d.id) >= 0) return 0; q.seen.push(d.id); return 1; } },
    junk: { k: 'q', ic: 'boot', base: 30, ok: function () { return true; }, make: function () { return { need: 1 }; }, a: function () { return 'THE COOK WANTS A BOOT'; }, b: function () { return 'FISH UP ANY JUNK'; }, ev: function (n, d) { return n === 'catch' && d && d.kind === 'junk' ? 1 : 0; } },
    tier: { k: 'q', ic: 'hook', base: 35, ok: function () { return api.TIER.length > 1; }, make: function (r) { var t = ri(1, Math.min(r + 1, 2, api.TIER.length - 1)); return { need: t === 1 ? 2 : 1, tier: t }; }, a: function (q) { return 'CATCH ' + (q.need > 1 ? q.need : 'A') + ' ' + tierChip(q.tier); }, b: function () { return 'OR BETTER'; }, ev: function (n, d, q) { return n === 'catch' && fish(d) && d.tier >= q.tier ? 1 : 0; } },
    // ---- captain's orders
    deep: { k: 'o', ic: 'fish', ok: function () { return true; }, make: function (r) { return { need: ri(15, 20), z: r }; }, a: function (q) { return 'CATCH ' + q.need + ' FISH'; }, b: function (q) { return 'IN ' + zn(q.z); }, ev: function (n, d, q) { return n === 'catch' && fish(d) && d.zone === q.z ? 1 : 0; } },
    haul: { k: 'o', ic: 'weight', ok: function () { return true; }, make: function (r) { return { need: K.haul * (r + 1) }; }, a: function (q) { return 'LAND ' + q.need + ' KG'; }, b: function () { return 'OF FISH, IN ALL'; }, ev: function (n, d) { return n === 'catch' && fish(d) ? Math.max(0, +d.kg || 0) : 0; } },
    newlog: { k: 'o', ic: 'book', ok: function () { return sv.dry < 30; }, make: function () { return { need: 2 }; }, a: function (q) { return q.need + ' NEW KINDS'; }, b: function () { return 'FOR THE LOG'; }, ev: function (n, d) { return n === 'catch' && d && d.first ? 1 : 0; } },
    finish: { k: 'o', ic: 'gem', ok: function () { return true; }, make: function () { return { need: 1 }; }, a: function () { return 'A FISH WITH A FINISH'; }, b: function () { return 'GOLD, DIAMOND ...'; }, ev: function (n, d) { return n === 'catch' && d && d.v > 0 ? 1 : 0; } },
    zones3: { k: 'o', ic: 'dive', ok: function (r) { return r >= 2; }, make: function () { return { need: 3, seen: [] }; }, a: function () { return 'FISH 3 ZONES'; }, b: function () { return 'A CATCH IN EACH'; }, ev: function (n, d, q) { if (n !== 'catch' || !fish(d) || q.seen.indexOf(d.zone) >= 0) return 0; q.seen.push(d.zone); return 1; } },
    frontier: { k: 'o', ic: 'map', ok: function (r) { return r < api.ZONE.length - 1; }, make: function () { return { need: 1 }; }, a: function () { return 'REACH A NEW ZONE'; }, b: function () { return 'DEEPER THAN EVER'; }, ev: function (n, d) { return n === 'zone' && d && d.first ? 1 : 0; } },
    perfect3: { k: 'o', ic: 'star', ok: function () { return true; }, make: function () { return { need: 3 }; }, a: function () { return '3 PERFECT HOOKS'; }, b: function () { return 'OR MYTHICAL'; }, ev: function (n, d) { return n === 'grade' && d && d.g >= 4 ? 1 : 0; } },
    prize: { k: 'o', ic: 'hook', ok: function () { return api.TIER.length > 2; }, make: function (r) { return { need: 2, tier: Math.min(r + 1, 4, api.TIER.length - 1) }; }, a: function (q) { return 'CATCH ' + q.need + ' ' + tierChip(q.tier); }, b: function () { return 'OR BETTER'; }, ev: function (n, d, q) { return n === 'catch' && fish(d) && d.tier >= q.tier ? 1 : 0; } }
  };
  // ================================================================

  // ---------- the state (all of it lives in api.save)
  function fresh() { sv.v = 1; sv.quick = []; sv.order = null; sv.stamps = 1; sv.swaps = K.swapsStart; sv.claims = 0; sv.sinceGold = 0; sv.day = -1; sv.total = 0; sv.dry = 0; sv.n = 0; }
  function used() { var u = {}; (sv.quick || []).forEach(function (q) { if (q) u[q.t] = 1; }); if (sv.order) u[sv.order.t] = 1; return u; }
  function make(kind, not, gold) {
    var r = reached(), u = used(), ids = Object.keys(T).filter(function (id) { return T[id].k === kind && T[id].ok(r) && !u[id] && id !== not; }), id, q, f;
    if (!ids.length) ids = Object.keys(T).filter(function (id) { return T[id].k === kind && T[id].ok(r); });
    id = ids[Math.floor(R() * ids.length)]; f = T[id].make(r); q = { id: ++sv.n, t: id, need: f.need, have: 0 };
    if (f.z !== undefined) q.z = f.z; if (f.tier !== undefined) q.tier = f.tier; if (f.kg !== undefined) q.kg = f.kg; if (f.seen) q.seen = [];
    if (kind === 'o') q.order = 1; else { if (gold) q.gold = 1; q.rw = r5(T[id].base * K.scale(r)) * (gold ? K.goldMult : 1); }
    if (q.need >= 5 && !q.seen) q.have = kind === 'o' ? Math.ceil(q.need * .15) : 1;            /* a head start: a bar never starts empty */
    return q;
  }
  function refill(i, not) { var g = false; sv.sinceGold++; if (sv.sinceGold >= K.goldPity || R() < K.gold) { g = true; sv.sinceGold = 0; } sv.quick[i] = make('q', not, g); }
  function ensure() {
    if (!sv.v || !sv.quick) fresh();
    for (var i = 0; i < 3; i++) if (!sv.quick[i] || !T[sv.quick[i].t]) sv.quick[i] = make('q');
    if (!sv.order || !T[sv.order.t]) sv.order = make('o');
  }
  function all() { return sv.quick.concat([sv.order]); }
  function isDone(q) { return q && q.have >= q.need; }
  function count() { if (!sv) return 0; var n = 0; all().forEach(function (q) { if (isDone(q)) n++; }); if (sv.stamps >= K.stamps) n++; return n; }
  function changed() { try { if (api && api.onChange) api.onChange(); } catch (e) { } }
  function sealed() {                                                        /* what is under the wax */
    var s = K.scale(reached()), r = R();
    if (r < .55) return pearls(r5(ri(150, 250) * s));
    if (r < .80) return pearls(r5(ri(300, 450) * s), 'A FAT PURSE!');
    if (r < .93) { var p = r5(100 * s); return { pearls: p, bait: K.bait, text: K.baitName + ' + ' + fmt(p) + ' PEARLS', head: 'RARE BAIT!', big: 1 }; }
    var j = r5(1000 * s); return { pearls: j, beli: 100000 * (reached() + 1), text: '+' + fmt(j) + ' PEARLS AND A SACK OF BELI', head: 'JACKPOT!', big: 2 };
  }
  function bal() { try { if (api && api.pearls) return api.pearls(); } catch (e) { } return sv.total; }      /* exit gate (player 6): the purse showed what the board had paid (0 while holding 8 pearls). It shows the player's balance when the page gives one (api.pearls) */
  function pearls(n, head) { return { pearls: n, text: '+' + fmt(n) + ' PEARLS', head: head || '', big: head ? 1 : 0 }; }
  function pay(rw) { var o = { text: rw.text }; if (rw.pearls) { o.pearls = rw.pearls; sv.total += rw.pearls; } if (rw.beli) o.beli = rw.beli; if (rw.bait) o.bait = rw.bait; try { if (api.onReward) api.onReward(o); } catch (e) { } }
  function stamp(n) { var d = Math.floor(now() / 864e5), dbl = d !== sv.day; sv.day = d; n = n * (dbl ? 2 : 1); sv.stamps += n; return { n: n, dbl: dbl }; }
  function today() { return Math.floor(now() / 864e5) !== sv.day; }

  // ---------- pictures (pixel art made here: no image files)
  function rng(seed) { var s = (seed | 0) || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function url(key, w, h, draw) { if (cache[key]) return cache[key]; var c = cv(w, h), x = c.getContext('2d'); draw(x, function (a, b, ww, hh, q) { x.fillStyle = q; x.fillRect(a, b, ww, hh); }); return (cache[key] = 'url(' + c.toDataURL() + ')'); }
  var PAL = { k: '#2A1A0C', w: '#FFFFFF', c: '#D8F4FF', b: '#9FE6FF', B: '#5FB4DC', y: '#FFD24A', Y: '#FFF2A8', o: '#E0902A', O: '#A85E14', r: '#B3402A', R: '#7A2415', g: '#B4BCCB', G: '#6C7488', n: '#8A5A2E', N: '#5A3618', t: '#3FB8A8', T: '#1F7F78', p: '#F3E2B3', d: '#FFE9B8' };
  var ICON = {
    fish: ['....kkkk....k.', '..kkooookk.kok', '.kooooooookook', 'kowkooooooookk', 'koooooooyyookk', '.kooyyyyyykook', '..kkyyyykk.kok', '....kkkk....k.'],
    bubble: ['...kkkk...', '.kkbbbbkk.', '.kbwwbbbk.', 'kbwwbbbbbk', 'kbwbbbbbbk', 'kbbbbbbbbk', 'kbbbbbbBbk', '.kbbbbBBk.', '.kkbbbbkk.', '...kkkk...'],
    goldb: ['...kkkk...', '.kkyyyykk.', '.kywwyyyk.', 'kywwyyyyyk', 'kywyyyyyyk', 'kyyyyyyyyk', 'kyyyyyyoyk', '.kyyyyook.', '.kkyyyykk.', '...kkkk...'],
    hook: ['....kk....', '...kggk...', '...kggk...', '....kk....', '...kgk....', '...kgk....', '...kgk..k.', '...kgk.kgk', '...kgk.kgk', '...kggkggk', '....kgggk.', '.....kkk..'],
    star: ['.....k.....', '....kyk....', '....kyk....', 'kkkkyyykkkk', 'kyyyYYyyyyk', '.kyyYyyyyk.', '..kyyyyyk..', '..kyyyyyk..', '.kyyykyyyk.', '.kyyk.kyyk.', '.kkk...kkk.'],
    dive: ['...kkkk...', '...kttk...', '...kttk...', '...kttk...', '...kttk...', 'kkkkttkkkk', 'kttttttttk', '.kttttttk.', '..kttttk..', '...kttk...', '....kk....'],
    weight: ['....kkkk....', '...kk..kk...', '...kk..kk...', '..kkkkkkkk..', '..kggggggk..', '.kgggwwgggk.', '.kggggggggk.', 'kggggggggggk', 'kgGGGGGGGGgk', 'kkkkkkkkkkkk'],
    boot: ['..kkkkk....', '..knnnk....', '..kNNNk....', '..knnnk....', '..knnnk....', '..knnnkkk..', '..knnnnnnk.', '.kknnnnnnnk', 'kNNNNNNNNNk', 'kkkkkkkkkkk'],
    book: ['.kkkkk.kkkkk.', 'kwwwwwkwwwwwk', 'kwkkkwkwkkkwk', 'kwwwwwkwwwwwk', 'kwkkkwkwkkkwk', 'kwwwwwkwwwwwk', 'kwwwwwkwwwwwk', 'knnnnnknnnnnk', '.kkkkkkkkkkk.'],
    chest: ['.kkkkkkkkkkk.', 'knnnnnnnnnnnk', 'knynnnnnnnynk', 'kkkkkkkkkkkkk', 'kNyNNkYkNNyNk', 'kNyNNkykNNyNk', 'kNyNNNkNNNyNk', 'kNyNNNNNNNyNk', 'kkkkkkkkkkkkk'],
    chestOpen: ['.kkkkkkkkkkk.', 'knynnnnnnnynk', 'kkkkkkkkkkkkk', 'kyYyyYyyYyyYk', 'kkkkkkkkkkkkk', 'kNyNNkYkNNyNk', 'kNyNNkykNNyNk', 'kNyNNNkNNNyNk', 'kNyNNNNNNNyNk', 'kkkkkkkkkkkkk'],
    gem: ['...kkkkk...', '..kwwbbbk..', '.kwwbbbbBk.', 'kwbbbbbbBBk', 'kkkkkkkkkkk', 'kbbbbbbBBBk', '.kbbbbBBBk.', '..kbbbBBk..', '...kbBBk...', '....kBk....', '.....k.....'],
    pearl: ['..kkkk..', '.kwwcck.', 'kwwcccck', 'kwccccck', 'kcccccBk', 'kccccBBk', '.kccBBk.', '..kkkk..'],
    pin: ['.kkk.', 'kywyk', 'kyyyk', 'kyoyk', '.kkk.', '..g..', '..g..'],
    seal: ['...kkkkkk...', '.kkrrrrrrkk.', '.krrRrrRrrk.', 'krrrRRRRrrrk', 'krrRrRRrRrrk', 'krrrRRRRrrrk', 'krrrrRRrrrrk', 'krrRrrrrRrrk', '.krrRRRRrrk.', '.kkrrrrrrkk.', '...kkkkkk...'],
    map: ['kkkkkkkkkkkk', 'kppppppppppk', 'kpkkppppprpk', 'kpppkppprprk', 'kpppppkpprpk', 'kppkppppkppk', 'kppppppppppk', 'kkkkkkkkkkkk'],
    swap: ['...kkkk....', '..kddddk.k.', '.kdk..kdkdk', '.kk...kdddk', '......kkkkk', 'kkkkk......', 'kdddk...kk.', 'kdkdk..kdk.', '.k.kddddk..', '....kkkk...']
  };
  function iconCv(name) { var rows = ICON[name] || ICON.star, h = rows.length, w = 0, c, x, i, j; rows.forEach(function (r) { w = Math.max(w, r.length); }); c = cv(w, h); x = c.getContext('2d'); for (j = 0; j < h; j++) for (i = 0; i < rows[j].length; i++) { var q = PAL[rows[j][i]]; if (q) { x.fillStyle = q; x.fillRect(i, j, 1, 1); } } return c; }
  function icon(name, k, css) { var c = iconCv(name); c.className = 'qb-cv'; c.style.cssText = 'width:' + c.width * k + 'px;height:' + c.height * k + 'px;' + (css || ''); return c; }
  // the board: planks, grain, knots, nails, a heavy beam around. w, h in art pixels (shown 4 times larger)
  function wood(w, h) {
    return url('wood' + w + 'x' + h, w, h, function (x, r) {
      var Q = rng(77), y, i, ph = 21, cols = ['#8A5A2E', '#7C4F29', '#93602F', '#84552B'];
      r(0, 0, w, h, '#1A0E06');
      for (y = 5, i = 0; y < h - 5; y += ph, i++) {
        var hh = Math.min(ph, h - 5 - y), n, j; r(5, y, w - 10, hh, cols[i % 4]); r(5, y, w - 10, 1, '#A8733E'); r(5, y + hh - 1, w - 10, 1, '#3A2413');
        n = 9 + Math.floor(Q() * 6); for (j = 0; j < n; j++) { var gx = 6 + Math.floor(Q() * (w - 40)), gy = y + 2 + Math.floor(Q() * (hh - 4)), gl = 6 + Math.floor(Q() * 22); r(gx, gy, gl, 1, '#6B4322'); if (Q() < .3) r(gx + 2, gy + 1, Math.max(2, gl - 6), 1, '#6B4322'); }
        if (Q() < .7) { var kx = 20 + Math.floor(Q() * (w - 50)), ky = y + 6 + Math.floor(Q() * (hh - 12)); r(kx, ky, 5, 3, '#5A3618'); r(kx + 1, ky + 1, 3, 1, '#3A2413'); r(kx - 1, ky + 1, 1, 1, '#6B4322'); r(kx + 5, ky + 1, 1, 1, '#6B4322'); }
        var sx = 30 + Math.floor(Q() * (w - 60)); r(sx, y, 1, hh, '#3A2413'); r(sx - 3, y + 3, 1, 1, '#1A0E06'); r(sx + 3, y + hh - 5, 1, 1, '#1A0E06');
      }
      r(1, 1, w - 2, 4, '#5A3618'); r(1, h - 5, w - 2, 4, '#4A2C13'); r(1, 1, 4, h - 2, '#5A3618'); r(w - 5, 1, 4, h - 2, '#4A2C13');
      r(1, 1, w - 2, 1, '#A8733E'); r(1, 1, 1, h - 2, '#A8733E'); r(5, 5, w - 10, 1, '#1A0E06'); r(5, h - 6, w - 10, 1, '#1A0E06'); r(5, 5, 1, h - 10, '#1A0E06'); r(w - 6, 5, 1, h - 10, '#1A0E06');
      [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]].forEach(function (p) { r(p[0], p[1], 2, 2, '#C9CFDA'); r(p[0] + 1, p[1] + 1, 1, 1, '#6C7488'); });
    });
  }
  // a paper: w, h in art pixels; tone 'plain' | 'gold' | 'order' | 'card'. The picture has 2 art pixels of shadow on the right and below.
  var TONE = { plain: ['#F3E2B3', '#DCC48C', '#C9AE74', '#FFF3D0'], gold: ['#FFE27A', '#F2B93A', '#D99A1C', '#FFF8CC'], order: ['#F6ECD2', '#DDCBA0', '#C4AE7C', '#FFFBEA'], card: ['#E4D2A4', '#CDB67E', '#B89E66', '#F3E2B3'] };
  function paper(w, h, tone, seed) {
    return url(['paper', w, h, tone, seed].join(), w + 2, h + 2, function (x, r) {
      var Q = rng(seed * 31 + 7), C = TONE[tone] || TONE.plain, i, b = [], d = 1;
      for (i = 0; i < w; i++) { if (Q() < .35) d += Q() < .5 ? -1 : 1; d = Math.max(0, Math.min(2, d)); b[i] = h - 1 - d; }
      for (i = 0; i < w; i++) r(i + 2, 2, 1, b[i] + 1, 'rgba(10,5,0,.45)');
      for (i = 0; i < w; i++) { r(i, 0, 1, b[i] + 1, '#2A1A0C'); if (i > 0 && i < w - 1) { r(i, 1, 1, b[i] - 1, C[0]); r(i, b[i] - 1, 1, 1, C[1]); } }
      r(1, 1, w - 2, 1, C[3]); r(w - 2, 2, 1, h - 6, C[1]);
      for (i = 0; i < Math.floor(w * h / 260); i++) r(2 + Math.floor(Q() * (w - 5)), 3 + Math.floor(Q() * (h - 9)), 1 + Math.floor(Q() * 2), 1, C[1]);
      if (tone === 'gold') { for (i = 0; i < 10; i++) { var gx = 3 + Math.floor(Q() * (w - 8)), gy = 4 + Math.floor(Q() * (h - 10)); r(gx - 1, gy, 3, 1, '#FFF8CC'); r(gx, gy - 1, 1, 3, '#FFF8CC'); r(gx, gy, 1, 1, '#FFFFFF'); } r(1, 1, w - 2, 1, '#FFFFFF'); r(1, 2, 1, h - 6, '#FFF8CC'); }
      if (tone === 'order') { r(1, 2, w - 2, 1, '#2A1A0C'); r(1, 3, w - 2, 9, '#1B2A5A'); r(1, 3, w - 2, 1, '#34488C'); r(1, 12, w - 2, 1, '#2A1A0C'); }
      else { x.clearRect(w - 4, 0, 6, 1); x.clearRect(w - 3, 1, 5, 1); x.clearRect(w - 2, 2, 4, 1); x.clearRect(w - 1, 3, 3, 1); for (i = 0; i < 5; i++) r(w - 5 + i, i, 1, 1, '#2A1A0C'); r(w - 5, 1, 1, 4, '#2A1A0C'); r(w - 5, 4, 4, 1, '#2A1A0C'); r(w - 4, 2, 1, 2, C[2]); r(w - 3, 3, 1, 1, C[2]); }
    });
  }
  function frame(o) { return url(['fr', o.line, o.hi, o.face, o.lo].join(), 16, 16, function (x, r) { var n = 16, X, Y; for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var m = Math.min(X, n - 1 - X) + Math.min(Y, n - 1 - Y); if (m < 2) continue; var e = X === 0 || Y === 0 || X === n - 1 || Y === n - 1 || (m === 2 && (X < 2 || X > n - 3)); r(X, Y, 1, 1, e ? o.line : Y <= 2 ? o.hi : Y >= n - 4 ? o.lo : o.face); } }); }
  var F_GO = { line: '#0B2E2A', hi: '#B8FFF2', face: '#2FB5AD', lo: '#1F7F78' }, F_X = { line: '#2A0A06', hi: '#F0907A', face: '#B3402A', lo: '#7A2415' }, F_NAVY = { line: '#05070F', hi: '#34488C', face: '#1B2A5A', lo: '#0A1024' }, F_OFF = { line: '#1A0E06', hi: '#8A7458', face: '#5E4C36', lo: '#3A2D1E' };

  // ---------- small helpers
  function el(cls, css, html) { var d = document.createElement('div'); d.className = cls || ''; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function btn(fr, css, html, sz) { var d = el('qb-btn qb-tap', css + ';border-image-source:' + frame(fr)), i = el('qb-c', 'position:absolute;inset:-12px;font-size:' + (sz || 34) + 'px;color:#fff;gap:10px;white-space:nowrap', html); d.appendChild(i); d.inn = i; return d; }
  function later(ms, fn) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #2A1A0C,-3px 0 #2A1A0C,0 3px #2A1A0C,0 -3px #2A1A0C,3px 3px #2A1A0C,-3px 3px #2A1A0C,3px -3px #2A1A0C,-3px -3px #2A1A0C,0 6px #2A1A0C,3px 6px #2A1A0C,-3px 6px #2A1A0C';
    var s = document.createElement('style'); s.id = 'qb-style'; s.textContent = [
      ".qb-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#2A1A0C;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.78);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".qb-root *{box-sizing:border-box}.qb-cv{image-rendering:pixelated;display:block;flex:none}.qb-a{position:absolute}.qb-px{image-rendering:pixelated}",
      ".qb-c{display:flex;align-items:center;justify-content:center}.qb-tap{cursor:pointer}.qb-ol{text-shadow:" + OL + "}",
      ".qb-board{position:absolute;left:40px;top:20px;width:1200px;height:680px;image-rendering:pixelated;animation:qb-in .2s steps(5) 1 both}",
      ".qb-btn{position:absolute;border:12px solid transparent;border-image-slice:4 fill;border-image-width:12px;image-rendering:pixelated}",
      ".qb-paper{position:absolute;image-rendering:pixelated;background-size:100% 100%}",
      ".qb-bar{height:20px;background:#2A1A0C;padding:4px}.qb-bar i{display:block;height:100%;background:#2FB5AD}",
      ".qb-chip{background:#2A1A0C;padding:0 8px 2px}",
      ".qb-band{position:absolute;left:4px;bottom:20px;height:68px;background:#1B2A5A;border-top:4px solid #2A1A0C;border-bottom:4px solid #2A1A0C;gap:10px;font-size:52px;color:#D8F4FF;white-space:nowrap}",
      ".qb-pulse{animation:qb-pulse .8s steps(4) infinite}.qb-bob{animation:qb-bob .6s steps(2) infinite}.qb-wig{animation:qb-wig .4s steps(8) 1}",
      ".qb-shake{animation:qb-shake .2s steps(4) 1}.qb-quake{animation:qb-quake .5s steps(10) 1}.qb-tremble{animation:qb-tremble .12s steps(2) infinite}",
      ".qb-stamp{position:absolute;z-index:5;border:6px solid #B3402A;color:#B3402A;font-size:56px;padding:0 14px 4px;background:rgba(243,226,179,.55);animation:qb-stamp .16s steps(4) 1 both;pointer-events:none}",
      ".qb-fall{animation:qb-fall .36s steps(8) 1 both}.qb-drop{animation:qb-drop .22s steps(5) 1 both}",
      ".qb-pop{animation:qb-pop .2s steps(5) 1 both}.qb-flash{position:absolute;inset:0;background:#fff;animation:qb-flash .3s steps(5) 1 forwards;pointer-events:none;z-index:9}",
      ".qb-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:8}",
      ".qb-slot{position:absolute;top:52px;width:60px;height:60px;border:4px dashed #8A5A2E;font-size:24px;color:#B3402A}.qb-slot.qb-on{border:4px solid #B3402A;background:rgba(179,64,42,.1)}",
      ".qb-rays{position:absolute;width:720px;height:720px;margin:-360px;background:repeating-conic-gradient(rgba(255,242,168,.3) 0 12deg,transparent 12deg 24deg);animation:qb-spin 4s steps(40) infinite;pointer-events:none;z-index:4}",
      "@keyframes qb-in{0%{transform:translateY(-720px)}80%{transform:translateY(8px)}100%{transform:translateY(0)}}",
      "@keyframes qb-pulse{50%{filter:brightness(1.3)}}@keyframes qb-bob{50%{transform:translateY(-4px)}}",
      "@keyframes qb-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}",
      "@keyframes qb-shake{0%{transform:translate(0,8px)}50%{transform:translate(0,-4px)}100%{transform:translate(0,0)}}",
      "@keyframes qb-quake{0%{transform:translate(0,12px)}20%{transform:translate(-8px,-8px)}40%{transform:translate(8px,4px)}60%{transform:translate(-4px,-4px)}80%{transform:translate(4px,4px)}100%{transform:translate(0,0)}}",
      "@keyframes qb-tremble{0%{transform:translate(-4px,0)}100%{transform:translate(4px,0)}}",
      "@keyframes qb-stamp{0%{transform:scale(4);opacity:.3}100%{transform:scale(1);opacity:1}}",
      "@keyframes qb-fall{0%{transform:translateY(0)}25%{transform:translateY(-12px)}100%{transform:translateY(760px)}}",
      "@keyframes qb-drop{0%{transform:translateY(-560px)}80%{transform:translateY(8px)}100%{transform:translateY(0)}}",
      "@keyframes qb-pop{0%{transform:scale(.2)}70%{transform:scale(1.2)}100%{transform:scale(1)}}",
      "@keyframes qb-flash{0%{opacity:.9}100%{opacity:0}}@keyframes qb-spin{to{transform:rotate(360deg)}}"
    ].join('\n'); document.head.appendChild(s);
  }

  // ---------- the board
  // where things are, in board pixels (the board is at 40, 20 on the 1280 x 720 stage)
  function geo(i) { return i === 3 ? { x: 860, y: 80, w: 288, h: 408 } : { x: 52 + i * 268, y: 84 + (i % 2) * 8, w: 248, h: 396 }; }
  var PURSE = { x: 868, y: 18, w: 216, h: 52 }, CARD = { x: 52, y: 504, w: 1096, h: 136 };
  function quest(i) { return i === 3 ? sv.order : sv.quick[i]; }
  function paperEl(i, q) {
    var g = geo(i), o = i === 3, done = isDone(q), tone = o ? 'order' : q.gold ? 'gold' : 'plain', t = T[q.t], top = o ? 62 : 22;
    var p = el('qb-paper', 'left:' + g.x + 'px;top:' + g.y + 'px;width:' + (g.w + 8) + 'px;height:' + (g.h + 8) + 'px;background-image:' + paper(g.w / 4, g.h / 4, tone, q.id % 9 + 1));
    p.setAttribute('data-slot', i); p.appendChild(icon('pin', 4, 'position:absolute;left:' + (g.w / 2 - 10) + 'px;top:-10px'));
    if (o) p.appendChild(el('qb-a', 'left:0;top:14px;width:' + g.w + 'px;text-align:center;font-size:28px;color:#FFE9B8', "CAPTAIN'S ORDER"));
    var bx = el('qb-a qb-c', 'left:24px;top:' + top + 'px;width:' + (g.w - 48) + 'px;height:84px;border:4px solid #2A1A0C;background:' + (q.gold ? '#F2B93A' : '#DCC48C')); bx.appendChild(icon(t.ic, 6)); p.appendChild(bx);
    if (q.gold) p.appendChild(el('qb-a', 'left:0;top:' + (top + 88) + 'px;width:' + g.w + 'px;text-align:center;font-size:24px;color:#7A4A00', 'GOLDEN · PAYS x' + K.goldMult));
    p.appendChild(el('qb-a qb-txt', 'left:8px;top:' + (top + (q.gold ? 114 : 98)) + 'px;width:' + (g.w - 16) + 'px;text-align:center;font-size:30px;line-height:30px', t.a(q) + '<div style="font-size:24px;line-height:26px;color:#6B4322;margin-top:4px">' + t.b(q) + '</div>'));
    if (done) { var c = btn(F_GO, 'left:20px;bottom:100px;width:' + (g.w - 40) + 'px;height:64px', o ? 'BREAK THE SEAL!' : 'CLAIM!', o ? 30 : 38); c.className += ' qb-pulse qb-claim'; c.onclick = function () { claim(i); }; p.appendChild(c); }
    else p.appendChild(el('qb-a', 'left:24px;bottom:104px;width:' + (g.w - 48) + 'px', '<div class="qb-bar"><i style="width:' + Math.min(100, q.have / q.need * 100) + '%"></i></div><div style="text-align:center;font-size:26px;margin-top:6px">' + Math.floor(q.have) + ' / ' + q.need + '</div>'));
    var band = el('qb-band qb-c', 'width:' + (g.w - 8) + 'px'); if (o) { band.appendChild(icon('seal', 4)); band.insertAdjacentHTML('beforeend', '<span style="font-size:32px;color:#FFE9B8">SEALED</span><span style="color:#FFE9B8">?</span>'); } else { band.appendChild(icon('pearl', 5)); band.insertAdjacentHTML('beforeend', '<span>' + fmt(q.rw) + '</span>'); } p.appendChild(band);
    if (swapMode && !done) { p.className += ' qb-bob qb-tap'; p.appendChild(el('qb-a qb-c', 'left:24px;top:' + (top + 20) + 'px;width:' + (g.w - 48) + 'px;height:44px;background:#2A1A0C;color:#FFE9B8;font-size:26px', 'TAP TO SWAP')); p.onclick = function () { swap(i); }; }
    return p;
  }
  function cardEl() {
    var n = Math.min(K.stamps, sv.stamps), full = sv.stamps >= K.stamps, left = K.stamps - n, i;
    var p = el('qb-paper qb-card', 'left:' + CARD.x + 'px;top:' + CARD.y + 'px;width:' + (CARD.w + 8) + 'px;height:' + (CARD.h + 8) + 'px;background-image:' + paper(CARD.w / 4, CARD.h / 4, 'card', 9));
    p.appendChild(el('qb-a', 'left:36px;top:16px;font-size:28px;white-space:nowrap', full ? 'STAMP CARD · FULL! OPEN THE CHEST' : 'STAMP CARD · ' + (left === 1 ? 'ONLY 1 MORE' : left + ' MORE') + ' FOR THE CHEST'));
    for (i = 0; i < K.stamps; i++) p.appendChild(el('qb-slot qb-c' + (i < n ? ' qb-on' : ''), 'left:' + (36 + i * 76) + 'px', i < n ? 'PAID' : ''));
    if (!full) p.appendChild(el('qb-a', 'left:' + (36 + K.stamps * 76 + 20) + 'px;top:60px;font-size:24px;line-height:26px;color:#6B4322;width:400px', today() ? 'EVERY CLAIM IS A STAMP.<br>THE FIRST ONE TODAY COUNTS TWICE.' : "EVERY CLAIM IS A STAMP.<br>A CAPTAIN'S ORDER IS TWO."));
    var ch = icon('chest', 8, 'position:absolute;right:44px;top:44px'); ch.className += ' qb-chest qb-tap' + (full ? ' qb-bob' : ''); ch.style.cursor = 'pointer'; ch.style.pointerEvents = 'auto'; p.appendChild(ch);
    ch.onclick = function () { if (sv.stamps >= K.stamps) { chest(); return; } if (show) return; snd('ui_tap', .6, .7); ch.classList.remove('qb-tremble'); void ch.offsetWidth; ch.classList.add('qb-tremble'); var q = p.querySelector('.qb-lock'); if (q) q.parentNode.removeChild(q); q = el('qb-a qb-c qb-lock', 'right:20px;top:8px;height:32px;padding:0 10px;background:#2A1A0C;color:#FFE9B8;font-size:24px;white-space:nowrap', 'LOCKED · ' + left + ' MORE STAMP' + (left === 1 ? '' : 'S')); p.appendChild(q); setTimeout(function () { ch.classList.remove('qb-tremble'); if (q.parentNode) q.parentNode.removeChild(q); }, 1400); };      /* exit gate (player 11): the chest picture did nothing when tapped */
    if (full) { var b = btn(F_GO, 'right:176px;top:50px;width:220px;height:64px', 'OPEN!', 38); b.className += ' qb-pulse qb-open'; b.onclick = function () { chest(); }; p.appendChild(b); }
    else p.appendChild(el('qb-a', 'right:176px;top:68px;font-size:44px;color:#6B4322', '?'));
    return p;
  }
  function render() {
    if (!root) return; dirty = false; var i, old = board;
    board = el('qb-board', 'background:' + wood(300, 170) + ' 0 0/100% 100%'); if (old) { board.style.animation = 'none'; root.removeChild(old); } root.insertBefore(board, root.firstChild);
    board.onclick = function (e) { e.stopPropagation(); };
    board.appendChild(el('qb-a qb-px', 'left:380px;top:-8px;width:440px;height:72px;background:' + wood(110, 18) + ' 0 0/100% 100%', '<div class="qb-c qb-ol" style="height:100%;font-size:52px;color:#FFD24A">QUEST BOARD</div>'));
    var x = btn(F_X, 'right:28px;top:16px;width:56px;height:56px', 'X', 36); x.className += ' qb-x'; x.onclick = function () { snd('ui_tap'); shut(); }; board.appendChild(x);
    var can = sv.swaps > 0, sw = btn(swapMode ? F_X : can ? F_NAVY : F_OFF, 'left:36px;top:18px;width:' + (swapMode ? 200 : 180) + 'px;height:52px', '', 30); sw.className += ' qb-swap';
    if (swapMode) sw.inn.innerHTML = 'CANCEL'; else { sw.inn.appendChild(icon('swap', 3)); sw.inn.insertAdjacentHTML('beforeend', '<span style="color:' + (can ? '#FFE9B8' : '#B8A88E') + '">SWAP ' + sv.swaps + '</span>'); }
    sw.onclick = function () { if (show) return; if (!can && !swapMode) { snd('ding', .5, .7); sw.classList.remove('qb-wig'); void sw.offsetWidth; sw.classList.add('qb-wig'); return; } snd('ui_tap'); swapMode = !swapMode; render(); }; board.appendChild(sw);
    var pu = el('qb-btn qb-purse', 'left:' + PURSE.x + 'px;top:' + PURSE.y + 'px;width:' + PURSE.w + 'px;height:' + PURSE.h + 'px;border-image-source:' + frame(F_NAVY)), pi = el('qb-c', 'position:absolute;inset:-12px;gap:10px;font-size:34px;color:#D8F4FF;white-space:nowrap'); pi.appendChild(icon('pearl', 4)); pi.insertAdjacentHTML('beforeend', '<span class="qb-pn">' + fmt(bal()) + '</span>'); pu.appendChild(pi); board.appendChild(pu); purseShown = sv.total;
    for (i = 0; i < 4; i++) board.appendChild(paperEl(i, quest(i)));
    board.appendChild(cardEl());
  }
  function paperOf(i) { return board ? board.querySelector('.qb-paper[data-slot="' + i + '"]') : null; }
  function purseSet(n) { purseShown = n; var e = board && board.querySelector('.qb-pn'); if (e) e.textContent = fmt(Math.round(n)); }

  // ---------- particles: one small canvas over everything, 4 screen pixels per art pixel, 30 steps a second
  function fxOn() { if (fx) return; fx = cv(320, 180); fx.className = 'qb-fx'; root.appendChild(fx); last = 0; if (!raf) raf = requestAnimationFrame(tick); }
  function tick(t) {
    raf = 0; if (!fx || !root) return; if (!last) last = t; var steps = Math.min(4, Math.floor((t - last) / 33)), x = fx.getContext('2d'), i, p;
    if (steps > 0) {
      last += steps * 33; if (t - last > 200) last = t;
      while (steps--) for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; if (p.wait > 0) { p.wait--; continue; } p.age++;
        if (p.home && p.age > p.free) { var k = Math.min(1, (p.age - p.free) / p.dur); if (p.sx === undefined) { p.sx = p.x; p.sy = p.y; } k = k * k; p.x = p.sx + (p.home.x - p.sx) * k; p.y = p.sy + (p.home.y - p.sy) * k - Math.sin(k * 3.14) * 6; if (k >= 1) { parts.splice(i, 1); if (p.hit) p.hit(); } }
        else { p.x += p.vx; p.y += p.vy; p.vy += p.g; if (!p.home && p.age > p.life) parts.splice(i, 1); } }
      x.clearRect(0, 0, 320, 180);
      parts.forEach(function (p) { if (p.wait > 0) return; var X = Math.round(p.x), Y = Math.round(p.y); if (p.pearl) { x.fillStyle = '#2A1A0C'; x.fillRect(X - 1, Y - 2, 3, 5); x.fillRect(X - 2, Y - 1, 5, 3); x.fillStyle = '#D8F4FF'; x.fillRect(X - 1, Y - 1, 3, 3); x.fillStyle = '#fff'; x.fillRect(X - 1, Y - 1, 1, 1); x.fillStyle = '#5FB4DC'; x.fillRect(X + 1, Y + 1, 1, 1); } else { x.fillStyle = p.c; x.fillRect(X, Y, p.s, p.s); } });
    }
    if (parts.length) raf = requestAnimationFrame(tick); else { x.clearRect(0, 0, 320, 180); last = 0; }
  }
  function kick() { fxOn(); if (!raf) raf = requestAnimationFrame(tick); }
  function burst(sx, sy, n, cols, pow) { var i, a, v; for (i = 0; i < n; i++) { a = R() * 6.283; v = (.6 + R()) * (pow || 2.4); parts.push({ x: sx / 4, y: sy / 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, g: .28, age: 0, life: 14 + Math.floor(R() * 12), c: cols[i % cols.length], s: 1 + (i % 2), wait: 0 }); } kick(); }
  // pearls: they spray out of (sx, sy), hang for a moment, then fly to the purse and are counted there
  function fly(sx, sy, n, amount, from) {
    var tx = (40 + PURSE.x + 34) / 4, ty = (20 + PURSE.y + 28) / 4, each = amount / n, i, got = 0;
    for (i = 0; i < n; i++) (function (i) { var a = -3.14 * (.15 + .7 * R()), v = 1.5 + R() * 2.5; parts.push({ pearl: 1, x: sx / 4, y: sy / 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .2, age: 0, free: 7 + i, dur: 9, home: { x: tx, y: ty }, wait: 0, hit: function () { got++; purseSet(from + each * got); if (i % 3 === 0) snd('ding', .35, 1 + Math.min(1, i * .04)); var e = board && board.querySelector('.qb-purse'); if (e) { e.classList.remove('qb-shake'); void e.offsetWidth; e.classList.add('qb-shake'); } } }); })(i);
    kick();
  }
  function flash() { var f = el('qb-flash'); root.appendChild(f); later(320, function () { if (f.parentNode) f.parentNode.removeChild(f); }); }
  function shake(cls) { if (!board) return; board.style.animation = 'none'; void board.offsetWidth; board.style.animation = cls === 'qb-quake' ? 'qb-quake .5s steps(10) 1' : 'qb-shake .2s steps(4) 1'; }
  function banner(html, x, y, size, col) { var b = el('qb-a qb-pop', 'left:' + (x - 320) + 'px;top:' + y + 'px;width:640px;z-index:7;pointer-events:none;display:flex;justify-content:center', '<div style="background:#1B2A5A;border:4px solid #2A1A0C;box-shadow:0 4px 0 #2A1A0C;padding:4px 20px 8px;white-space:nowrap;font-size:' + size + 'px;color:' + (col || '#FFF2A8') + '">' + html + '</div>'); root.appendChild(b); return b; }

  // ---------- the shows. The SAVE is changed and the reward is PAID before the first frame: a show is only a picture, so a tap may skip it at any time.
  function begin(steps, total) { show = { ends: [] }; steps.forEach(function (s) { later(s[0], function () { if (show) s[1](); }); }); later(total, finish); }
  function finish() { if (!show) return; show = null; timers.forEach(clearTimeout); timers = []; parts = []; if (fx) fx.getContext('2d').clearRect(0, 0, 320, 180); [].slice.call(root.querySelectorAll('.qb-flash,.qb-tmp,.qb-pop,.qb-rays')).forEach(function (e) { e.parentNode.removeChild(e); }); render(); }
  function stampFly(i, g, st, at) {                                           /* a PAID stamp leaves the paper and lands on the card */
    var k, n0 = Math.min(K.stamps, sv.stamps - st.n);
    for (k = 0; k < st.n; k++) (function (k) { var slot = n0 + k; if (slot >= K.stamps) return; later(at + k * 140, function () { if (!show) return; var s = el('qb-slot qb-on qb-c qb-tmp', 'left:' + (g.x + g.w / 2 - 30) + 'px;top:' + (g.y + 150) + 'px;z-index:6;background:#F3E2B3;transition:left .24s steps(6),top .24s steps(6)', 'PAID'); board.appendChild(s); void s.offsetWidth; s.style.left = (CARD.x + 36 + slot * 76) + 'px'; s.style.top = (CARD.y + 52) + 'px'; later(250, function () { if (!show) return; snd('pop', .7, 1.2 + k * .2); var c = board.querySelector('.qb-card'); if (c) { c.classList.remove('qb-shake'); void c.offsetWidth; c.classList.add('qb-shake'); } }); }); })(k);
    if (st.dbl) later(at, function () { if (show) banner('FIRST CLAIM TODAY: 2 STAMPS!', 40 + CARD.x + 330, 20 + CARD.y - 34, 32).className += ' qb-tmp'; });
  }
  function swapIn(i, old, at, q) {                                            /* the old paper falls off the board, the new one is pinned */
    later(at, function () { if (!show) return; old.classList.remove('qb-shake'); old.classList.add('qb-fall'); snd('ui_tap', .6, .7); });
    later(at + 260, function () { if (!show) return; var p = paperEl(i, q); p.classList.add('qb-drop', 'qb-tmp'); board.appendChild(p); later(200, function () { if (!show) return; snd(q.gold ? 'unlock' : 'pop', q.gold ? 1 : .6, .8); shake(); var g = geo(i); if (q.gold) { flash(); burst(40 + g.x + g.w / 2, 20 + g.y + 60, 40, ['#FFD24A', '#FFF2A8', '#fff'], 3.4); } }); });
  }
  function claim(i) {
    var q = quest(i); if (show || !root || !isDone(q)) return; var g = geo(i), el0 = paperOf(i), cx = 40 + g.x + g.w / 2, by = 20 + g.y + g.h - 54, from = bal(), o = i === 3, rw, lucky = false, st, nq;
    // 1) the truth, at once
    if (o) rw = sealed(); else { lucky = R() < K.lucky; rw = pearls(q.rw * (lucky ? 2 : 1)); }
    pay(rw); sv.claims++; st = stamp(o ? 2 : 1);
    if (o) sv.order = null, sv.order = make('o', q.t); else refill(i, q.t);
    nq = quest(i); changed(); swapMode = false;
    // 2) the show
    var b = el0.querySelector('.qb-claim'); if (b) b.style.visibility = 'hidden'; snd('ui_tap');
    var nP = Math.max(6, Math.min(26, Math.round((rw.pearls || 0) / 12)));
    if (!o) {
      var S = [[0, function () { var s = el('qb-stamp', 'left:' + (g.w / 2 - 70) + 'px;top:' + (g.h - 190) + 'px', 'PAID'); el0.appendChild(s); snd('pop', 1, .7); }],
        [160, function () { shake(); snd('coins'); burst(cx, by, q.gold ? 34 : 16, q.gold ? ['#FFD24A', '#FFF2A8', '#fff'] : ['#F3E2B3', '#DCC48C', '#D8F4FF'], q.gold ? 3.2 : 2.4); fly(cx, by, lucky ? Math.ceil(nP / 2) : nP, lucky ? q.rw : rw.pearls, from); if (q.gold) flash(); }]];
      if (lucky) S.push([520, function () { snd('perfect', .9, 1.2); shake(); banner('LUCKY! x2', cx, 20 + g.y + 20, 64).className += ' qb-tmp'; var bd = el0.querySelector('.qb-band span'); if (bd) bd.textContent = fmt(rw.pearls); burst(cx, by, 26, ['#FFD24A', '#FFF2A8', '#fff'], 3.2); fly(cx, by, Math.ceil(nP / 2), q.rw, from + q.rw); }]);
      var d = lucky ? 380 : 0; stampFly(i, g, st, 760 + d); swapIn(i, el0, 1120 + d, nq); begin(S, 1900 + d);
    } else {
      var big = rw.big === 2, ov, tk = 0;
      var S2 = [[0, function () { ov = el('qb-a qb-tmp qb-tremble', 'left:' + (g.w / 2 - 72) + 'px;top:' + (g.h / 2 - 96) + 'px;z-index:5'); ov.appendChild(icon('seal', 12)); el0.appendChild(ov); var sm = el0.querySelector('.qb-band'); if (sm) sm.style.visibility = 'hidden'; }]];
      [0, 170, 320, 450, 560, 650, 720].forEach(function (t, n) { S2.push([t, function () { snd('ui_tap', .5 + n * .07, .8 + n * .12); if (ov) ov.style.animationDuration = Math.max(.04, .12 - n * .012) + 's'; }]); });
      S2.push([800, function () {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        [0, 1].forEach(function (h) { var w = el('qb-a qb-tmp', 'left:' + (g.w / 2 - 72 + h * 72) + 'px;top:' + (g.h / 2 - 96) + 'px;width:72px;height:132px;overflow:hidden;z-index:5;transition:transform .3s steps(6),opacity .3s steps(6)'), c = icon('seal', 12, 'margin-left:' + (-h * 72) + 'px'); w.appendChild(c); el0.appendChild(w); void w.offsetWidth; w.style.transform = 'translate(' + (h ? 120 : -120) + 'px,160px)'; w.style.opacity = '0'; });
        flash(); shake('qb-quake'); snd('fanfare'); if (rw.big) snd('perfect', 1, big ? .8 : 1.1);
        if (big) { var ry = el('qb-rays qb-tmp', 'left:' + cx + 'px;top:' + (20 + g.y + g.h / 2) + 'px'); root.insertBefore(ry, board.nextSibling); }
        burst(cx, 20 + g.y + g.h / 2, big ? 70 : rw.big ? 44 : 28, ['#B3402A', '#7A2415', '#FFF2A8', '#fff'], big ? 4.4 : 3.2);
        if (rw.head) banner(rw.head, big ? 640 : cx, big ? 110 : 20 + g.y + 70, big ? 104 : 52).className += ' qb-tmp';
        var prize = el('qb-a qb-c qb-pop qb-tmp', 'left:8px;top:' + (g.h / 2 - 60) + 'px;width:' + (g.w - 16) + 'px;height:' + (rw.bait || rw.beli ? 150 : 104) + 'px;background:#1B2A5A;border:4px solid #2A1A0C;z-index:6;flex-direction:column;gap:6px;color:#D8F4FF');
        var row = el('qb-c', 'gap:10px;font-size:64px;white-space:nowrap'); row.appendChild(icon('pearl', 6)); row.insertAdjacentHTML('beforeend', '<span>+' + fmt(rw.pearls) + '</span>'); prize.appendChild(row);
        if (rw.bait) prize.appendChild(el('', 'font-size:30px;color:#FFE9B8;white-space:nowrap', '+ ' + K.baitName)); else if (rw.beli) prize.appendChild(el('', 'font-size:30px;color:#FFE9B8;white-space:nowrap', '+ ' + fmt(rw.beli) + ' BELI'));
        el0.appendChild(prize);
      }]);
      S2.push([1250, function () { snd('coins'); fly(cx, 20 + g.y + g.h / 2, big ? 40 : nP, rw.pearls, from); }]);
      stampFly(i, g, st, 1900); swapIn(i, el0, 2500, nq); begin(S2, 3300);
    }
  }
  function chest() {
    if (show || !root || sv.stamps < K.stamps) return; var s = K.scale(reached()), p = r5(K.chestPearls * s), bait = R() < K.chestBait, from = bal(), rw = { pearls: p, text: '+' + fmt(p) + ' PEARLS' + (bait ? ' + ' + K.baitName : '') + ' + 1 SWAP' }, cx = 40 + CARD.x + CARD.w - 96, cy = 20 + CARD.y + 80;
    if (bait) rw.bait = K.bait; pay(rw); sv.stamps -= K.stamps; if (sv.stamps < 1) sv.stamps = 1; sv.swaps = Math.min(K.swapsMax, sv.swaps + 1); changed(); swapMode = false;
    var c = board.querySelector('.qb-chest'), b = board.querySelector('.qb-open'), tk = [0, 150, 280, 390, 480, 550]; if (b) b.style.visibility = 'hidden'; if (c) { c.classList.remove('qb-bob'); c.classList.add('qb-tremble'); }
    var S = tk.map(function (t, n) { return [t, function () { snd('ui_tap', .5 + n * .08, .8 + n * .14); }]; });
    S.push([640, function () {
      if (c) { var o = icon('chestOpen', 8, 'position:absolute;right:44px;top:36px'); o.className += ' qb-tmp'; c.style.visibility = 'hidden'; c.parentNode.appendChild(o); }
      flash(); shake('qb-quake'); snd('fanfare'); burst(cx, cy, 50, ['#FFD24A', '#FFF2A8', '#fff', '#D8F4FF'], 4); fly(cx, cy, 22, p, from);
      banner('+' + fmt(p) + ' PEARLS', 640, 250, 84, '#D8F4FF').className += ' qb-tmp'; banner((bait ? '+ ' + K.baitName + '  ' : '') + '+ 1 SWAP', 640, 356, 44).className += ' qb-tmp';
    }]);
    begin(S, 2300);
  }
  function swap(i) {
    var q = quest(i); if (show || !swapMode || sv.swaps < 1 || isDone(q)) return; var old = paperOf(i); sv.swaps--; swapMode = false;
    if (i === 3) sv.order = make('o', q.t); else sv.quick[i] = make('q', q.t, q.gold);       /* a golden paper stays golden */
    [].slice.call(board.querySelectorAll('.qb-bob')).forEach(function (e) { e.classList.remove('qb-bob'); });
    swapIn(i, old, 0, quest(i)); begin([], 700);
  }
  function shut() { var a = api; QUESTS.close(); try { if (a && a.onClose) a.onClose(); } catch (e) { } }
  function skip(e) { if (show) { var isX = e.target && e.target.closest && e.target.closest('.qb-x'); finish(); ate = Date.now() + 400; e.stopPropagation(); e.preventDefault(); if (isX) shut(); } }      /* exit gate: during a pay-out show the X only skipped the show, so leaving took two taps (qa/stuck.js 1). The X now skips and leaves */

  var QUESTS = window.QUESTS = {
    /* init(api): api = { save: {} (ALL quest state is kept in it; hand the same object back next session), ZONE: [{ n, c }], TIER: [{ n, c }],
         reached: a number or a function -> the deepest zone index reached, fmt(n), snd(name, vol, pitch),
         onReward({ pearls?, beli?, bait?, text }) (called once, the moment a claim is tapped: before the show), onChange() (claimable() changed),
         now() -> ms, and two OPTIONAL ones: rnd() -> 0..1 (default Math.random), onClose() (the X or a tap beside the board closed it) } */
    init: function (a) { api = a; sv = a.save = a.save || {}; ensure(); changed(); },
    /* event(name, data): cast {}, catch { id, tier, zone, v, kind, kg, first }, bubble { k }, sweep {}, grade { g }, dive { held }, zone { z, first },
       sell { n, beli }, secret { z }. Unknown names are ignored. Works open or closed. */
    event: function (name, d) {
      if (!sv) return; var was = count(), hit = false; d = d || {};
      if (name === 'catch') sv.dry = d.first ? 0 : (sv.dry || 0) + 1;
      all().forEach(function (q) { if (!q || isDone(q)) return; var add = T[q.t].ev(name, d, q); if (!add) return; q.have = Math.min(q.need, q.have + add); hit = true; if (isDone(q)) snd('ding', .8, 1.3); });
      if (count() !== was) changed();
      if (hit && root) { if (show) dirty = true; else render(); }
    },
    /* open(host): host = an empty absolutely-positioned div over the 1280 x 720 stage. */
    open: function (h) {
      if (!sv) return; if (root) QUESTS.close(); host = h; style(); ensure(); swapMode = false;
      root = el('qb-root'); root.addEventListener('pointerdown', skip, true); root.addEventListener('click', function (e) { if (Date.now() < ate) { ate = 0; e.stopPropagation(); } }, true);
      root.onclick = function () { snd('ui_tap'); shut(); };                 /* a tap beside the board closes it */
      host.appendChild(root); board = null; render();
    },
    close: function () {
      timers.forEach(clearTimeout); timers = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } parts = []; show = null; fx = null; swapMode = false;
      if (root) { root.removeEventListener('pointerdown', skip, true); if (root.parentNode) root.parentNode.removeChild(root); } root = null; board = null; host = null;
    },
    claimable: function () { return count(); },
    // ---- test hooks (for robots and critics)
    isOpen: function () { return !!root; },
    busy: function () { return !!show; },
    skip: function () { finish(); },                                         /* end the running show (what a tap does) */
    state: function () { return sv; },
    templates: function () { return Object.keys(T).map(function (id) { return { id: id, kind: T[id].k === 'o' ? 'order' : 'quick' }; }); },
    force: function (slot) { var q = quest(slot === 'order' ? 3 : slot | 0); if (!q) return; var was = count(); q.have = q.need; if (count() !== was) changed(); if (root && !show) render(); },   /* finish a quest: 0..2 or 'order' */
    set: function (slot, t, o) { var i = slot === 'order' ? 3 : slot | 0, old = quest(i), q; if (!T[t]) return; if (i === 3) sv.order = null; else sv.quick[i] = null; q = { id: ++sv.n, t: t, need: 1, have: 0 }; var f = T[t].make(reached()), k; for (k in f) q[k] = f[k]; if (T[t].k === 'o') q.order = 1; else q.rw = r5(T[t].base * K.scale(reached())); for (k in (o || {})) q[k] = o[k]; if (q.gold && !(o && o.rw)) q.rw *= K.goldMult; if (i === 3) sv.order = q; else sv.quick[i] = q; changed(); if (root && !show) render(); return q; },
    reset: function () { if (!sv) return; fresh(); sv.quick = []; sv.order = null; ensure(); changed(); if (root && !show) render(); },
    K: K
  };
})();
