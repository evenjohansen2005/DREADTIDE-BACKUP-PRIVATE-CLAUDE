/* THE UPGRADES PAGE AS A PLACE: THE DRY DOCK. Your ship stands cut open in a stone basin; every upgrade of the real game is one PART of the ship
   (33 parts: guns, planks, sails, crow's nest, figurehead ...). Buying a level is a crew of shipwright CRABS hammering that part; crossing a milestone
   level swaps the part for a grander one, lowered by the crane. Locked tiers are dark silhouettes of their grandest shape.
   window.PAGE_UPGRADES = { open(host, api), close(), test }.  No dependencies but ../shared/state.js (window.PLAYER).
   All art is drawn on ONE 320 x 180 canvas shown at x4 (a 4 px art grid, hard edges, no blur, no gradients). All text is DOM, 20 px or more.
   Roblox notes are in NOTES.md. ALL NUMBERS ARE PLACEHOLDERS: the invented ones are in KNOB. */
(function () {
  'use strict';
  var AH = 195;   /* the scene canvas is 320 x 195 art px: at 3 screen px per art px it fills the 584 px between the shell's top strip and its dock */

  // ===================== KNOBS (placeholders; the economy is not designed) =====================
  var KNOB = {
    income: 0,                /* ROUND 3: no Beli trickles in on this page. The counter is the shell's and reads the shared PLAYER.beli, so every page shows the same number; it drops when you buy */
    gullBase: 30000,          /* INVENTED: the gull's purse is this many Beli times gullPay */
    master: 1 / 4,            /* INVENTED: chance that a single build ON THE HIRED MASTER'S OWN PARTS is a MASTER STROKE (one free extra level); no master, no strokes */
    flagCut: .25,             /* INVENTED: the hired master's own parts cost 25% less */
    otherTax: .10,            /* INVENTED: ... and every other part costs 10% more while he runs the dock */
    flagFee: 250000,          /* INVENTED: changing master costs this, doubled at every change (the first hire is free) */
    gullEvery: [14000, 26000],/* INVENTED: a gull with a purse lands this often (ms) */
    gullPay: [8, 40],         /* ... and drops this many seconds of income; 1 in 10 drops x5 */
    tier2Bosses: 6, tier3Bosses: 15   /* REAL (docs/game/07 7.2) */
  };
  // =============================================================================================

  // ---------- palette (none of these is a rarity colour: grey, green, blue, purple, gold, red-pink and white are kept for rarity)
  var C = { ink: '#1E1410', w0: '#2A1808', w1: '#5A3618', w2: '#7C4F29', w3: '#A8733E', w4: '#C9955A', pine: '#B98A52', oak: '#8F5B2E', rib: '#6B4526', in0: '#2E1F16', room: '#4A3524', room2: '#5A4230',
    ir0: '#22242C', ir1: '#3A3D4A', ir2: '#5E6272', cu0: '#5A2416', cu1: '#B5482A', cu2: '#E2845A', cr0: '#C9B58A', cr1: '#EADBB4', cr2: '#FFF3D6',
    teal0: '#0E5A5E', teal1: '#19A39A', teal2: '#6FE3D2', rust: '#8E3A22', ochre: '#B98A6A', ochre2: '#E6C4A4', leaf0: '#0E5A5E', leaf1: '#19A39A', fire: '#FF8A1E', fire2: '#FFD9A0',
    st0: '#5E5148', st1: '#8C7B66', st2: '#B9A88C', st3: '#D6C8AA', sea0: '#0E8AA6', sea1: '#19B0C6', sea2: '#9CF2EA', sil: '#1B1620', sil2: '#34293A' };

  // ---------- tiny drawing kit
  var g = null;
  function r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function line(x0, y0, x1, y1, c) { var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), n = Math.max(dx, dy) || 1; g.fillStyle = c; for (var i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
  function spr(rows, pal, x, y, flip) { for (var j = 0; j < rows.length; j++) { var row = rows[j]; for (var i = 0; i < row.length; i++) { var ch = row.charAt(flip ? row.length - 1 - i : i); if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x + i, y + j, 1, 1); } } } }
  function hsh(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var seed = 12345; function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 100000) / 100000; }
  function rr(a, b) { return a + (b - a) * rnd(); }

  // ---------- the hull's outline, row by row
  function xl(y) { return y <= 126 ? 58 : Math.round(58 + (y - 126) * .9); }
  function xr(y) { return y <= 120 ? Math.round(262 - (y - 100) * .5) : Math.round(252 - (y - 120) * .9); }

  // ---------- hand-typed sprites
  var FIG = [   /* THE FIGUREHEAD (the ship's face; ships.png picked the SEA DRAGON): a carved pup, a painted drake, a horned dragon with an open jaw. Hand-placed. */
    ['......c.....', '.....cdc....', '....cddddc..', '...cddkdddc.', '...cdddcccc.', '..cdddc.....', '..cddc......', '.cddc.......', '.cdc........', 'cdc.........'],
    ['..........f...f.....', '.........cf..cf.....', '........cdccdcc.....', '.......cddddddddcc..', '......cdDdekddddDdc.', '......cdDddddddDDddc', '.....cddddddddcccccc', '.....cdddddddcfcfcf.', '....cddbbddddddddc..', '....cdbbbdddccccc...', '...cddbbdddc........', '...cdbbbddc.........', '..cddbbdddc.........', '..cdbbbddc..........', '.cddbbdddc..........', '.cdbbbddc...........', 'cddbbdddc...........'],
    ['..............f.....f.........', '.............ff....ff.........', '............cff...cff.........', '..........n.cfc..ccfc.........', '.........nncccdcccddcc........', '........nncdddddddddccccc.....', '.......nncddDDdddddddddDDcc...', '......nncddDDdeekdddddddDDdcc.', '.......ncddDddekkddddddddDDddc', '.......cdddddddddddddddddcdddc', '......ccddddddddddcccccfcfcfcc', '......cdddddddddddcrrrrrrrrrr.', '.....ccdddddbddddcrrrrrrrrr...', '.....cdddddbbbdddcrrrrfcfcfc..', '....ccddddbbbdddddccccccdddc..', '....cdddddbbdddddddddddddcc...', '...ccddddbbbddddddddddcccc....', '...cdddddbbdddccccccccc.......', '..ccddddbbbdddc...............', '..cdddddbbddcc................', '.ccddddbbbddc.................', '.cdddddbbddcc.................', 'ccddddbbbddc..................', 'cdddddbbddcc..................']
  ];
  var FIGP = [{ c: C.w0, d: C.w2, k: C.ink }, { c: C.cu0, d: C.cu1, D: C.cu2, e: C.cr2, k: C.ink, f: C.cr1, b: C.cr0 }, { c: C.cu0, d: C.cu1, D: C.cu2, e: C.cr2, k: C.ink, f: C.cr2, b: C.cr1, r: '#3A1410', n: C.teal1 }];
  var CRAB = {   /* the shipwrights, 13 x 8: a raised free claw, a hard hat, a hammer. wind = the hammer pulled back before the blow, dn = the blow */
    a: ['....ttt......', '...ttttt..hh.', '...kekek..hh.', 'c.cooOOOoo.s.', 'cccoOOOOOoos.', '.c.ooooooo...', '..k.k.k.k....', '.k..k.k..k...'],
    b: ['....ttt......', '...ttttt..hh.', '...kekek..hh.', 'c.cooOOOoo.s.', 'cccoOOOOOoos.', '.c.ooooooo...', '...k.k.k.....', '..k.k.k.k....'],
    wind: ['.hh..........', '.hhsttt......', '...sttttt....', 'c.c.kekek....', 'cccsoOOOoo...', '.c.ooOOOOoo..', '..kooooooo...', '.k.k..k..k.k.'],
    up: ['....ttt...hh.', '...ttttt..hh.', '...kekek..s..', 'c.cooOOOoo.s.', 'cccoOOOOOoos.', '.c.ooooooo...', '..k.k.k.k....', '.k..k.k..k...'],
    dn: ['.............', '....ttt......', '...ttttt.....', 'c.ckekek.....', 'cccooOOOoosshh', '.c.oOOOOOoo.hh', '..kooooooo...', '.k..k.k..k.k.'],
    yay: ['c.c.ttt...hh.', 'cccttttt..hh.', '.c.kekek..s..', '.coooOOOoo.s.', '...oOOOOOoos.', '...ooooooo...', '...k.k.k.....', '..k..k..k....']
  };
  var CRABP = { o: '#8E3A22', O: '#E06A3C', c: '#E06A3C', k: C.ink, e: C.cr2, h: C.ir1, s: C.w4, t: C.cr0 };
  var MASTER = {   /* THE THREE MASTER SHIPWRIGHTS (animals, not people), 16 x 13 */
    war: ['......hh........', '.....hHHh.......', '....hHHHHh......', '...hhhhhhhh.....', 'cc..kekkek...cc.', 'c.c.oooooo..c.c.', 'ccoooOOOOooooccc', '.coOOOOOOOOOOc..', '..oOOwwwwwwOo...', '..ooOwwOOwwoo...', '...oooooooo.....', '..k.k.k..k.k....', '.k..k.k..k..k...'],
    trade: ['......www.......', '.....wwwww......', '....wwkwwww.....', '....wwwwwbbbbbb.', '....wwwwbbbbbbbb', '.....wwwbppppb..', '.....www.bppb...', '....twwwt.bb....', '...ttttttt......', '..gwwwwwwwg.....', '.ggwwwwwwwgg....', '..gwwwwwwwg.....', '....y...y.......'],
    lore: ['....dddddd......', '...dDDDDDDd.....', '..dDDDDDDDDd....', '..dDDDDDDDDd....', '..dkkkddkkkd....', '..dkekkkkekd..q.', '..dkkkddkkkd.qq.', '..dddddddddd.q..', '.dd.dd.dd.dddd..', '.d..d..d..d.....', 'dd.dd.dd.dd.....', 'd..d..d..d......', '................']
  };
  var MASTERP = { war: { o: '#5A2416', O: '#8E3A22', c: '#8E3A22', h: C.ir1, H: C.ir2, w: C.cr1, k: C.ink, e: C.cr2 }, trade: { w: C.cr1, g: C.st1, b: C.cu2, p: C.cr0, t: C.teal1, k: C.ink, y: C.fire }, lore: { d: '#9A5A3A', D: '#D89A6A', k: C.ink, e: C.cr2, q: C.cr2 } };
  var HAM = ['.kkkkkk.', 'khhhhhhk', 'khHHHHhk', '.kkssk..', '...ssk..', '...ssk..', '...ssk..', '...kk...'];
  var HAMP = { k: C.ink, h: C.ir2, H: '#A9AEBC', s: C.w4 };
  var LOCK = ['..kkk..', '.k...k.', '.k...k.', 'kkkkkkk', 'kcccdck', 'kcckcck', 'kcccdck', 'kkkkkkk'];
  var GULL = { sit: ['...ww..', '..wwkw.', '.gwwwyy', 'ggwww..', '.gwww..', '..y.y..'], f1: ['g.....g', 'gg...gg', '.gwwwg.', '..wwkyy', '...w...'], f2: ['.......', '..www..', '.gwwkyy', 'gg.w.gg', 'g.....g'] };
  var GULLP = { w: C.cr2, g: C.st1, k: C.ink, y: C.fire };

  // ===================== THE PARTS (one per real upgrade; real names, costs, growth, caps and effects: Progression.lua) =====================
  // [id, real name, part name, unlock tier, base cost, growth, max, effect per level, unit, branch, bbox x y w h]
  var RAW = [
    ['keel', 'Endurance Training', 'IRON KEEL', 2, 120000, 1.40, 40, 6, '% HP', 'war', 70, 139, 170, 7],
    ['hull', 'Iron Will', 'HULL PLANKS', 1, 4000, 1.43, 40, 4, '% HP', 'war', 214, 104, 46, 36],
    ['belt', 'Haki Reinforcement', 'ARMOUR BELT', 3, 180000000, 1.54, 50, 6, '% DMG + HP', 'war', 60, 120, 38, 19],
    ['ram', 'Defense Training', 'BOW RAM', 1, 8000, 1.46, 40, 2, ' DEFENSE', 'war', 246, 106, 22, 34],
    ['rudder', 'Evasion Steps', 'RUDDER', 1, 9000, 1.48, 40, 2, ' DODGE', 'lore', 46, 118, 12, 28],
    ['sternart', 'Bounty Hunter', 'DRAGON TAIL', 3, 180000000, 1.52, 40, 10, '% BOUNTY', 'trade', 42, 52, 17, 49],
    ['cabin', 'Training Manual', 'CAPTAIN\'S LIBRARY', 1, 9000, 1.48, 40, 10, '% XP', 'lore', 62, 87, 34, 12],
    ['maproom', 'Storage Notes', 'CHART ROOM', 2, 135000, 1.42, 12, 8, '% XP', 'lore', 62, 103, 34, 15],
    ['gundeck', 'Combat Manual', 'GUN DECK', 1, 5000, 1.45, 40, 4, '% DAMAGE', 'war', 134, 105, 78, 15],
    ['bunks', 'Crew Permit', 'CREW BUNKS', 3, 750000000, 2.20, 3, 1, ' CREW SLOT', 'lore', 104, 105, 28, 15],
    ['hold', 'Dock Ledger', 'CARGO HOLD', 1, 5500, 1.45, 40, 10, '% JOB BELI', 'trade', 128, 123, 44, 15],
    ['tank', 'Fisherman\'s Eye', 'FISH TANK', 1, 8000, 1.48, 10, 1, ' FISH LUCK', 'trade', 104, 123, 22, 15],
    ['vault', 'Beli Boost', 'TREASURE VAULT', 2, 100000, 1.42, 40, 8, '% BELI', 'trade', 174, 123, 38, 15],
    ['anchor', 'Pushup Routine', 'GREAT ANCHOR', 1, 6000, 1.45, 40, 12, '% BODY XP', 'lore', 222, 104, 16, 24],
    ['shields', 'Vitality Shield', 'SHIELD RAIL', 3, 220000000, 1.55, 15, 1, '% HP BARRIER', 'war', 108, 95, 40, 9],
    ['mizzensail', 'Rebirth Boost', 'PHOENIX SAIL', 3, 240000000, 1.56, 10, 2, '% REBIRTH', 'lore', 56, 42, 36, 38],
    ['mainsail', 'Sprint Practice', 'MAIN SAILS', 1, 12000, 1.48, 40, 3, ' SPEED', 'lore', 126, 34, 54, 58],
    ['foresail', 'Open Waters Atlas', 'TRADE WIND SAILS', 3, 150000000, 1.52, 40, 6, '% BELI', 'trade', 194, 34, 44, 52],
    ['nest', 'Precision Training', 'CROW\'S NEST', 1, 10000, 1.48, 40, 1, ' CRIT', 'lore', 142, 17, 22, 16],
    ['swivel', 'Critical Mastery', 'TOP GUN', 3, 250000000, 1.58, 10, 5, '% CRIT HIT', 'war', 204, 23, 20, 12],
    ['blackflag', 'Conqueror\'s Aura', 'BLACK FLAG', 3, 200000000, 1.60, 10, .5, '% STUN', 'war', 154, 3, 26, 14],
    ['flag1', 'Skill Scroll I', 'SIGNAL FLAG I', 1, 50000, 1.00, 1, 1, ' MOVE SLOT', 'trade', 126, 22, 10, 11],
    ['flag2', 'Skill Scroll II', 'SIGNAL FLAG II', 2, 500000, 1.00, 1, 1, ' MOVE SLOT', 'trade', 108, 27, 10, 11],
    ['flag3', 'Skill Scroll III', 'SIGNAL FLAG III', 3, 300000000, 1.00, 1, 1, ' MOVE SLOT', 'trade', 90, 33, 10, 11],
    ['winch', 'Quick Reel', 'REEL WINCH', 1, 12000, 1.80, 2, 1, ' S FASTER CAST', 'trade', 112, 82, 14, 12],
    ['deckguns', 'Battle Hardening', 'DECK GUNS', 2, 150000, 1.42, 40, 6, '% DAMAGE', 'war', 160, 90, 36, 10],
    ['bell', 'Rebirth Credit Boost', 'SHIP\'S BELL', 2, 500000, 1.00, 1, 5, ' REBIRTH CREDITS', 'lore', 197, 82, 11, 18],
    ['mortar', 'Skill Amplifier', 'MORTAR', 2, 180000, 1.44, 40, 5, '% SKILL DMG', 'war', 219, 80, 13, 12],
    ['bowchaser', 'Open Waters Mastery', 'GREAT CANNON', 3, 150000000, 1.52, 50, 8, '% DAMAGE', 'war', 234, 79, 32, 13],
    ['tree', 'Devil Fruit Mastery', 'FRUIT TREE', 2, 240000, 1.46, 40, 3, '% FRUIT POWER', 'lore', 82, 62, 16, 22],
    ['lantern', 'Haki Focus', 'SPIRIT LANTERN', 1, 15000, 1.48, 40, 10, '% HAKI XP', 'lore', 60, 62, 10, 22],
    ['nets', 'Lucky Hook', 'FISHING NETS', 1, 7000, 1.45, 15, 10, '% FISH BELI', 'trade', 28, 84, 22, 36],
    ['figure', 'Bounty Poster Printer', 'FIGUREHEAD', 1, 20000, 1.48, 40, 12, '% BOUNTY', 'trade', 258, 76, 31, 26]
  ];
  var U = RAW.map(function (a) { return { id: a[0], real: a[1], part: a[2], tier: a[3], base: a[4], growth: a[5], max: a[6], per: a[7], unit: a[8], branch: a[9], x: a[10], y: a[11], w: a[12], h: a[13] }; }), BY = {};
  U.forEach(function (u) { BY[u.id] = u; u.ms = u.max >= 25 ? [1, 10, 25] : u.max >= 10 ? [1, Math.ceil(u.max / 2), u.max] : u.max === 3 ? [1, 2, 3] : u.max === 2 ? [1, 1, 2] : [1, 1, 1]; });
  var BR = { war: { n: 'IRONCLAW', what: 'GUNS AND ARMOUR', c: '#3A2C3A', c2: C.cr2, hat: C.ir2 }, trade: { n: 'PEARL', what: 'CARGO AND BOUNTY', c: C.teal1, c2: C.cr2, hat: C.teal1 }, lore: { n: 'INKWELL', what: 'SAILS AND STUDY', c: '#D0703A', c2: C.cr2, hat: '#D0703A' } };
  var ZONES = [['nets', 'rudder', 'belt', 'sternart', 'lantern', 'tree', 'mizzensail', 'cabin', 'maproom'], ['flag3', 'flag2', 'flag1', 'nest', 'blackflag', 'mainsail', 'swivel', 'foresail'], ['bunks', 'winch', 'shields', 'gundeck', 'deckguns', 'bell'], ['tank', 'hold', 'vault', 'keel'], ['mortar', 'bowchaser', 'anchor', 'hull', 'ram', 'figure']];
  function sty() { return P && P.shipFlag ? BR[P.shipFlag].c : C.rust; }
  var TN = ['', 'I', 'II', 'III'];
  function tierOf(u, lv) { return lv >= u.ms[2] ? 3 : lv >= u.ms[1] ? 2 : lv >= u.ms[0] ? 1 : 0; }

  // ---------- each part's picture. t = art tier 1..3, lv = level, T = clock (ms). Everything is absolute scene coordinates.
  function sail(cx, y0, y1, w, T, t, lv, stripe, fins) {   /* a square sail with a breathing belly */
    for (var y = y0; y <= y1; y++) { var k = (y - y0) / (y1 - y0), bel = Math.round(Math.sin(k * Math.PI) * (2 + Math.sin(T / 700 + cx) * 1)), ww = w + Math.round(k * 4), x0 = cx - (ww >> 1) + bel;
      r(x0, y, ww, 1, C.cr1); r(x0, y, 2, 1, C.cr0); r(x0 + ww - 3, y, 3, 1, C.cr2);
      if (stripe) { for (var s = 0; s < 3; s++) r(x0 + 5 + s * Math.floor((ww - 8) / 2.4), y, 3, 1, stripe); }
      if (t === 1 && lv < 6 && ((y === y0 + 6) || (y === y0 + 7))) r(x0 + 8, y, 5, 1, C.cr0); if (t === 1 && lv < 3 && y > y1 - 6 && y < y1 - 2) r(x0 + ww - 12, y, 4, 1, C.st1);
      if ((y - y0) % 7 === 6) r(x0 + 2, y, ww - 5, 1, C.cr0); }
    r(cx - (w >> 1) - 2, y0 - 2, w + 4, 2, C.w1); r(cx - (w >> 1) - 2, y0 - 2, w + 4, 1, C.w3);
    if (fins) for (var f = 0; f < Math.floor(w / 7); f++) { var fx = cx - (w >> 1) + 1 + f * 7; r(fx, y0 - 3, 5, 1, C.cu1); r(fx + 1, y0 - 4, 3, 1, C.cu1); r(fx + 1, y0 - 5, 2, 1, C.cu2); r(fx + 1, y0 - 6, 1, 1, C.cu2); }
  }
  function cannon(x, y, len, t) {   /* muzzle to the right; y = the floor. Tier II gets bands, tier III is half as big again with a flared dragon mouth */
    r(x, y - 3, 7 + (t >= 3 ? 2 : 0), 2, C.w2); r(x, y - 3, 7 + (t >= 3 ? 2 : 0), 1, C.w3); r(x, y - 1, 2, 1, C.ir0); r(x + 5 + (t >= 3 ? 2 : 0), y - 1, 2, 1, C.ir0);
    var h = t >= 3 ? 5 : t >= 2 ? 4 : 3; r(x - 1, y - 3 - h, len, h, C.ir1); r(x - 1, y - 3 - h, len, 1, C.ir2); r(x - 2, y - 2 - h, 1, h - 1, C.ir0);
    if (t >= 2) { r(x + 2, y - 3 - h, 1, h, sty()); r(x + len - 4, y - 3 - h, 1, h, sty()); }
    if (t >= 3) { r(x + len - 2, y - 5 - h, 3, h + 4, C.cu1); r(x + len - 2, y - 5 - h, 3, 1, C.cu2); r(x + len + 1, y - 4 - h, 1, 1, C.cr2); r(x + len + 1, y - 3, 1, 1, C.cr2); r(x + len - 1, y - 2 - h, 1, h - 1, C.ink); }
  }
  function flagWave(x, y, w, h, T, c, em) { for (var i = 0; i < w; i++) { var o = Math.round(Math.sin(T / 180 - i * .55) * (i / w) * 2); r(x + i, y + o, 1, h, (i % 5 === 4) ? C.sil2 : c); if (em && i > 2 && i < w - 2) { var m = (i - 3) / (w - 6); r(x + i, y + o + 1 + Math.round(m * (h - 3)), 1, 1, em); r(x + i, y + o + h - 2 - Math.round(m * (h - 3)), 1, 1, em); } } }
  var DRAW = {
    keel: function (t) { var y = 141; r(72, y + 1, 166, 2 + (t > 1 ? 1 : 0), t >= 2 ? C.ir1 : C.w1); r(72, y + 1, 166, 1, t >= 3 ? C.cu1 : t >= 2 ? C.ir2 : C.w2); if (t >= 2) for (var i = 0; i < 20; i++) r(76 + i * 8, y + 2, 1, 1, t >= 3 ? C.cu2 : C.ir0); if (t >= 3) { r(70, y - 1, 6, 5, C.cu1); r(70, y - 1, 6, 1, C.cu2); r(232, y - 1, 8, 5, C.cu1); r(232, y - 1, 8, 1, C.cu2); } },
    hull: function (t, lv) { var rows = Math.min(40, Math.max(lv, 1)), col = t >= 2 ? C.oak : C.pine, hi = t >= 2 ? C.w3 : C.w4;   /* one row of planks per level; tier II oak with nails and a painted line; tier III dragon scales and a pale belly */
      for (var i = 0; i < rows; i++) { var y = 143 - i, a = xl(y), b = xr(y), segs = [[a, b]];
        if (y >= 103 && y <= 139) segs = [[a, 101], [214, b]]; if (y >= 100 && y <= 118) segs[0] = [a, 59];
        for (var s = 0; s < segs.length; s++) { var x0 = segs[s][0], x1 = segs[s][1]; if (x1 < x0) continue; var w = x1 - x0 + 1;
          if (t >= 3) { if (y >= 132) { r(x0, y, w, 1, i % 4 === 3 ? C.cr0 : C.cr1); } else { r(x0, y, w, 1, y % 3 === 0 ? C.cu0 : C.cu1); if (y % 3 === 1) for (var x = x0 + ((y % 6 < 3) ? 1 : 5); x < x1 - 1; x += 8) r(x, y, 3, 1, C.cu2); } if (y === 131 || y === 132) r(x0, y, w, 1, sty()); continue; }
          r(x0, y, w, 1, i % 4 === 3 ? C.w1 : col); if (i % 4 === 0) r(x0, y, w, 1, hi);
          if (t >= 2) { if (i % 4 === 1) for (var xx = x0 + ((y * 7) % 9); xx < x1; xx += 11) r(xx, y, 1, 1, C.w0); if (y === 131 || y === 132) r(x0, y, w, 1, sty()); } } } },
    belt: function (t) { var cols = [0, 2, 4, 6][t]; for (var c = 0; c < cols; c++) for (var q = 0; q < 3; q++) { var x = 91 - c * 6, y = 121 + q * 6; if (x < xl(y + 5)) continue; r(x, y, 6, 6, C.ir0); r(x, y, 5, 5, C.ir1); r(x, y, 5, 1, t >= 3 ? C.cu1 : C.ir2); r(x + 1, y + 2, 1, 1, C.ir0); r(x + 3, y + 2, 1, 1, C.ir0); } },
    ram: function (t) { for (var y = 106; y <= 139; y++) { var x = xr(y), w = 1 + t; r(x - w + 1, y, w + 1, 1, y % 5 === 0 ? C.ir0 : C.ir1); r(x + 1, y, 1, 1, C.ir2); }   /* tier II a spike, tier III the dragon's lower jaw: three long teeth */
      if (t === 2) { for (var k = 0; k < 5; k++) { var yy = 120 + k; r(xr(yy), yy, Math.max(1, Math.round(10 - Math.abs(k - 2) * 4)), 1, k === 2 ? C.ir2 : C.ir1); } }
      if (t >= 3) for (var j = 0; j < 3; j++) { var ty = 111 + j * 9; for (var q = 0; q < 5; q++) r(xr(ty + q) + 1, ty + q, Math.max(1, 9 - Math.abs(q - 2) * 4), 1, q === 2 ? C.cr2 : C.cr1); r(xr(ty + 4) + 1, ty + 4, 3, 1, C.cr0); } },
    rudder: function (t) { var w = 3 + t, y0 = 128 - t * 3, y1 = 145; r(58 - w, y0, w, y1 - y0, C.w2); r(58 - w, y0, 1, y1 - y0, C.w3); r(57, y0 - 2, 2, y1 - y0 + 2, C.w1); if (t >= 2) { r(58 - w, y0 + 4, w + 1, 1, C.ir1); r(58 - w, y1 - 5, w + 1, 1, C.ir1); } if (t >= 3) { r(58 - w - 3, y1 - 9, 3, 8, C.cu1); r(58 - w - 3, y1 - 9, 3, 1, C.cu2); r(58 - w - 4, y1 - 5, 1, 4, C.cu0); r(58 - w, y0 + 10, w + 1, 1, C.cu1); } },
    sternart: function (t, lv, T) { r(53, 86, 5, 14, C.w2); r(53, 86, 1, 14, C.w3); r(54, 88, 3, 3, t >= 2 ? C.fire2 : C.w0); if (t >= 2) { r(54, 93, 3, 3, C.fire2); r(53, 91, 5, 1, C.cu1); r(53, 96, 5, 1, C.cu1); }   /* the stern grows the dragon's tail: a stub at tier II, a full curl with a fin at tier III */
      var path = t >= 3 ? [[55, 86], [50, 80], [46, 71], [46, 62], [50, 56], [56, 56], [58, 61], [54, 64]] : t === 2 ? [[55, 86], [51, 80], [49, 74]] : [], sw = Math.round(Math.sin(T / 700) * 1);
      for (var i = 0; i < path.length - 1; i++) { var a = path[i], b = path[i + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), th = Math.max(2, 5 - Math.floor(i * .6)); for (var k = 0; k <= n; k++) { var x = Math.round(a[0] + (b[0] - a[0]) * k / n) + (i > 3 ? sw : 0), y = Math.round(a[1] + (b[1] - a[1]) * k / n); r(x - 1, y - 1, th + 2, th + 2, C.cu0); } }
      for (i = 0; i < path.length - 1; i++) { a = path[i]; b = path[i + 1]; n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); th = Math.max(2, 5 - Math.floor(i * .6)); for (k = 0; k <= n; k++) { x = Math.round(a[0] + (b[0] - a[0]) * k / n) + (i > 3 ? sw : 0); y = Math.round(a[1] + (b[1] - a[1]) * k / n); r(x, y, th, th, C.cu1); r(x, y, 1, th, (y + x) % 3 === 0 ? C.cr1 : C.cu2); } }
      if (t >= 3) { r(51 + sw, 62, 2, 5, C.teal1); r(49 + sw, 64, 2, 5, C.teal1); r(47 + sw, 66, 2, 4, C.teal2); r(44, 66, 2, 1, C.teal1); r(43, 72, 3, 1, C.teal1); r(46, 78, 3, 1, C.teal1); } },
    cabin: function (t, lv) { var n = Math.min(14, 2 + Math.floor(lv / 2)), cs = [C.rust, C.teal1, C.ochre, C.cr1, C.cu1, C.teal0]; r(64, 92, 16, 1, C.w1); if (t >= 2) r(64, 96, 16, 1, C.w1);
      for (var i = 0; i < n; i++) { var sh = i < 7 ? 0 : 1; if (sh && t < 2) break; r(65 + (i % 7) * 2, sh ? 93 : 88 + (i % 3 === 1 ? 1 : 0), 1, sh ? 3 : 4 - (i % 3 === 1 ? 1 : 0), cs[(i * 5) % 6]); }
      if (t >= 2) { r(83, 95, 9, 1, C.w3); r(84, 96, 1, 3, C.w1); r(90, 96, 1, 3, C.w1); r(86, 92, 2, 3, C.cr1); r(86, 91, 2, 1, C.fire); }
      if (t >= 3) { r(88, 88, 6, 5, C.fire2); r(90, 88, 1, 5, C.cu1); r(88, 90, 6, 1, C.cu1); r(81, 90, 3, 3, C.teal1); r(82, 90, 1, 3, C.teal2); r(82, 93, 1, 2, C.cu1); } },
    maproom: function (t, lv) { r(68, 112, 16, 1, C.w3); r(69, 113, 1, 4, C.w1); r(82, 113, 1, 4, C.w1); r(70, 110, 10, 2, C.cr1); r(72, 110, 1, 1, C.rust); r(75, 111, 1, 1, C.rust); r(78, 110, 1, 1, C.rust);
      if (t >= 2) { r(86, 104, 8, 6, C.cr0); r(87, 105, 6, 4, C.cr1); line(88, 108, 92, 105, C.teal0); r(76, 103, 1, 3, C.ir0); r(75, 106, 3, 2, C.fire); }
      if (t >= 3) { r(63, 104, 9, 5, C.cr1); line(64, 105, 70, 107, C.rust); r(88, 112, 6, 5, C.cu1); r(90, 113, 2, 3, C.cr2); r(90, 111, 2, 1, C.cu2); } },
    gundeck: function (t, lv) { var n = t === 1 ? (lv >= 5 ? 2 : 1) : t === 2 ? (lv >= 17 ? 4 : 3) : 4; for (var i = 0; i < n; i++) cannon(196 - i * (t >= 3 ? 16 : 17), 120, t === 1 ? 9 : t === 2 ? 12 : 15, t);
      if (t >= 2) { var b = t === 2 ? 3 : 6; for (var k = 0; k < b; k++) r(136 + (k % 3) * 2 + (k >= 3 ? 1 : 0), 118 - (k >= 3 ? 2 : 0), 2, 2, C.ir0); } if (t >= 3) { r(134, 106, 1, 6, C.w1); r(135, 106, 5, 4, sty()); r(136, 107, 2, 1, C.cr2); } },
    bunks: function (t) { for (var i = 0; i < t; i++) { var x = 106 + i * 8, y = 108 + (i % 2) * 3; r(x, y, 1, 4, C.w1); r(x + 7, y, 1, 4, C.w1); r(x + 1, y + 2, 6, 2, C.cr1); r(x + 1, y + 3, 6, 1, C.cr0); r(x + 1, y + 1, 2, 1, C.teal1); } r(105, 106, 26, 1, C.w1); },
    hold: function (t, lv) { var n = t === 1 ? 1 + Math.min(3, Math.floor(lv / 3)) : t === 2 ? 5 + (lv >= 17 ? 1 : 0) : 8, P = [[130, 132], [138, 132], [146, 132], [134, 126], [154, 132], [142, 126], [162, 132], [150, 126]];
      for (var i = 0; i < n; i++) { var x = P[i][0], y = P[i][1]; r(x, y, 7, 6, C.w1); r(x, y, 6, 5, C.w3); r(x, y, 6, 1, C.w4); r(x + 2, y + 1, 1, 4, C.w2); r(x + 4, y + 1, 1, 4, C.w2); }
      if (t >= 2) { r(164, 131, 5, 7, C.w2); r(164, 131, 5, 1, C.ir1); r(164, 135, 5, 1, C.ir1); } if (t >= 3) { for (var k = 0; k < 9; k++) { line(130 + k * 4, 125, 133 + k * 4, 131, C.cr0); } r(130, 124, 36, 1, C.cr0); } },
    tank: function (t, lv, T) { var w = 10 + t * 3, h = 6 + t * 2, x = 105, y = 138 - h; r(x, y, w, h, t >= 3 ? C.cu1 : C.ir1); r(x + 1, y + 1, w - 2, h - 2, C.teal1); r(x + 1, y + 1, w - 2, 1, C.teal2);
      for (var i = 0; i < t; i++) { var fx = x + 2 + Math.round((Math.sin(T / (900 + i * 260) + i * 2) * .5 + .5) * (w - 6)), fy = y + 2 + i * 2 + (t === 1 ? 1 : 0), d = Math.cos(T / (900 + i * 260) + i * 2) > 0; r(fx, fy, 2, 1, i === 1 ? C.cr2 : C.fire); r(d ? fx - 1 : fx + 2, fy, 1, 1, C.cu0); }
      if (t >= 3) r(x + w - 3, y + h - 2 - Math.floor((T / 160) % (h - 3)), 1, 1, C.cr2); },
    vault: function (t, lv, T) { r(176, 136, 10 + t * 8, 2, C.ochre); for (var i = 0; i < 4 + t * 6; i++) { var a = hsh(i, 5), px = 176 + Math.floor(a * (9 + t * 8)), py = 135 - Math.floor(hsh(i, 9) * t * 2 * (1 - Math.abs(a - .5) * 1.6)); r(px, py, 2, 1, i % 3 ? C.ochre : C.ochre2); }
      function chest(x, y, w) { r(x, y, w, 6, C.w1); r(x, y + 1, w, 1, C.cu1); r(x, y + 3, w, 1, C.w2); r(x + (w >> 1), y + 2, 1, 2, C.cu2); }
      chest(178, 130, 8); if (t >= 2) chest(190, 131, 8); if (t >= 3) { chest(198, 126, 11); r(199, 125, 9, 1, C.ochre2); if (Math.floor(T / 300) % 4 === 0) r(203, 123, 1, 1, C.cr2); } },
    anchor: function (t) { var x = 229, y = 106, L = 7 + t * 4, th = t >= 3 ? 2 : 1, aw = 1 + t * 2, col = t >= 3 ? C.cu1 : C.ir1, hi = t >= 3 ? C.cu2 : C.ir2; for (var i = 0; i < L - 5; i += 2) r(x, y + i, th, 1, C.ir2); r(x - 1, y + L - 6, th + 2, 2, t >= 2 ? hi : C.ir1); r(x, y + L - 4, th, 7, C.ir1); r(x - 2, y + L - 2, th + 4, 1, C.ir0);
      r(x - aw, y + L + 2, aw * 2 + th, 1 + (t >= 2 ? 1 : 0), col); r(x - aw, y + L - 1, 1 + (t >= 3 ? 1 : 0), 3, hi); r(x + aw + th - 1 - (t >= 3 ? 1 : 0), y + L - 1, 1 + (t >= 3 ? 1 : 0), 3, hi); if (t >= 3) { r(x - aw - 1, y + L - 2, 2, 1, C.cr2); r(x + aw + th - 1, y + L - 2, 2, 1, C.cr2); } },
    shields: function (t) { var n = t * 2, cs = [C.teal1, C.rust, C.cr0]; for (var i = 0; i < n; i++) { var x = 110 + i * 6, y = 97; r(x + 1, y, 3, 5, cs[i % 3]); r(x, y + 1, 5, 3, cs[i % 3]); r(x + 2, y + 2, 1, 1, C.cr2); r(x + 1, y + 4, 3, 1, C.ir0); } },
    mizzensail: function (t, lv, T) { line(60, 72, 90, 44, C.w1); line(60, 71, 90, 43, C.w3); var n = 12 + t * 5; for (var i = 0; i < n; i++) { var k = i / n, x0 = Math.round(62 + k * 26), top = Math.round(72 - k * 27), b = Math.round(Math.sin(T / 650 + k * 3) * 1); r(x0, top, 1, Math.max(1, Math.round((78 - top) * (1 - k * .55))) + b, i % 6 === 5 ? C.cr0 : C.cr1); }
      if (t >= 2) { for (var q = 0; q < 14; q++) r(66 + q, 74 - Math.round(q * .9), 1, 2, sty()); r(72, 66, 5, 2, C.fire); r(73, 64, 3, 2, C.fire); } if (t >= 3) { r(70, 62, 2, 3, C.cu1); r(77, 62, 2, 3, C.cu1); r(74, 61, 1, 3, C.fire2); r(74, 68, 1, 4, C.rust); r(72, 70, 1, 3, C.rust); r(76, 70, 1, 3, C.rust); } },
    mainsail: function (t, lv, T) {   /* I one small patched sail; II two clean sails with the master's band; III two huge striped fin sails with the dragon's eye */
      if (t === 1) { sail(152, 68, 90, 30, T, 1, lv, 0); return; }
      if (t === 2) { sail(152, 64, 90, 38, T, 2, lv, 0); sail(152, 40, 60, 28, T + 400, 2, lv, 0); r(134, 76, 40, 3, sty()); return; }
      sail(152, 64, 91, 46, T, 3, lv, sty(), 1); sail(152, 38, 60, 36, T + 400, 3, lv, sty(), 1); r(146, 71, 13, 11, C.cr2); r(148, 73, 9, 7, C.cu1); r(151, 73, 3, 7, C.ink); r(149, 74, 1, 1, C.cr2); },
    foresail: function (t, lv, T) { sail(214, 62, 84, t >= 3 ? 34 : t === 2 ? 28 : 22, T + 200, 2, 9, t >= 3 ? sty() : 0, t >= 3); if (t >= 2) sail(214, 40, 58, 22 + t, T + 700, 2, 9, t >= 3 ? sty() : 0, t >= 3);
      if (t >= 3) { for (var i = 0; i < 34; i++) { var x = 232 + i, h = Math.round((34 - i) * .9); r(x, Math.round(46 + i * 1.02), 1, Math.max(1, h), i % 7 === 6 ? C.cr0 : C.cr1); } } },
    nest: function (t) { r(146, 28, 13, 1, C.w1); r(147 - t, 25, 11 + t * 2, 3, C.w2); r(147 - t, 25, 11 + t * 2, 1, C.w4); for (var i = 0; i < 4 + t; i++) r(148 - t + i * 3, 26, 1, 2, C.w1);
      if (t >= 2) { r(146 - t, 19, 1, 6, C.w1); r(157 + t, 19, 1, 6, C.w1); r(144 - t, 18, 17 + t * 2, 1, C.rust); r(146 - t, 17, 13 + t * 2, 1, C.rust); } if (t >= 3) { r(158, 22, 6, 2, C.cu1); r(163, 21, 1, 4, C.cu2); r(149, 21, 2, 3, C.fire2); r(148, 16, 9, 1, C.cu1); } },
    swivel: function (t) { r(208, 32, 13, 2, C.w2); r(208, 32, 13, 1, C.w4); r(214, 28, 1, 4, C.ir0); r(212, 26, 6 + t * 2, 2, C.ir1); r(212, 26, 6 + t * 2, 1, C.ir2); if (t >= 2) r(211, 25, 1, 4, C.cu1); if (t >= 3) { r(217 + t * 2, 25, 2, 4, C.cu2); r(206, 30, 2, 2, C.ir0); r(206, 28, 2, 2, C.ir0); } },
    blackflag: function (t, lv, T) { r(153, 3, 1, 12, C.w1); flagWave(154, 4, 12 + t * 4, 6 + t * 2, T, '#2B2430', C.cr2); },
    flag1: function (t, lv, T) { pennant(127, 23, C.teal1, T); }, flag2: function (t, lv, T) { pennant(109, 28, C.rust, T); }, flag3: function (t, lv, T) { pennant(91, 34, C.cu2, T); },
    winch: function (t) { r(113, 92, 2, 8, C.w1); r(122, 92, 2, 8, C.w1); r(114, 93 - t, 9, 3 + t, C.cr0); r(114, 93 - t, 9, 1, C.cr1); for (var i = 0; i < 4; i++) r(115 + i * 2, 94 - t, 1, 2 + t, C.st1); r(124, 90, 1, 5, C.ir1); r(124, 89, 3, 1, C.ir1); if (t >= 3) { r(111, 89, 3, 3, C.cu1); r(112, 90, 1, 1, C.cu2); r(112, 86, 12, 1, C.cu1); r(118, 84, 1, 3, C.cu1); } },
    deckguns: function (t) { var n = t === 1 ? 2 : 3, gap = t === 3 ? 12 : 10; for (var i = 0; i < n; i++) cannon(163 + i * gap, 100, t === 3 ? 9 : 6 + t, t); },
    bell: function (t, lv, T) { r(198, 84, 1, 16, C.w1); r(206, 84, 1, 16, C.w1); r(197, 83, 11, 2, C.w2); r(197, 83, 11, 1, C.w4); var s = Math.round(Math.sin(T / 420) * 1); r(201 + s, 86, 3, 1, C.cu0); r(200 + s, 87, 5, 4, C.cu1); r(200 + s, 87, 1, 4, C.cu2); r(199 + s, 91, 7, 1, C.cu1); r(202 + s * 2, 92, 1, 2, C.ir0); },
    mortar: function (t) { r(220, 89, 10, 3, C.w2); r(220, 89, 10, 1, C.w4); var h = 3 + t; r(222, 89 - h, 5 + t, h, C.ir1); r(222, 89 - h, 1, h, C.ir2); r(221, 88 - h, 7 + t, 1, t >= 2 ? C.cu1 : C.ir0); if (t >= 3) { r(221, 85, 8 + t, 1, C.cu2); r(224, 82, 3, 1, C.ir0); } },
    bowchaser: function (t) { r(236, 88, 12, 4, C.w2); r(236, 88, 12, 1, C.w4); r(237, 91, 3, 1, C.ir0); r(244, 91, 3, 1, C.ir0); var L = 16 + t * 4, h = 3 + t; r(236, 88 - h, L, h, C.ir1); r(236, 88 - h, L, 1, C.ir2); r(235, 89 - h, 1, h - 1, C.ir0); r(240, 88 - h, 2, h, C.cu1); if (t >= 2) r(236 + L - 6, 88 - h, 2, h, C.cu1); if (t >= 3) { r(236 + L - 3, 87 - h, 3, h + 2, C.cu2); r(248, 87 - h, 2, h + 1, C.cu1); } },
    tree: function (t, lv, T) { r(86, 80, 8, 4, C.cu0); r(85, 79, 10, 2, C.cu1); r(89, 78 - t * 3, 2, t * 3 + 1, C.w1); var R = 3 + t, cy = 76 - t * 3, sw = Math.round(Math.sin(T / 900) * .6);
      for (var y = -R; y <= R; y++) { var w = Math.round(Math.sqrt(R * R - y * y) * 1.25); r(90 - w + sw, cy + y, w * 2, 1, y < -1 ? C.leaf1 : C.leaf0); } var nf = Math.min(6, t + Math.floor(lv / 8));
      for (var i = 0; i < nf; i++) { r(90 + Math.round((hsh(i, 3) - .5) * R * 2) + sw, cy + Math.round((hsh(i, 8) - .4) * R * 1.3), 2, 2, C.cu2); } },
    lantern: function (t, lv, T) { r(64, 70 - t * 2, 1, 14 + t * 2, C.ir0); var f = (Math.floor(T / 110) % 3), col = t >= 3 ? C.teal2 : C.fire2, col2 = t >= 3 ? C.teal1 : C.fire;
      function box(x, y, s) { r(x - 1, y - 1, s + 2, 1, t >= 2 ? C.cu1 : C.ir1); r(x, y, s, s + 1, col2); r(x + (f % 2), y + (f === 2 ? 1 : 0), s - 1, s, col); r(x - 1, y + s + 1, s + 2, 1, t >= 2 ? C.cu1 : C.ir1); r(x - 1, y, 1, s + 1, C.ir0); r(x + s, y, 1, s + 1, C.ir0); }
      box(63, 66 - t * 2, 2 + (t >= 2 ? 1 : 0)); if (t >= 3) { r(61, 70, 7, 1, C.ir0); box(60, 71, 2); box(66, 71, 2); } },
    nets: function (t, lv, T) { line(58, 90, 40, 86, C.w1); line(58, 91, 40, 87, C.w3); r(57, 88, 2, 5, C.w1); var sw = Math.round(Math.sin(T / 800) * 1), cx = 40 + sw, R = 4 + t * 2, top = 94; line(40, 87, cx, top, C.cr0);
      for (var y = 0; y <= R * 2 + 2; y++) { var k = y / (R * 2 + 2), w = Math.round(Math.sin(Math.pow(k, .7) * Math.PI) * R); for (var x = -w; x <= w; x++) if (((x + y) & 1) === 0 || Math.abs(x) === w) r(cx + x, top + y, 1, 1, C.cr0); }
      var nf = Math.min(7, t + Math.floor(lv / 3)); for (var i = 0; i < nf; i++) { var fx = cx - R + 2 + Math.floor(hsh(i, 2) * (R * 2 - 4)), fy = top + R + 1 + Math.floor(hsh(i, 6) * (R - 1)) - (i > 3 ? 3 : 0); r(fx, fy, 3, 1, i % 2 ? C.teal2 : C.fire); r(fx + 1, fy - 1, 1, 1, i % 2 ? C.teal1 : C.cu1); }
      if (t >= 3 && Math.floor(T / 200) % 5 === 0) r(cx, top + R * 2 + 4 + (Math.floor(T / 50) % 4), 1, 2, C.sea2); },
    figure: function (t) { spr(FIG[t - 1], FIGP[t - 1], 258, t === 1 ? 91 : t === 2 ? 84 : 77); }
  };
  function pennant(x, y, c, T) { var s = Math.round(Math.sin(T / 300 + x) * 1); r(x + 3, y - 3, 1, 4, C.cr0); for (var i = 0; i < 7; i++) { var w = 7 - i; r(x + ((7 - w) >> 1) + (i > 3 ? s : 0), y + 1 + i, Math.max(1, w), 1, i % 3 === 2 ? C.cr1 : c); } }
  var ZORDER = ['keel', 'hull', 'belt', 'ram', 'rudder', 'sternart', 'cabin', 'maproom', 'gundeck', 'bunks', 'hold', 'tank', 'vault', 'anchor', 'shields', 'mizzensail', 'mainsail', 'foresail', 'nest', 'swivel', 'blackflag', 'flag1', 'flag2', 'flag3', 'winch', 'deckguns', 'bell', 'mortar', 'bowchaser', 'tree', 'lantern', 'nets', 'figure'];

  // ===================== STATE =====================
  var P = null, host = null, root = null, cv = null, mini = null, miniG = null, api = null, raf = 0, last = 0, T = 0, frozen = false, hit = 0, shake = 0, open = false;
  var vis = {}, sel = null, mode = 'part', flagPick = null, parts = [], timers = [], crabs = [], pops = [], popEl = null, popUntil = 0, bars = 0, barsTo = 0, dim = 0, dimTo = 0, flashA = 0;
  var crane = { x: 250, to: 250, drop: null }, jolt = {}, silCache = {}, gull = null, gullAt = 0, mouse = 0, els = {}, hold = null, beliShown = 0, lastBuyAt = -1e9, forceMaster = false, errors = [], hudOut = 0, stats = { taps: 0, builds: 0, firstReward: null, t0: 0 };
  function lv(u) { return P.upgrades[u.real] || 0; }
  function unlocked(u) { return u.tier === 1 || (u.tier === 2 && P.bossesBeaten >= KNOB.tier2Bosses) || (u.tier === 3 && P.bossesBeaten >= KNOB.tier3Bosses); }
  function cost(u, l) { return Math.floor(u.base * Math.pow(u.growth, l) * (!P.shipFlag ? 1 : P.shipFlag === u.branch ? 1 - KNOB.flagCut : 1 + KNOB.otherTax)); }
  function canBuy(u) { return unlocked(u) && lv(u) < u.max && P.beli >= cost(u, lv(u)); }
  function maxCount(u) { if (!unlocked(u)) return 0; var l = lv(u), b = P.beli, n = 0; while (l < u.max) { var c = cost(u, l); if (b < c) break; b -= c; l++; n++; } return n; }
  function nextMs(u, l) { for (var i = 0; i < 3; i++) if (u.ms[i] > l) return u.ms[i]; return null; }

  function fmt(n) { if (n < 10000) return Math.round(n).toLocaleString('en-US'); var u = ['K', 'M', 'B', 'T'], i = -1; while (n >= 1000 && i < 3) { n /= 1000; i++; } return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + u[i]; }
  function eff(u, l) { var v = Math.round(u.per * l * 10) / 10; return (u.unit.indexOf('FASTER') > 0 ? '-' : '+') + v + u.unit; }
  function after(ms, fn) { timers.push({ at: T + ms, fn: fn }); }

  // ---------- sound (files that already exist; nothing generated). 310-C: 'slam' removed from the map: final/slam.webm does not exist (a 404 in the game); snd('slam') now stays silent, as it always sounded
  var ac = null, buf = {}, SND = { hit: 'final/hit.webm', coins: 'final/coins.webm', ding: 'final/ding.webm', fanfare: 'final/fanfare.webm', tap: 'final/ui_tap.webm', unlock: 'final/unlock.webm', drum: 'final/drum.webm', plop: 'final/plop.webm' }, played = [];
  function wake() { if (ac || !(window.AudioContext || window.webkitAudioContext)) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); Object.keys(SND).forEach(function (k) { fetch((api && api.sfx || '../../../sfx/') + SND[k]).then(function (x) { return x.arrayBuffer(); }).then(function (b) { return ac.decodeAudioData(b); }).then(function (b) { buf[k] = b; }).catch(function () { }); }); } catch (e) { } }
  function snd(k, vol, rate) { played.push(k); if (played.length > 60) played.shift(); if (!ac || !buf[k]) return; try { var s = ac.createBufferSource(), gn = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate || 1; gn.gain.value = vol === undefined ? .5 : vol; s.connect(gn); gn.connect(ac.destination); s.start(); } catch (e) { } }

  // ---------- pixel particles (squares on the art grid; Roblox: pooled square ImageLabels, or ParticleEmitter2D with a square texture)
  function spark(x, y, n, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = rr(o.a0 === undefined ? -Math.PI : o.a0, o.a1 === undefined ? 0 : o.a1), v = rr(o.v0 || 20, o.v1 || 70); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 160 : o.g, life: rr(o.l0 || 220, o.l1 || 520), age: 0, c: o.cols ? o.cols[(rnd() * o.cols.length) | 0] : [C.fire2, C.fire, C.cr2][(rnd() * 3) | 0], s: o.s || 1 }); } }
  function dust(x, y, n) { for (var i = 0; i < n; i++) parts.push({ x: x + rr(-8, 8), y: y, vx: rr(-26, 26), vy: rr(-14, -2), g: -6, life: rr(380, 800), age: 0, c: [C.st3, C.st2, C.cr0][(rnd() * 3) | 0], s: 2, puff: 1 }); }
  function coin(x0, y0, x1, y1, delay, cb) { parts.push({ fly: 1, x0: x0, y0: y0, x1: x1, y1: y1, age: -delay, life: 300, cb: cb, x: x0, y: y0 }); }

  // ---------- silhouettes: a part drawn at its grandest tier, flattened to one colour (locked) or to a dashed chalk outline (not built yet)
  var UNB = { open: 'ribs', locked: 'plan' };   /* picked on lab sheet unbuilt_variants.png */
  function silhouette(u, kind) { var style = kind === 'chalk' ? UNB.open : UNB.locked, key = u.id + kind + style; if (silCache[key]) return silCache[key];
    var c = document.createElement('canvas'); c.width = 320; c.height = 180; var keep = g; g = c.getContext('2d'); DRAW[u.id](kind === 'chalk' ? 1 : 3, kind === 'chalk' ? 1 : u.max, 0); g = keep;
    var x = c.getContext('2d'), d = x.getImageData(0, 0, 320, 180), a = d.data, o = new Uint8ClampedArray(a.length), W = 320;
    function on(i, j) { return i >= 0 && j >= 0 && i < 320 && j < 180 && a[(j * W + i) * 4 + 3] > 0; }
    function put(k, hex, al) { o[k] = parseInt(hex.substr(1, 2), 16); o[k + 1] = parseInt(hex.substr(3, 2), 16); o[k + 2] = parseInt(hex.substr(5, 2), 16); o[k + 3] = al === undefined ? 255 : al; }
    /* grow the shape by one pixel first, so thin parts still give a closed outline */
    var m = new Uint8Array(320 * 180), i, j2; for (j2 = 0; j2 < 180; j2++) for (i = 0; i < 320; i++) if (on(i, j2) || on(i - 1, j2) || on(i + 1, j2) || on(i, j2 - 1) || on(i, j2 + 1)) m[j2 * W + i] = 1;
    function in_(i, j) { return i >= 0 && j >= 0 && i < 320 && j < 180 && m[j * W + i]; }
    for (var jj = 0; jj < 180; jj++) for (i = 0; i < 320; i++) { if (!in_(i, jj)) continue; var k = (jj * W + i) * 4, edge = !in_(i - 1, jj) || !in_(i + 1, jj) || !in_(i, jj - 1) || !in_(i, jj + 1);
      if (style === 'chalk') { if (edge) put(k, '#FFF3D6'); else put(k, '#FFF3D6', (i + jj * 3) % 6 === 0 ? 150 : 40); }                                  /* A: a chalk drawing with light hatching */
      else if (style === 'ribs') { if (edge) put(k, '#7C4F29'); else if (i % 5 === 0 || jj % 7 === 0) put(k, '#A8733E'); }                                /* B: a bare wooden frame */
      else if (style === 'plan') { if (edge) put(k, '#D6F4F0', 235); else put(k, '#D6F4F0', (i + jj) % 4 === 0 ? 120 : 56); }                              /* C: a pale ghost of the plan */
      else if (style === 'canvas') { if (edge) put(k, '#5A3618'); else if ((i + jj) % 9 === 0 || (i - jj + 900) % 9 === 0) put(k, '#8C7B66'); else put(k, jj % 3 === 0 ? '#C9B58A' : '#D9C79E'); } /* D: wrapped in canvas and rope */
      else { if (edge || ((i + jj) & 1)) put(k, edge ? '#1B1620' : '#2E2636'); } }                                                                         /* the first try: a dark dither (rejected: reads as a glitch) */
    x.putImageData(new ImageData(o, 320, 180), 0, 0); return (silCache[key] = c); }

  // ===================== THE SCENE =====================
  function drawFar(par) {
    var bands = ['#E8704A', '#F08A52', '#F6A45E', '#FABE72', '#FDD58C', '#FFE9AE'], y = 0; for (var i = 0; i < 6; i++) { var h = [14, 13, 12, 11, 10, 12][i]; r(0, y, 320, h, bands[i]); y += h; }
    r(246 + par, 20, 14, 14, '#FFF6D8'); r(248 + par, 18, 10, 18, '#FFF6D8'); r(244 + par, 22, 18, 10, '#FFF6D8');   /* the sun: a stepped disc */
    for (var c = 0; c < 4; c++) { var cx = ((c * 97 + T / (900 + c * 300)) % 380) - 40 + par, cy = 12 + c * 11; r(cx, cy, 26, 3, '#FFE2B8'); r(cx + 4, cy - 2, 14, 2, '#FFE2B8'); r(cx + 2, cy + 3, 18, 1, '#F2A878'); }
    r(0, 70, 320, 28, C.sea1); r(0, 70, 320, 1, C.sea2); r(0, 84, 320, 14, C.sea0);
    for (var w = 0; w < 26; w++) { var wx = (w * 53 + Math.floor(T / (140 + (w % 3) * 60))) % 330 - 6, wy = 72 + (w * 7) % 24; r(wx + par, wy, 4 + (w % 3) * 2, 1, wy < 84 ? C.sea2 : C.sea1); }
    r(18 + par, 62, 30, 8, '#B8605A'); r(24 + par, 58, 16, 4, '#B8605A'); r(30 + par, 55, 6, 3, '#B8605A');   /* a far island */
    var sx = ((T / 260) % 420) - 50 + par; r(sx, 66, 14, 3, C.w1); r(sx + 4, 56, 1, 10, C.w1); r(sx + 5, 57, 6, 7, C.cr1); r(sx - 1, 59, 4, 5, C.cr0);   /* a far ship passing */
    for (var b = 0; b < 3; b++) { var bx = ((T / (38 + b * 9) + b * 130) % 400) - 40 + par, by = 26 + b * 13 + Math.round(Math.sin(T / 500 + b) * 3), f = Math.floor(T / 180 + b) % 2; r(bx, by + f, 2, 1, C.cr2); r(bx + 3, by + f, 2, 1, C.cr2); r(bx + 2, by + 1 - f, 1, 1, C.st0); }
  }
  function drawDock() {
    r(0, 96, 320, 54, C.st1); r(0, 96, 320, 2, C.st3); r(0, 98, 320, 1, C.st0);     /* the basin's back wall */
    for (var j = 0; j < 7; j++) for (var i = 0; i < 12; i++) { var bx = i * 28 + (j % 2) * 14 - 6, by = 100 + j * 7; r(bx, by + 6, 28, 1, C.st0); r(bx, by, 1, 6, C.st0); if (hsh(i, j) > .7) r(bx + 3, by + 2, 9, 3, C.st2); }
    for (var a = 0; a < 5; a++) { var ax = 14 + a * 68; r(ax, 118, 18, 32, C.st0); r(ax + 2, 116, 14, 2, C.st0); r(ax + 4, 114, 10, 2, C.st0); r(ax + 2, 120, 14, 30, '#3A322E'); }   /* drain arches */
    for (var p = 0; p < 9; p++) { r(8 + p * 38, 91, 4, 5, C.ir0); r(7 + p * 38, 90, 6, 2, C.ir1); }      /* bollards on the quay */
    r(0, 150, 320, AH - 150, C.st2); r(0, 150, 320, 1, C.st3); for (var k = 0; k < 7; k++) { r(0, 157 + k * 7, 320, 1, C.st1); for (var q = 0; q < 9; q++) r(q * 40 + (k % 2) * 20, 151 + k * 7, 1, 6, C.st1); }
    r(60, 152, 190, 3, '#7FB3AE'); r(66, 152, 60, 1, C.sea2); r(150, 153, 40, 1, C.sea2); r(40, 166, 26, 2, '#7FB3AE'); r(236, 170, 40, 2, '#7FB3AE');     /* puddles: the dock was just drained */
    for (var s = 0; s < 7; s++) { var kx = 76 + s * 26; r(kx, 146, 8, 4, C.w1); r(kx, 146, 8, 1, C.w3); r(kx + 1, 150, 6, 1, C.st0); }      /* keel blocks */
    for (var e = 0; e < 5; e++) { var px = 82 + e * 36; line(px - 12, 150, px, 128 + (e === 0 || e === 4 ? 4 : 10), C.w1); line(px - 11, 150, px + 1, 128 + (e === 0 || e === 4 ? 4 : 10), C.w3); }  /* shores holding the hull */
  }
  function drawShipBase() {
    for (var y = 100; y <= 143; y++) r(xl(y), y, xr(y) - xl(y) + 1, 1, C.in0);
    for (var x = 62; x <= 258; x += 8) for (var yy = 101; yy <= 143; yy++) if (x >= xl(yy) && x <= xr(yy)) r(x, yy, 1, 1, C.rib);
    for (var s = 112; s <= 136; s += 12) r(xl(s), s, xr(s) - xl(s) + 1, 1, C.w1);
    r(102, 103, 112, 37, C.room); for (var i = 0; i < 14; i++) r(102 + i * 8, 103, 1, 37, C.room2); r(102, 120, 112, 2, C.w2); r(102, 120, 112, 1, C.w3); r(102, 138, 112, 2, C.w1);   /* the cut-open decks */
    for (var b = 0; b < 5; b++) { r(124 + b * 22, 103, 2, 17, C.w1); r(124 + b * 22, 122, 2, 16, C.w1); }
    r(58, 84, 41, 17, C.w2); r(58, 84, 41, 1, C.w4); r(58, 100, 41, 1, C.w1); r(61, 86, 36, 14, C.room); r(61, 86, 36, 1, C.w1);          /* the stern castle and its cabin */
    r(60, 101, 38, 18, C.w2); r(61, 102, 36, 16, C.room); r(61, 118, 37, 1, C.w1);
    r(218, 92, 43, 9, C.w2); r(218, 92, 43, 1, C.w4); r(258, 93, 4, 3, C.w1);                                                              /* the forecastle */
    r(98, 100, 120, 2, C.w3); r(98, 102, 120, 1, C.w1); for (var p = 0; p < 12; p++) r(100 + p * 10, 96, 1, 4, C.w1); r(98, 96, 120, 1, C.w2);      /* the main deck and its rail */
    for (var q = 0; q < 5; q++) r(60 + q * 9, 80, 1, 4, C.w1); r(58, 80, 41, 1, C.w2);
    line(256, 94, 294, 79, C.w1); line(256, 93, 294, 78, C.w3);                                                                              /* the bowsprit */
    r(73, 40, 2, 44, C.w1); r(73, 40, 1, 44, C.w3); r(151, 14, 3, 86, C.w1); r(151, 14, 1, 86, C.w3); r(213, 28, 2, 64, C.w1); r(213, 28, 1, 64, C.w3);   /* three masts */
    line(152, 16, 74, 40, C.w0); line(152, 16, 214, 30, C.w0); line(214, 30, 292, 79, C.w0); line(74, 42, 58, 80, C.w0); line(152, 20, 104, 96, C.w0); line(152, 20, 200, 96, C.w0);   /* stays */
    if (P.shipFlag) { r(214, 20, 1, 9, C.w1); flagWave(215, 20, 11, 6, T, BR[P.shipFlag].c, BR[P.shipFlag].c2); }
  }
  function drawScaffold(par) {
    function tower(x, flip) { r(x, 34, 3, 120, C.w1); r(x, 34, 1, 120, C.w3); r(x + 26, 50, 3, 104, C.w1); r(x + 26, 50, 1, 104, C.w3); for (var k = 0; k < 4; k++) { var y = 60 + k * 26; r(x - 2, y, 33, 3, C.w2); r(x - 2, y, 33, 1, C.w4); line(x + 2, y + 3, x + 26, y + 25, C.w1); } r(x + 6, 110, 6, 2, C.cr0); r(x + 14, 82, 5, 4, C.w3); }
    tower(4 + par, 0); tower(292 + par, 1);
    if (P.shipFlag) { var mb = Math.floor(T / 600) % 2; spr(MASTER[P.shipFlag], MASTERP[P.shipFlag], 11 + par, 47 + mb, false); }
    r(120, 5, 190, 3, C.w1); r(120, 5, 190, 1, C.w3); r(302 + par, 3, 6, 34, C.w1); line(305 + par, 8, 250, 5, C.w0); line(305 + par, 30, 276, 7, C.w1);   /* the crane's arm */
    var kx = 6 + par; r(kx + 4, 140, 14, 9, C.ir0); r(kx + 3, 139, 16, 2, C.ir1); r(kx + 2, 149, 3, 3, C.ir0); r(kx + 17, 149, 3, 3, C.ir0); var f = Math.floor(T / 120) % 3; r(kx + 7 + f, 151, 3, 2, C.fire); r(kx + 12 - f, 151, 2, 2, C.fire2);   /* the pitch kettle */
    for (var s = 0; s < 4; s++) { var a = ((T / 1400 + s / 4) % 1); r(kx + 9 + Math.round(Math.sin(a * 6 + s) * 3), 138 - Math.round(a * 30), 2 + Math.round(a * 3), 2 + Math.round(a * 2), a > .7 ? '#B9B2A4' : '#8F887C'); }
    r(300 + par, 156, 12, 12, C.w2); r(300 + par, 156, 12, 1, C.w4); r(300 + par, 160, 12, 1, C.ir1); r(300 + par, 165, 12, 1, C.ir1); r(286 + par, 160, 10, 8, C.w3); r(286 + par, 160, 10, 1, C.w4); r(288 + par, 162, 6, 1, C.w1);     /* a barrel and a crate in front */
  }
  function drawCrane() {
    var x = Math.round(crane.x), d = crane.drop, len = 14 + Math.round(Math.sin(T / 900) * 1);
    r(x - 3, 3, 7, 4, C.ir1); r(x - 3, 3, 7, 1, C.ir2);
    if (d) { var u = BY[d.id], k = clamp((T - d.t0) / d.dur, 0, 1), dy = Math.round(-(u.y + u.h + 12) * (1 - k * k * k)), top = u.y + dy; if (k < 1) { for (var y = 7; y < top - 1; y += 2) r(x, y, 1, 1, C.ir0); r(x - 1, top - 2, 3, 2, C.ir1); g.save(); g.translate(0, dy); DRAW[u.id](d.tier, d.lv, T); g.restore(); return; } }
    for (var yy = 7; yy < 7 + len; yy += 2) r(x, yy, 1, 1, C.ir0); r(x - 1, 7 + len, 3, 1, C.ir1); r(x + 1, 8 + len, 1, 2, C.ir1); r(x - 1, 10 + len, 2, 1, C.ir1);
  }
  /* ---------- THE FOUR STATES (understanding test U4). What a part IS (built or not) decides how solid it is; what you can DO decides its outline.
     OWNED: full colour + an ink outline + teal level pips.  CAN BUY: a green outline.  TOO DEAR: a dim outline.  LOCKED: no ghost at all, only a small padlock.  NEXT: one thick gold outline that pulses. */
  var OUT = { can: '#7CF29A', dear: '#8A4A3C', done: '#1E1410', next: '#FFD23F', next2: '#FFF3D6', sel: '#FFFFFF' };
  function stateOf(u) { if (!unlocked(u)) return 'lock'; var l = lv(u); if (l >= u.max) return 'done'; return P.beli >= cost(u, l) ? 'can' : 'dear'; }
  function shownLv(u) { return vis[u.id] === undefined ? lv(u) : vis[u.id]; }
  /* NEXT (U2): exactly one. The cheapest thing you can afford; if nothing, the one that is nearest in Beli, with how much is missing. A part flagged robux is never picked. */
  function nextUp() { var b = null, bc = 1e99, n = null, nc = 1e99; U.forEach(function (u) { if (u.robux || !unlocked(u) || lv(u) >= u.max) return; var c = cost(u, lv(u)); if (P.beli >= c) { if (c < bc) { bc = c; b = u; } } else if (c - P.beli < nc) { nc = c - P.beli; n = u; } }); return b ? { u: b, can: true, need: 0 } : n ? { u: n, can: false, need: nc } : null; }
  function best() { var n = nextUp(); return n && n.can ? n.u : null; }
  var maskCache = {};
  function ring(u, t, l, col, thick) {   /* the outline of a part as a small canvas: the pixels just outside its shape (1 or 2 px), in one flat colour */
    var key = u.id + ':' + t + ':' + (t ? l : 0) + ':' + col + ':' + thick + ':' + (P.shipFlag || ''); if (maskCache[key]) return maskCache[key];
    var pad = 16, x0 = Math.max(0, u.x - pad), y0 = Math.max(0, u.y - pad), w = Math.min(320 - x0, u.w + pad * 2), h = Math.min(AH - y0, u.h + pad * 2);
    var c = document.createElement('canvas'); c.width = 320; c.height = AH; var keep = g; g = c.getContext('2d'); DRAW[u.id](t || 1, t ? l : 1, 0); g = keep;
    var a = c.getContext('2d').getImageData(x0, y0, w, h).data, m = new Uint8Array(w * h), i, x, y, pass;
    var e = [999, 999, -1, -1]; for (i = 0; i < w * h; i++) { m[i] = a[i * 4 + 3] > 0 ? 1 : 0; if (m[i]) { x = i % w + x0; y = ((i / w) | 0) + y0; if (x < e[0]) e[0] = x; if (x > e[2]) e[2] = x; if (y < e[1]) e[1] = y; if (y > e[3]) e[3] = y; } } if (e[2] < 0) e = [u.x, u.y, u.x + u.w, u.y + u.h];
    function at(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? m[y * w + x] : 0; }
    for (pass = 0; pass < (t ? 0 : 1); pass++) { var m2 = new Uint8Array(m); for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (!m[y * w + x] && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) m2[y * w + x] = 1; m = m2; }
    var o = document.createElement('canvas'); o.width = w; o.height = h; var og = o.getContext('2d'); og.fillStyle = col;
    for (pass = 0; pass < thick; pass++) { var add = []; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (!m[y * w + x] && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || (pass === 0 && (at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1))))) add.push(y * w + x); for (i = 0; i < add.length; i++) { m[add[i]] = 1; og.fillRect(add[i] % w, (add[i] / w) | 0, 1, 1); } }
    return (maskCache[key] = { c: o, x: x0, y: y0, e: e }); }   /* e = the true extent of the drawn part (the pips and the ledger icon sit on it) */
  function extent(u, t, l) { return ring(u, t, l, OUT.done, 1).e; }
  function drawParts(only) {
    ZORDER.forEach(function (id) { var u = BY[id]; if (only && only !== id) return; var l = shownLv(u), t = tierOf(u, l);
      if (crane.drop && crane.drop.id === id && T - crane.drop.t0 < crane.drop.dur) return;
      if (!unlocked(u)) return;                                             /* LOCKED: nothing is drawn but a padlock (drawMarks) */
      if (t === 0) { g.drawImage(silhouette(u, 'chalk'), 0, 0); return; }   /* not built yet: a bare frame */
      var j = jolt[id] && T < jolt[id] ? 1 : 0; if (j) { g.save(); g.translate(0, 1); }
      if (!only) { var k = ring(u, t, l, OUT.done, 1); g.drawImage(k.c, k.x, k.y); }   /* every built part has an ink outline: it no longer melts into the wooden ship */
      DRAW[id](t, l, T); if (j) g.restore(); });
  }
  function pipsAt(u, t, l) { var e = extent(u, t, l), w = t * 4 + 1, x = clamp(((e[0] + e[2]) >> 1) - (w >> 1), 1, 318 - w), y = Math.min(AH - 6, e[3] - 2); r(x, y, w, 5, C.ink); for (var i = 0; i < t; i++) { r(x + 1 + i * 4, y + 1, 3, 3, C.teal1); r(x + 1 + i * 4, y + 1, 2, 2, C.teal2); } }   /* one teal pip per tier, on a small ink plate */
  function drawOutlines() {
    var nx = nextUp(), pulse = Math.floor(T / 300) % 2, late = [];
    ZORDER.forEach(function (id) { var u = BY[id]; if (!unlocked(u)) return; if (crane.drop && crane.drop.id === id) return; var l = Math.max(0, shownLv(u)), t = tierOf(u, l), st = stateOf(u);
      if ((nx && nx.u === u) || sel === u) { late.push([u, t, l]); return; }
      if (st === 'can') { var k = ring(u, t, l, OUT[st], 1); g.drawImage(k.c, k.x, k.y); } });
    /* ROUND 3: no level pips and no padlocks on the ship (a stranger read them as clutter); the ledger carries levels and locks */
    late.sort(function (a, b) { return (nx && a[0] === nx.u ? 1 : 0) - (nx && b[0] === nx.u ? 1 : 0); }).forEach(function (q) { var isN = nx && nx.u === q[0], k = ring(q[0], q[1], q[2], isN ? OUT.next : OUT.sel, isN ? 2 + pulse : 2); g.drawImage(k.c, k.x, k.y); });
  }
  function drawMarks() {
    if (show.id) return;
    U.forEach(function (u) { if (unlocked(u)) return; var far = false; if (u !== sel) return;   /* only the NEAREST locked tier shows its padlocks: fewer shapes at once */
      var x = u.x + (u.w >> 1) - 3, y = u.y + (u.h >> 1) - 4; r(x - 1, y + 2, 9, 7, C.ink); spr(LOCK, far ? { k: C.ink, c: C.st0, d: C.ink } : { k: C.ink, c: C.st3, d: C.st0 }, x, y); });
    drawOutlines();
    if (sel) { var u = sel, k = Math.floor(T / 220) % 2, x0 = u.x - 3 - k, y0 = u.y - 3 - k, x1 = u.x + u.w + 2 + k, y1 = u.y + u.h + 2 + k, c = C.cr2, L = 4;
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(function (q) { r(q[2] > 0 ? q[0] - 1 : q[0] - L, q[3] > 0 ? q[1] - 1 : q[1] - 1, L + 2, 3, C.ink); r(q[2] > 0 ? q[0] - 1 : q[0] - 1, q[3] > 0 ? q[1] - 1 : q[1] - L, 3, L + 2, C.ink); r(q[2] > 0 ? q[0] : q[0] - L + 1, q[1], L, 1, c); r(q[0], q[3] > 0 ? q[1] : q[1] - L + 1, 1, L, c); }); }
  }
  function crabFrame(c) { if (c.cheer > T) return 'yay'; if (c.fast > T) return Math.floor(T / 60 + c.i) % 2 ? 'up' : 'dn'; var d = c.sw - T; if (d > 50 && d <= 170) return 'wind'; if (d > 0 && d <= 50) return 'up'; if (d > -110 && d <= 0) return 'dn'; return c.moving ? (Math.floor(T / 90) % 2 ? 'a' : 'b') : (Math.floor(T / 420 + c.i) % 5 === 0 ? 'b' : 'a'); }
  function drawCrabs() { CRABP.t = P.shipFlag ? BR[P.shipFlag].hat : C.cr0; crabs.forEach(function (c) { var f = crabFrame(c), jy = c.cheer > T ? -Math.abs(Math.round(Math.sin((c.cheer - T) / 90) * 3)) : 0; spr(CRAB[f], CRABP, Math.round(c.x) - 6 + (f === 'dn' ? c.face : 0), Math.round(c.y) - 8 + jy, c.face < 0); }); }
  function drawGull() { if (!gull) return; var f = gull.fly ? (Math.floor(T / 100) % 2 ? 'f1' : 'f2') : 'sit'; spr(GULL[f], GULLP, Math.round(gull.x), Math.round(gull.y), gull.vx < 0); if (!gull.fly && !gull.paid) { r(gull.x + 1, gull.y + 6, 4, 4, C.w3); r(gull.x + 2, gull.y + 5, 2, 1, C.w1); r(gull.x + 2, gull.y + 7, 2, 1, C.ochre2); if (Math.floor(T / 250) % 2) r(gull.x + 6, gull.y - 2, 1, 1, C.teal2); } }
  function drawParticles() { parts.forEach(function (p) { if (p.age < 0) return; if (p.fly) { r(p.x - 1, p.y - 1, 3, 3, C.cu0); r(p.x - 1, p.y - 1, 2, 2, C.ochre2); r(p.x, p.y, 1, 1, C.ochre); return; } var k = p.age / p.life; if (p.puff) { var s = k < .5 ? 2 : 1; r(p.x, p.y, s, s, p.c); } else if (k < .8 || ((p.age / 40) | 0) % 2) r(p.x, p.y, p.s, p.s, p.c); }); }
  var CALM = .2;   /* SCENERY IS MUTED (U4, U10): one flat veil over sky, dock, scaffold and the bare ship, drawn before the parts, so the pressable parts are the saturated things */
  function render() {
    var sx = shake > .5 ? Math.round(rr(-shake, shake)) : 0, sy = shake > .5 ? Math.round(rr(-shake, shake)) : 0, par = Math.round(mouse * 2);
    g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, AH); g.translate(sx, sy);
    drawFar(-par); drawDock(); drawShipBase(); drawScaffold(par * 2);
    g.fillStyle = 'rgba(52,44,70,' + CALM + ')'; g.fillRect(-8, -8, 336, AH + 16);
    drawParts(); drawCrane(); drawCrabs(); drawGull();
    if (dim > .02) { g.fillStyle = 'rgba(12,8,14,' + (Math.round(dim * 6) / 10) + ')'; g.fillRect(-8, -8, 336, AH + 16); if (show.id) { drawParts(show.id); drawCrane(); drawCrabs(); } }
    drawMarks(); drawParticles();
    if (bars > .01) { var bh = Math.round(bars * 16); r(-8, -8, 336, bh + 8, '#0A0608'); r(-8, AH - bh, 336, bh + 8, '#0A0608'); }
    if (flashA > .05) { g.fillStyle = 'rgba(255,243,214,' + (Math.round(flashA * 4) / 4 * .45) + ')'; g.fillRect(-8, -8, 336, AH + 16); }
  }
  var show = { id: null }, camZ = 0, camAt = 0, S = 3, camO = [0, 0];   /* camZ: 0 = at rest, 1 and 2 = one and two whole pixel sizes closer */
  function cam(z, u) { camZ = z; if (u && cv) { camO = [(u.x + u.w / 2) * S, (u.y + u.h / 2) * S]; cv.style.transformOrigin = camO[0] + 'px ' + camO[1] + 'px'; } }

  // ===================== THE CREW =====================
  function crewSize() { var n = 0; U.forEach(function (u) { n += tierOf(u, lv(u)); }); return Math.min(9, 3 + Math.floor(n / 5)); }
  function syncCrew() { var n = crewSize(); while (crabs.length < n) { var i = crabs.length; crabs.push({ i: i, x: 40 + i * 30, y: 150 + (i % 3) * 8, tx: 0, ty: 0, moving: false, job: null, idleAt: T + rr(500, 3000), sw: -1e9, fast: 0, cheer: 0, face: 1 }); } }
  function post(u, k) { var side = k % 2 ? 1 : -1, off = Math.floor(k / 2) * 9; return [clamp(u.x + (side < 0 ? -3 - off : u.w + 3 + off), 8, 312), clamp(u.y + u.h + (k % 3), 20, 176)]; }
  function callCrew(u, n) { var free = crabs.slice().sort(function (a, b) { return Math.abs(a.x - u.x) - Math.abs(b.x - u.x); }); for (var i = 0; i < Math.min(n, free.length); i++) { var c = free[i], p = post(u, i); c.tx = p[0]; c.ty = p[1]; c.moving = true; c.job = u.id; c.idleAt = T + 2600; c.face = p[0] < u.x ? 1 : -1; } }
  function stepCrew(dt) { crabs.forEach(function (c) {
    if (!c.moving && T > c.idleAt) { c.job = null; if (rnd() < .5) { var bu = U[(rnd() * U.length) | 0]; if (unlocked(bu) && lv(bu) > 0) { var p = post(bu, c.i); c.tx = p[0]; c.ty = p[1]; c.tap = bu.id; } else { c.tx = rr(30, 290); c.ty = rr(152, 174); c.tap = null; } } else { c.tx = rr(30, 290); c.ty = rr(152, 174); c.tap = null; } c.moving = true; c.idleAt = T + rr(2500, 6000); c.face = c.tx > c.x ? 1 : -1; }
    if (c.moving) { var dx = c.tx - c.x, dy = c.ty - c.y, d = Math.sqrt(dx * dx + dy * dy), sp = (c.job ? 420 : 34) * dt / 1000; if (d <= sp) { c.x = c.tx; c.y = c.ty; c.moving = false; if (c.job) { c.sw = T + 170; c.face = BY[c.job].x + BY[c.job].w / 2 > c.x ? 1 : -1; after(170, function () { spark(c.x + c.face * 7, c.y - 3, 4, { v0: 10, v1: 50 }); snd('hit', .15, rr(1.1, 1.4)); }); } if (c.tap && !c.job) { c.sw = T + 170; c.face = BY[c.tap].x > c.x ? 1 : -1; after(170, function () { spark(c.x + c.face * 7, c.y - 3, 2, { v0: 10, v1: 30 }); }); c.idleAt = Math.min(c.idleAt, T + 900); c.tapN = (c.tapN || 0) + 1; if (c.tapN % 3) c.moving = true; } } else { c.x += dx / d * sp; c.y += dy / d * sp; } } }); }
  function strike(u, big) { jolt[u.id] = T + 70; var px = u.x + rr(2, Math.max(3, u.w - 2)), py = u.y + rr(1, Math.max(2, u.h - 1)); spark(px, py, big ? 14 : 6, { v1: big ? 110 : 70 }); snd('hit', big ? .5 : .28, rr(.9, 1.25)); if (big) shake = Math.max(shake, 2); }

  // ===================== BUYING =====================
  function pay(u, n) { var l = lv(u), spent = 0, got = 0; while (got < n && l < u.max) { var c = cost(u, l); if (P.beli < c) break; P.beli -= c; spent += c; l++; got++; } P.upgrades[u.real] = l; return { n: got, spent: spent }; }
  function build(u, count) {
    if (!open || !u) return 0; var l0 = lv(u), t0 = tierOf(u, l0), want = count === 'max' ? maxCount(u) : (count || 1);
    if (!unlocked(u) || l0 >= u.max || want < 1 || P.beli < cost(u, l0)) { nope(u); return 0; }
    var res = pay(u, want); if (!res.n) { nope(u); return 0; }
    var master = false; if (res.n === 1 && count !== 'max' && lv(u) < u.max && (forceMaster || (P.shipFlag === u.branch && rnd() < KNOB.master))) { P.upgrades[u.real] = lv(u) + 1; master = true; forceMaster = false; }
    var l1 = lv(u), t1 = tierOf(u, l1), n = l1 - l0; stats.builds += n; if (stats.firstReward === null) stats.firstReward = Date.now() - stats.t0; lastBuyAt = T;
    P.changed && P.changed('upgrades'); if (api && api.onBuy) api.onBuy({ UpgradeName: u.real, Count: res.n });
    syncCrew(); callCrew(u, n > 1 ? 9 : 2);
    var cx = u.x + (u.w >> 1), cy = u.y + (u.h >> 1); for (var i = 0; i < Math.min(8, 3 + n); i++) coin(286, 9, cx + rr(-3, 3), cy + rr(-3, 3), i * 30); snd('coins', .3, 1.1);
    var start = vis[u.id] === undefined ? l0 : vis[u.id], tierUp = t1 > t0;
    if (n === 1 || (master && n === 2)) {            /* the small show: two blows, the number ticks on the second */
      strike(u); crabs.forEach(function (c) { if (c.job === u.id && !c.moving) c.sw = T + 150; }); after(150, function () { strike(u, true); if (!tierUp) { vis[u.id] = l1; kick(); } else vis[u.id] = Math.max(start, u.ms[t1 - 1] - 1); });
      if (master) after(260, function () { strike(u, true); say('MASTER STROKE!', '+1 FREE LEVEL', 0); snd('ding', .5, 1.3); crabs.forEach(function (c) { if (c.job === u.id) c.cheer = T + 700; }); spark(cx, cy, 16, { a0: -Math.PI, a1: Math.PI, cols: [C.teal2, C.cr2, C.fire2], v1: 90 }); });
      if (tierUp) after(300, function () { milestone(u, t1, l1, 700); });
    } else {                                          /* BUY MAX: a fast montage; every level is one blow, tiers swap on the way, one slam at the end */
      var blows = Math.min(n, 16), gap = 60, dur = blows * gap, lastTier = tierOf(u, start); crabs.forEach(function (c) { c.fast = T + dur + 400; });
      for (var b = 0; b < blows; b++) (function (b) { after(b * gap, function () { var shown = Math.round(lerp(start, l1, (b + 1) / blows)); if (tierUp && shown >= u.ms[t1 - 1]) shown = u.ms[t1 - 1] - 1; vis[u.id] = Math.max(vis[u.id] || 0, shown); var tt = tierOf(u, vis[u.id]); if (tt > lastTier) { lastTier = tt; flashA = .5; snd('ding', .4, 1 + tt * .15); spark(cx, cy, 18, { a0: -Math.PI, a1: Math.PI, v1: 120 }); } strike(u, b % 4 === 3); kick(); }); })(b);
      after(dur + 40, function () { if (tierUp) milestone(u, t1, l1, 420, n); else { vis[u.id] = l1; kick(); strike(u, true); shake = 3; dust(cx, u.y + u.h, 8); say('+' + n + ' LEVELS', u.part, 0); snd('slam', .5, 1.1); } });
    }
    if (!tierUp) { focus(u, 1100); after(170, function () { stamp(u, n > 1 ? '+' + n + ' LEVELS' : 'LEVEL UP'); }); }
    card(); return n;
  }
  function milestone(u, t1, l1, dropMs, n) {   /* THE MOVIE MOMENT: the old part bursts, the bars close, the crane drops the grander part, it SLAMS in and time stops for a beat */
    var cx = u.x + (u.w >> 1), cy = u.y + (u.h >> 1), my = ++milestone.n; show.id = u.id; barsTo = 1; dimTo = 1; crane.to = clamp(cx, 124, 296); crane.x = crane.to;
    spark(cx, cy, 22, { a0: -Math.PI, a1: Math.PI, cols: [C.w3, C.w2, C.cr0, C.ir2], v1: 100, l1: 700, s: 2 }); snd('drum', .5, 1);
    crane.drop = { id: u.id, t0: T, dur: dropMs, tier: t1, lv: l1 }; vis[u.id] = -1; camTok++; cam(1, u);
    after(dropMs, function () { if (milestone.n === my) cam(2, u); vis[u.id] = l1; crane.drop = null; hit = 110; shake = 7; flashA = 1; snd('slam', .8, .9); snd('fanfare', .5, 1); kick();
      spark(cx, cy, 34, { a0: -Math.PI, a1: Math.PI, v0: 40, v1: 170, l1: 800 }); spark(cx, u.y + u.h, 18, { cols: [C.teal2, C.cr2], v1: 120 }); dust(cx, Math.min(150, u.y + u.h + 2), 14); dust(cx, 150, 10);
      crabs.forEach(function (c) { c.cheer = T + 1300; }); if (gull && !gull.fly) flee();
      say(u.part, l1 >= u.max ? 'FINISHED!' : 'TIER ' + TN[t1] + (n ? '   +' + n + ' LEVELS' : ''), 1); syncCrew(); card(); stamp(u, l1 >= u.max ? 'FINISHED!' : t1 === 1 ? 'BUILT!' : 'UPGRADED!'); });
    after(dropMs + 1320, function () { if (milestone.n === my) cam(1); });
    after(dropMs + 1500, function () { if (milestone.n !== my) return; cam(0); barsTo = 0; dimTo = 0; show.id = null; crane.to = 250; card(); });
  }
  milestone.n = 0;
  function nope(u) { snd('plop', .3, .8); var e = u && els.rows && els.rows[u.id] ? els.rows[u.id].el : els.hire; if (e) { e.classList.remove('up-no'); void e.offsetWidth; e.classList.add('up-no'); } if (u && stateOf(u) === 'dear') say('NEED ' + fmt(cost(u, lv(u)) - P.beli) + ' MORE', 'BELI', 0); else if (u && stateOf(u) === 'lock') say('LOCKED', 'BEAT ' + need(u) + ' BOSSES. YOU BEAT ' + P.bossesBeaten, 0); }
  function kick() { card(); }

  // ---------- the gull with a purse (an unannounced bonus: DOPAMINE law 1)
  function landGull() { gull = { x: -10, y: 30, tx: rr(130, 240), ty: -1, fly: true, vx: 1, paid: false, leave: 0 }; }
  function flee() { if (!gull) return; gull.fly = true; gull.tx = 340; gull.ty = 20; gull.vx = 1; gull.leave = 1; }
  function stepGull(dt) { if (!gull) { if (T > gullAt) { landGull(); gullAt = T + rr(KNOB.gullEvery[0], KNOB.gullEvery[1]) + 9000; } return; }
    if (gull.fly) { var dx = gull.tx - gull.x, dy = gull.ty - gull.y, d = Math.sqrt(dx * dx + dy * dy), sp = 90 * dt / 1000; gull.vx = dx; if (d < sp) { gull.x = gull.tx; gull.y = gull.ty; gull.fly = false; if (gull.leave) gull = null; else gull.until = T + 9000; } else { gull.x += dx / d * sp; gull.y += dy / d * sp; } }
    else if (T > gull.until) flee(); }
  function tapGull() { if (!gull || gull.paid) return false; gull.paid = true; var big = rnd() < .1, pay_ = Math.round(KNOB.gullBase * rr(KNOB.gullPay[0], KNOB.gullPay[1]) * (big ? 5 : 1)); var gp = stageXY(gull.x + 3, gull.y + 6); if (!ownShell && window.SHELL.coins) window.SHELL.coins(gp[0], gp[1], pay_, 'beli', { n: big ? 14 : 7 }); else P.beli += pay_;   /* a payout is the shell's to show: its coins fly to its counter */ snd('coins', .5, 1); snd('ding', .4, big ? 1.5 : 1.1); say((big ? 'FAT PURSE! +' : '+') + fmt(pay_), 'BELI', 0); flee(); if (stats.firstReward === null) stats.firstReward = Date.now() - stats.t0; return true; }

  // ===================== UNDERSTANDING LAYER (round 3, after owner entry 61): SHELL SAFE AREA + LEDGER + STATES + NEXT + BUILT STAMP + FIRST VISIT HAND =====================
  /* The game shell owns the top 60 px and the bottom 76 px of the 1280 x 720 stage. The page lives in the middle 1280 x 584.
     LAYS: the scene's pixel size S (3 at rest; the camera steps to 4 and 5), the scene window, the canvas offset inside it, and the ledger's box. 'right' was picked (lab/round2/variants.png). */
  var LAYS = { right: { S: 3, view: [0, 60, 880, 584], cx: -42, cy: 0, led: [880, 60, 400, 584] }, left: { S: 3, view: [400, 60, 880, 584], cx: -42, cy: 0, led: [0, 60, 400, 584] },
    drawer: { S: 3, view: [0, 60, 1280, 584], cx: 160, cy: -60, led: [0, 452, 1280, 192] }, tags: { S: 4, view: [0, 60, 1280, 584], cx: 0, cy: -8, led: null } };
  var LAY = LAYS.right, layName = 'right', ownShell = true, tab = 'war', stampUntil = 0, camTok = 0, tut = { step: -1, at: -1 }, tagKey = ['', ''];
  var GROUPS = [['war', 'FIGHT'], ['trade', 'MONEY'], ['lore', 'SKILL']], GN = { war: 'FIGHT', trade: 'MONEY', lore: 'SKILL' };
  /* ONE PLAIN SENTENCE PER PART: what it changes, in words a ten-year-old reads. kind: mul = a percentage on top of 100%, add = a plain count, pct = a chance or share, sec = seconds.
     ASSUMED: every "+x%" of the real data is shown as 100% + x (the real formulas add all bonuses into one sum; the true before/after of the player's own stat needs the server). */
  var PLAIN = { keel: ['HEALTH IN FIGHTS', 'mul'], hull: ['HEALTH IN FIGHTS', 'mul'], belt: ['DAMAGE AND HEALTH', 'mul'], ram: ['DEFENSE', 'add'], rudder: ['DODGE', 'add'], sternart: ['BOUNTY YOU EARN', 'mul'], cabin: ['XP YOU EARN', 'mul'], maproom: ['XP YOU EARN', 'mul'],
    gundeck: ['DAMAGE IN FIGHTS', 'mul'], bunks: ['EXTRA CREW SLOTS', 'add'], hold: ['BELI FROM JOBS', 'mul'], tank: ['FISHING LUCK', 'add'], vault: ['ALL BELI YOU EARN', 'mul'], anchor: ['BODY TRAINING XP', 'mul'], shields: ['SHIELD AT FIGHT START', 'pct'],
    mizzensail: ['REBIRTH REWARDS', 'mul'], mainsail: ['SPEED', 'add'], foresail: ['ALL BELI YOU EARN', 'mul'], nest: ['CRIT CHANCE', 'add'], swivel: ['CRIT HIT DAMAGE', 'mul'], blackflag: ['STUN CHANCE', 'pct'], flag1: ['EXTRA MOVE SLOTS', 'add'], flag2: ['EXTRA MOVE SLOTS', 'add'],
    flag3: ['EXTRA MOVE SLOTS', 'add'], winch: ['FISHING CAST FASTER BY', 'sec'], deckguns: ['DAMAGE IN FIGHTS', 'mul'], bell: ['REBIRTH CREDITS', 'add'], mortar: ['SKILL DAMAGE', 'mul'], bowchaser: ['DAMAGE IN FIGHTS', 'mul'], tree: ['DEVIL FRUIT POWER', 'mul'], lantern: ['HAKI XP', 'mul'],
    nets: ['BELI FROM FISH', 'mul'], figure: ['BOUNTY YOU EARN', 'mul'] };
  function val(u, l) { var k = PLAIN[u.id][1], v = Math.round(u.per * l * 10) / 10; return k === 'mul' ? (100 + v) + '%' : k === 'pct' ? v + '%' : k === 'sec' ? v + ' S' : '+' + v; }
  function sentence(u, l) { return PLAIN[u.id][0] + ' <b>' + val(u, l) + '</b>' + (l < u.max ? ' <i>&gt;</i> <em>' + val(u, l + 1) + '</em>' : ''); }
  function need(u) { return u.tier === 2 ? KNOB.tier2Bosses : KNOB.tier3Bosses; }
  function builtCount() { var n = 0; U.forEach(function (u) { if (lv(u) > 0) n++; }); return n; }

  var CSS = '.up-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:"Jersey 25",monospace;color:#FFF3D6;user-select:none;-webkit-user-select:none;touch-action:manipulation;pointer-events:none}.up-view,.up-led{pointer-events:auto}' +
    '.up-view{position:absolute;overflow:hidden;background:#E8704A}' +
    '.up-cv{position:absolute;image-rendering:pixelated;image-rendering:crisp-edges}' +
    /* THE LEDGER */
    '.up-led{position:absolute;background:#EADBB4;border-left:4px solid #1E1410;box-sizing:border-box;color:#2A1808;display:flex;flex-direction:column;border-bottom:8px solid #5A3618}.up-led.left{border-left:0;border-right:4px solid #1E1410}' +
    '.up-head{flex:none;height:72px;background:#7C4F29;box-shadow:inset 0 4px 0 #C9955A,inset 0 -6px 0 #5A3618;padding:6px 12px 0;box-sizing:border-box;color:#FFF3D6;text-shadow:2px 2px 0 #1E1410}' +
    '.up-title{font-size:30px;line-height:30px;white-space:nowrap}.up-own{display:flex;align-items:center;gap:10px;font-size:24px;line-height:26px;white-space:nowrap;color:#6FE3D2}.up-bar{flex:1;height:14px;border:3px solid #1E1410;background:#2A1808;box-sizing:border-box}.up-bar i{display:block;height:100%;background:#6FE3D2}' +
    '.up-tabs{flex:none;display:flex;height:44px;background:#1E1410;gap:4px;padding:4px 4px 0;box-sizing:border-box}.up-tab{flex:1;background:#B9A88C;box-shadow:inset 0 -4px 0 #8C7B66;display:flex;align-items:center;justify-content:center;gap:6px;font-size:24px;cursor:pointer;color:#5A3618;white-space:nowrap}.up-tab.on{background:#EADBB4;box-shadow:none;color:#2A1808}' +
    '.up-tab u{display:none;width:12px;height:12px;background:#FFD23F;border:3px solid #1E1410}.up-tab.has u{display:block;animation:upg .6s steps(2) infinite}' +
    '.up-master{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:8px 8px 10px 12px;border-bottom:4px solid #C9B58A;box-sizing:border-box;background:#DCCB9F}.up-master canvas{width:48px;height:39px;image-rendering:pixelated;flex:none}' +
    '.up-mt{flex:1 1 280px;font-size:22px;line-height:23px;color:#5A3618}.up-mt b{font-weight:400;color:#2A1808;font-size:24px}' +
    '.up-hire{flex:none;height:40px;padding:0 8px 2px;border:4px solid #1E1410;box-sizing:border-box;background:#B5482A;box-shadow:inset 0 3px 0 #E2845A,inset 0 -4px 0 #5A2416;color:#FFF3D6;font-size:22px;display:flex;align-items:center;cursor:pointer;white-space:nowrap}.up-hire.off{background:#8C7B66;box-shadow:inset 0 3px 0 #B9A88C,inset 0 -4px 0 #5E5148;cursor:default}' +
    '.up-list{flex:1;position:relative;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#8C7B66 #DCCB9F}' +
    '.up-row{position:relative;display:grid;grid-template-columns:60px 1fr;gap:0 8px;padding:5px 8px 5px 4px;border-bottom:4px solid #C9B58A;border-left:8px solid #C9B58A;cursor:pointer;box-sizing:border-box}' +
    '.up-icoc{display:flex;flex-direction:column;align-items:center}.up-ico{margin-top:4px;width:60px;height:45px;image-rendering:pixelated;background:#8C7B66;border:3px solid #5A3618;box-sizing:border-box;display:block}.up-row.new .up-ico{opacity:.55}' +
    '.up-bd{min-width:0;overflow:hidden}.up-cap{display:none}.up-lvl{font-size:22px;line-height:22px;white-space:nowrap;color:#5A3618}.up-row.own .up-lvl{color:#0E5A5E}.up-row.lock .up-lvl{display:none}' +
    '.up-l1{display:flex;align-items:center;gap:6px;font-size:24px;line-height:24px;white-space:nowrap}.up-nm{overflow:hidden}.up-nx{display:none;background:#FFD23F;color:#1E1410;border:3px solid #1E1410;font-size:22px;line-height:18px;padding:0 4px 2px}.up-row.next .up-nx{display:block}' +
    '.up-pp{display:none}.up-pp i{width:10px;height:10px;background:#C9B58A;border:2px solid #5A3618;box-sizing:border-box;display:block}.up-pp i.f{background:#19A39A;border-color:#0E5A5E}' +
    '.up-pr{margin-left:auto;flex:none;font-size:24px}.up-row.can .up-pr,.up-row.can .up-st{color:#1E7A34}.up-row.dear .up-pr,.up-row.dear .up-st{color:#B5281E}.up-row.done .up-pr{color:#0E5A5E}' +
    '.up-sen{font-size:22px;line-height:23px;white-space:nowrap;overflow:hidden;color:#5A3618}.up-sen b{font-weight:400;color:#2A1808}.up-sen i{font-style:normal;color:#8C7B66}.up-sen em{font-style:normal;color:#1E7A34}' +
    '.up-st{font-size:22px;line-height:22px;white-space:nowrap;display:none}.up-row.dear .up-st{display:block}' +
    '.up-act{grid-column:1/-1;display:none;gap:6px;padding-top:5px}.up-row.sel .up-act,.up-row.next .up-act{display:flex}.up-row.sel .up-st,.up-row.next .up-st{display:none}' +
    '.up-go{flex:1;height:44px;border:4px solid #1E1410;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:28px;cursor:pointer;color:#FFF3D6;text-shadow:2px 2px 0 #1E1410;background:#2FA84F;box-shadow:inset 0 4px 0 #7CF29A,inset 0 -6px 0 #1E7A34;white-space:nowrap;position:relative;overflow:hidden}' +
    '.up-go:active{transform:translateY(4px)}.up-go.off{background:#8C7B66;box-shadow:inset 0 4px 0 #B9A88C,inset 0 -6px 0 #5E5148;cursor:default;font-size:24px}.up-go.dear{color:#FFD0C4}' +
    '.up-fill{position:absolute;left:0;top:0;bottom:0;background:#B5482A;z-index:0}.up-go span{position:relative;z-index:1}' +
    '.up-mx{flex:none;width:150px;height:44px;border:4px solid #1E1410;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;color:#FFF3D6;text-shadow:2px 2px 0 #1E1410;background:#B5482A;box-shadow:inset 0 4px 0 #E2845A,inset 0 -6px 0 #5A2416;white-space:nowrap}.up-mx:active{transform:translateY(4px)}' +
    '.up-row.sel{background:#FFF3D6;border-left-color:#1E1410}.up-row.next{border-left-color:#FFD23F;animation:upr .6s steps(2) infinite}@keyframes upr{50%{box-shadow:inset 0 0 0 4px #FFD23F}}@keyframes upg{50%{background:#FFF3D6}}' +
    '.up-row.lock{grid-template-columns:28px 1fr;padding:3px 8px 3px 4px;background:#D2C198;color:#5E5148;border-left-color:#B9A88C}.up-row.lock .up-icoc,.up-row.lock .up-pp,.up-row.lock .up-pr,.up-row.lock .up-st,.up-row.lock .up-act{display:none!important}.up-row.lock .up-sen{color:#8E3A22}.up-row.lock .up-l1{font-size:22px;line-height:22px}' +
    '.up-lk{display:none;width:21px;height:24px;image-rendering:pixelated;align-self:center}.up-row.lock .up-lk{display:block}.up-row.lock.sel{background:#EADBB4;border-left-color:#1E1410}' +
    '.up-lockh{background:#5E5148;color:#FFF3D6;font-size:22px;line-height:22px;padding:5px 10px 7px;white-space:nowrap}.up-lockh b{font-weight:400;color:#FFD0C4}' +
    '.up-more{position:absolute;display:none;left:0;right:0;bottom:0;background:#5A3618;box-shadow:inset 0 4px 0 #2A1808;color:#FFF3D6;font-size:24px;align-items:center;justify-content:center;gap:12px;cursor:pointer;z-index:2;text-shadow:2px 2px 0 #1E1410}.up-more i{display:block;width:0;height:0;border:8px solid transparent;border-top:10px solid #FFD23F;border-bottom:0}' +
    '.up-no{animation:upn .24s steps(4)}@keyframes upn{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}' +
    /* tags on the ship: only NEXT and the tapped part carry a name (fifteen labels would pile up) */
    '.up-tag{position:absolute;display:none;transform:translate(-50%,-100%);background:#1E1410;color:#FFF3D6;border:4px solid #1E1410;font-size:24px;line-height:24px;padding:0 8px 2px;white-space:nowrap;cursor:pointer;text-align:center;z-index:3}.up-tag.below{transform:translate(-50%,0)}' +
    '.up-tag:after{content:"";position:absolute;left:50%;margin-left:-6px;bottom:-14px;width:12px;height:10px;background:#1E1410}.up-tag.below:after{bottom:auto;top:-14px}' +
    '.up-tag b{font-weight:400;display:inline-block;background:#1E1410;color:#FFD23F;padding:0 6px 2px;margin:0 6px 0 -4px}.up-tag span{display:block;font-size:22px;line-height:22px;color:#7CF29A}.up-tag span.r{color:#FF9C8A}' +
    '.up-tag.next{background:#FFD23F;color:#1E1410;z-index:4;animation:upt .6s steps(2) infinite}.up-tag.next span{background:#2FA84F;color:#FFF3D6;margin:2px -4px 2px;padding:0 6px 2px;border:3px solid #1E1410}.up-tag.next span.r{background:#5E5148;color:#FFD0C4}@keyframes upt{50%{box-shadow:0 0 0 4px #FFF3D6}}' +
    '.up-tag small{display:block;font-size:20px;line-height:20px}.up-tag small b{background:none;color:inherit;padding:0;margin:0}.up-tag small i{font-style:normal}.up-tag small em{font-style:normal;background:#1E1410;color:#7CF29A;padding:0 4px 1px}' +
    '.up-tag.mini{font-size:20px;line-height:20px;padding:0 4px 1px;border-width:3px;z-index:2}.up-tag.mini span{font-size:20px;line-height:18px}.up-tag.mini:after{display:none}' +
    '.up-stamp{position:absolute;display:none;transform:translate(-50%,-50%) rotate(-7deg);border:6px solid #B5281E;outline:4px solid #FFF3D6;background:#FFF3D6;color:#B5281E;font-size:52px;line-height:46px;padding:0 14px 6px;white-space:nowrap;text-align:center;pointer-events:none;z-index:5}.up-stamp small{display:block;font-size:24px;line-height:22px;color:#2A1808}' +
    '.up-stamp.in{animation:ups .2s steps(4)}@keyframes ups{0%{transform:translate(-50%,-50%) rotate(-7deg) scale(2.6)}100%{transform:translate(-50%,-50%) rotate(-7deg) scale(1)}}' +
    '.up-pop{position:absolute;left:0;width:100%;top:70px;text-align:center;pointer-events:none;line-height:1;z-index:5}.up-pop div{font-size:68px;color:#FFF3D6;text-shadow:4px 4px 0 #1E1410,-4px 0 0 #1E1410,0 -4px 0 #1E1410,4px 0 0 #1E1410,0 8px 0 #1E1410;white-space:nowrap}.up-pop small{display:block;font-size:36px;color:#6FE3D2;text-shadow:4px 4px 0 #1E1410,-4px 0 0 #1E1410,0 -4px 0 #1E1410,4px 0 0 #1E1410;margin-top:6px}' +
    '.up-pop.s div{font-size:44px}.up-pop.s small{font-size:28px}.up-pop.in{animation:upi .2s steps(4)}@keyframes upi{0%{transform:scale(2.2)}100%{transform:scale(1)}}' +
    /* the key: four words for the four states, on the dock floor (the only free ground) */
    '.up-key{position:absolute;left:10px;bottom:6px;display:flex;gap:16px;font-size:22px;line-height:24px;color:#FFF3D6;text-shadow:2px 2px 0 #1E1410,-2px 0 0 #1E1410,0 -2px 0 #1E1410,2px 0 0 #1E1410;pointer-events:none;z-index:2;white-space:nowrap}.up-key span{display:flex;align-items:center;gap:6px}' +
    '.up-key i{display:block;width:18px;height:18px;box-sizing:border-box;border:3px solid #1E1410;background:#6FE3D2}.up-key i.c{border:4px solid #7CF29A;background:none;outline:2px solid #1E1410}.up-key i.d{border:4px solid #8A4A3C;background:none;outline:2px solid #1E1410}.up-key i.n{border:4px solid #FFD23F;background:none;outline:2px solid #1E1410}.up-key canvas{width:21px;height:24px;image-rendering:pixelated}' +
    '.up-hint{position:absolute;display:none;left:10px;bottom:44px;background:#1E1410;color:#FFF3D6;border:4px solid #FFD23F;font-size:28px;line-height:28px;padding:2px 12px 6px;white-space:nowrap;pointer-events:none;z-index:4}' +
    /* the first-visit hand */
    '.up-hand{position:absolute;display:none;pointer-events:none;z-index:9}.up-hand canvas{display:block;width:48px;height:52px;image-rendering:pixelated;animation:uph .5s steps(2) infinite}.up-hand.dn canvas{transform:scaleY(-1)}@keyframes uph{50%{margin-top:8px;margin-bottom:-8px}}' +
    '.up-tip{display:none;position:absolute;left:56px;top:6px;background:#1E1410;color:#FFF3D6;border:4px solid #FFD23F;font-size:26px;line-height:26px;padding:2px 10px 6px;white-space:nowrap}.up-tip b{font-weight:400;color:#FFD23F}.up-hand.lft .up-tip{left:auto;right:56px}' +
    /* layout studies (lab only) */
    '.up-led.drawer{flex-direction:row;border-left:0;border-top:4px solid #1E1410}.up-led.drawer .up-head{width:216px;height:auto}.up-led.drawer .up-tabs{flex-direction:column;width:120px;height:auto;padding:4px}.up-led.drawer .up-master{display:none}.up-led.drawer .up-list{display:flex;overflow-x:auto;overflow-y:hidden}.up-led.drawer .up-row{width:316px;flex:none;border-bottom:0;border-right:4px solid #C9B58A;align-content:start}.up-led.drawer .up-lockh{display:none}.up-led.drawer .up-row.lock{width:200px}';
  var HAND = ['....kk......', '...kwwk.....', '...kwwk.....', '...kwwk.....', '...kwwkkk...', '...kwwkwwkk.', '.kkkwwkwwkwk', 'kwwkwwwwwwwk', 'kwwwwwwwwwwk', '.kwwwwwwwwwk', '..kwwwwwwwk.', '..kwwwwwwwk.', '...kkkkkkk..'];
  function el(tag, cls, parent, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; (parent || root).appendChild(e); return e; }
  function place(e, R) { e.style.left = R[0] + 'px'; e.style.top = R[1] + 'px'; e.style.width = R[2] + 'px'; e.style.height = R[3] + 'px'; }
  function press(e, fn, repeat) { e.addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); wake(); stats.taps++; tutTap(); fn(); if (repeat) { clearInterval(hold); var n = 0; hold = setInterval(function () { if (++n > 2) fn(); }, 130); } }); }
  function buildUI() {
    var st = document.getElementById('up-style'); if (!st) { st = document.createElement('style'); st.id = 'up-style'; document.head.appendChild(st); } st.textContent = CSS;
    S = LAY.S; els.view = el('div', 'up-view'); place(els.view, LAY.view);
    cv = el('canvas', 'up-cv', els.view); cv.width = 320; cv.height = AH; cv.style.width = (320 * S) + 'px'; cv.style.height = (AH * S) + 'px'; cv.style.left = LAY.cx + 'px'; cv.style.top = LAY.cy + 'px';
    els.minis = {}; if (layName === 'tags') U.forEach(function (u) { var t = els.minis[u.id] = el('div', 'up-tag mini', els.view); t.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); select(u); }); });
    els.tagS = el('div', 'up-tag', els.view); els.tagN = el('div', 'up-tag next', els.view); els.stamp = el('div', 'up-stamp', els.view); popEl = el('div', 'up-pop', els.view);
    els.hint = el('div', 'up-hint', els.view);
    var ky = els.key = el('div', 'up-key', els.view); [['c', 'GREEN = YOU CAN BUY IT'], ['n', 'GOLD = BUY THIS NEXT']].forEach(function (q) { var s = el('span', '', ky); if (q[0] === 'L') { var kc = el('canvas', '', s); kc.width = 7; kc.height = 8; var kp = g; g = kc.getContext('2d'); spr(LOCK, { k: C.ink, c: C.st3, d: C.st0 }, 0, 0); g = kp; } else el('i', q[0], s); s.appendChild(document.createTextNode(q[1])); });
    press(els.tagN, function () { var n = nextUp(); if (!n) return; if (sel !== n.u) select(n.u); build(n.u, 1); }); press(els.tagS, function () { if (sel) build(sel, 1); });
    /* THE SHELL (pages/shared/shell.js) owns the top 60 and the bottom 76 px, the Beli counter and the navigation. The page mounts it only if its host has not. */
    ownShell = !(window.SHELL && window.SHELL.mount);
    if (!ownShell && !(window.SHELL.el && window.SHELL.el.isConnected)) { try { window.SHELL.mount({ page: 'upgrades', stage: host }); } catch (e) { errors.push('SHELL.mount: ' + String(e && e.stack || e)); } }
    if (LAY.led) buildLedger(LAY.led);
    els.hand = el('div', 'up-hand'); var hc = el('canvas', '', els.hand); hc.width = 12; hc.height = 13; var keep = g; g = hc.getContext('2d'); spr(HAND, { k: C.ink, w: C.cr2 }, 0, 0); g = keep; els.tip = el('div', 'up-tip', els.hand);
    cv.addEventListener('pointerdown', function (ev) { ev.preventDefault(); wake(); stats.taps++; tutTap(); var b = cv.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 320, y = (ev.clientY - b.top) / b.height * AH; tapScene(x, y); });
    root.addEventListener('pointermove', function (ev) { var b = root.getBoundingClientRect(); mouse = clamp(((ev.clientX - b.left) / b.width - .5) * 2, -1, 1); });
    window.addEventListener('pointerup', stopHold); window.addEventListener('pointercancel', stopHold);
  }
  function buildLedger(R) {
    var led = els.led = el('div', 'up-led' + (layName === 'left' ? ' left' : layName === 'drawer' ? ' drawer' : '')); place(led, R); led.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); wake(); });
    var h = el('div', 'up-head', led); el('div', 'up-title', h, 'SHIP UPGRADES'); var o = el('div', 'up-own', h); els.ownT = el('span', '', o); els.ownB = el('i', '', el('div', 'up-bar', o));
    var tabs = el('div', 'up-tabs', led); els.tabs = {}; GROUPS.forEach(function (gp) { var t = el('div', 'up-tab', tabs); els.tabs[gp[0]] = { el: t, t: el('span', '', t), key: '' }; el('u', '', t); press(t, function () { tab = gp[0]; snd('tap', .3, 1); card(); els.list.scrollTop = 0; }); });
    var m = el('div', 'up-master', led); els.mPic = el('canvas', '', m); els.mPic.width = 16; els.mPic.height = 13; els.mT = el('div', 'up-mt', m); els.hire = el('div', 'up-hire', m); press(els.hire, function () { flagPick = tab; hoist(); });
    els.list = el('div', 'up-list', led); els.rows = {}; els.lockh = []; els.list.addEventListener('scroll', moreSync);
    GROUPS.forEach(function (gp) { [1, 2, 3].forEach(function (tr) {
      if (tr > 1) els.lockh.push({ el: el('div', 'up-lockh', els.list), g: gp[0], tier: tr, key: '' });
      U.filter(function (u) { return u.branch === gp[0] && u.tier === tr; }).sort(function (a, b) { return a.base - b.base; }).forEach(function (u) {
        var rw = el('div', 'up-row', els.list), o = els.rows[u.id] = { el: rw, key: '', ik: '' }; rw.setAttribute('data-id', u.id);
        var lk = o.lk = el('canvas', 'up-lk', rw); lk.width = 7; lk.height = 8; var keep = g; g = lk.getContext('2d'); spr(LOCK, { k: C.ink, c: C.st3, d: C.st0 }, 0, 0); g = keep;
        var ic = el('div', 'up-icoc', rw); o.ico = el('canvas', 'up-ico', ic); o.ico.width = 60; o.ico.height = 45; o.cap = el('div', 'up-cap', ic);
        var bd = el('div', 'up-bd', rw), l1 = el('div', 'up-l1', bd); el('span', 'up-nx', l1, 'NEXT'); el('span', 'up-nm', l1, u.part); o.pp = el('span', 'up-pp', l1); o.pi = [el('i', '', o.pp), el('i', '', o.pp), el('i', '', o.pp)]; o.pr = el('span', 'up-pr', l1);
        o.lvl = el('div', 'up-lvl', bd); o.sen = el('div', 'up-sen', bd); o.st = el('div', 'up-st', bd);
        var act = el('div', 'up-act', rw); o.go = el('div', 'up-go', act); o.fill = el('div', 'up-fill', o.go); o.goT = el('span', '', o.go); o.mx = el('div', 'up-mx', act);
        press(o.go, function () { if (sel !== u) select(u); build(u, 1); }, true); press(o.mx, function () { if (sel !== u) select(u); build(u, 'max'); });
        rw.addEventListener('click', function () { stats.taps++; tutTap(); if (sel !== u) { snd('tap', .3, 1.1); select(u, true); } else focus(u, 1300); });
      }); }); });
    els.list.appendChild(m);   /* ROUND 3: the helper offer is the LAST thing in the list, in plain words (a stranger did not understand MASTER / HIRE FREE / -25% in the first view) */
    els.more = el('div', 'up-more', led); els.more.innerHTML = '<i></i>MORE BELOW<i></i>'; press(els.more, function () { els.list.scrollTop += Math.max(60, els.more.offsetTop - els.list.offsetTop); });
  }
  function stopHold() { clearInterval(hold); hold = null; }
  function box(u) { var w = Math.max(20, u.w + 2), h = Math.max(20, u.h + 2), cx = u.x + u.w / 2, cy = u.y + u.h / 2; return [cx - w / 2, cy - h / 2, w, h, cx, cy]; }   /* every tap target is at least 20 art px = 60 screen px at rest */
  function pick(x, y) { var bestU = null, bd = 1e9; U.forEach(function (u) { var b = box(u); if (x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]) { var big = u.w * u.h > 900 ? 14 : 0, d = Math.abs(x - b[4]) + Math.abs(y - b[5]) + big; if (d < bd) { bd = d; bestU = u; } } }); return bestU; }
  function tapScene(x, y) {
    if (gull && !gull.fly && x >= gull.x - 4 && x <= gull.x + 11 && y >= gull.y - 4 && y <= gull.y + 12) { if (tapGull()) return; }
    var u = pick(x, y); spark(x, y, 3, { v1: 40, cols: [C.cr2, C.teal2] }); snd('tap', .3, 1);
    if (!u) return; if (u === sel) { build(u, 1); return; } select(u); jolt[u.id] = T + 60;
  }
  /* ROW <-> OBJECT, both ways: the tapped object lights its row (the tab switches, the list scrolls to it); a tapped row sends the camera to the object */
  function select(u, fromRow) { sel = u; if (u) tab = u.branch; card(); if (u && els.list) { var rw = els.rows[u.id].el, li = els.list; if (rw.offsetTop < li.scrollTop || rw.offsetTop + rw.offsetHeight > li.scrollTop + li.clientHeight) li.scrollTop = Math.max(0, rw.offsetTop - 60); } if (u && fromRow) { focus(u, 1300); jolt[u.id] = T + 60; } }
  function focus(u, ms) { if (show.id) return; var tok = ++camTok; cam(1, u); after(ms, function () { if (tok === camTok && !show.id) cam(0); }); }
  function scr(ax, ay) { var px = ax * S, py = ay * S; if (camAt) { var zf = (S + camAt) / S; px = camO[0] + (px - camO[0]) * zf; py = camO[1] + (py - camO[1]) * zf; } return [px + LAY.cx, py + LAY.cy]; }
  function stamp(u, txt) { if (!els.stamp) return; var p = scr(u.x + u.w / 2, u.y + u.h), low = p[1] + 110 > LAY.view[3], q = low ? scr(u.x + u.w / 2, u.y) : p, e = els.stamp; e.innerHTML = ''; e.appendChild(document.createTextNode(txt)); el('small', '', e, u.part + ' LV ' + lv(u));
    e.style.display = 'block'; e.style.left = clamp(q[0], 150, LAY.view[2] - 150) + 'px'; e.style.top = clamp(q[1] + (low ? -64 : 64), 60, LAY.view[3] - 60) + 'px'; e.className = 'up-stamp'; void e.offsetWidth; e.className = 'up-stamp in'; stampUntil = T + 1500; }
  function flagFee() { return P.shipFlag ? KNOB.flagFee * Math.pow(2, P.flagChanges || 0) : 0; }
  function pickFlag(k) { flagPick = k; }
  function hoist() { var k = flagPick; if (!k || k === P.shipFlag) return; var fee = flagFee(); if (P.beli < fee) { nope(); say('NEED ' + fmt(fee - P.beli) + ' MORE', 'TO CHANGE MASTER', 0); return; } P.beli -= fee; if (P.shipFlag) P.flagChanges = (P.flagChanges || 0) + 1; P.shipFlag = k; P.changed && P.changed('upgrades');
    snd('unlock', .5, 1); snd('fanfare', .3, 1.2); spark(19, 52, 26, { a0: -Math.PI, a1: Math.PI, cols: [BR[k].hat, C.cr2, C.teal2], v1: 110 }); flashA = .6; shake = 2; crabs.forEach(function (c) { c.cheer = T + 800; }); say('MASTER ' + BR[k].n, GN[k] + ' PARTS -' + Math.round(KNOB.flagCut * 100) + '%   THE REST +' + Math.round(KNOB.otherTax * 100) + '%', 1); silCache = {}; maskCache = {}; card(); }
  function drawIcon(o, u, t) { var tt = Math.max(1, t), ll = Math.max(1, lv(u)), e = extent(u, tt, ll), w = e[2] - e[0] + 1, h = e[3] - e[1] + 1, keep = g, x = o.ico.getContext('2d'), k = clamp(Math.floor(Math.min(3, 39 / h, Math.max(54 / w, 2))), 1, 3);   /* the row's picture IS the object, drawn by the same code, as big as whole pixels allow */
    g = x; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 60, 45); g.fillStyle = '#8C7B66'; g.fillRect(0, 0, 60, 45); g.fillStyle = '#7C6C5A'; g.fillRect(0, 36, 60, 9); g.setTransform(k, 0, 0, k, Math.round(30 - (e[0] + e[2] + 1) / 2 * k), Math.round(22 - (e[1] + e[3] + 1) / 2 * k)); g.imageSmoothingEnabled = false;
    try { var q = ring(u, tt, ll, OUT.done, 1); g.drawImage(q.c, q.x, q.y); DRAW[u.id](tt, ll, 0); } catch (err) { } g.setTransform(1, 0, 0, 1, 0, 0); g = keep; }
  /* THE LEDGER IS SYNCED, NEVER REBUILT (a press is never lost to a redraw). card() keeps its old name: everything that changed state already calls it. */
  function card() {
    if (!root) return; var nx = nextUp(), built = builtCount(), cnt = { war: [0, 0], trade: [0, 0], lore: [0, 0] };
    if (els.list) {
      U.forEach(function (u) { var o = els.rows[u.id], l = lv(u), st = stateOf(u), t = tierOf(u, l), c = cost(u, l), isN = !!(nx && nx.u === u), isS = sel === u, on = tab === u.branch || layName === 'drawer', n = st === 'can' ? maxCount(u) : 0; cnt[u.branch][1]++; if (l > 0) cnt[u.branch][0]++;
        var key = [st, l, isN, isS, on, st === 'lock' || st === 'done' ? '' : fmt(c) + (st === 'dear' ? fmt(c - P.beli) : n), P.bossesBeaten].join('|'); if (o.key === key) return; o.key = key;
        o.el.className = 'up-row ' + st + (l > 0 ? ' own' : ' new') + (isN ? ' next' : '') + (isS ? ' sel' : ''); o.el.style.display = on ? '' : 'none'; if (!on) return;
        var ik = t + ':' + (st === 'lock') + (t >= 1 && u.id === 'hull' ? l : ''); if (o.ik !== ik && st !== 'lock') { o.ik = ik; drawIcon(o, u, t); }
        o.cap.textContent = l > 0 ? 'LV ' + l : 'NEW'; o.lvl.textContent = l >= u.max ? 'LEVEL ' + l + ' OF ' + u.max + ': FINISHED' : l > 0 ? 'LEVEL ' + l + ' OF ' + u.max : 'NOT BUILT YET'; for (var i = 0; i < 3; i++) o.pi[i].className = i < t ? 'f' : ''; o.pr.textContent = st === 'done' ? 'DONE' : fmt(c);
        if (st === 'lock') { o.sen.textContent = 'LOCKED: BEAT ' + need(u) + ' BOSSES. YOU BEAT ' + P.bossesBeaten; return; }   /* the real rule (Progression: tier 2 after 6 bosses, tier 3 after 15), said on every locked part */
        o.sen.innerHTML = sentence(u, l); o.st.textContent = st === 'can' ? '' : st === 'dear' ? "CAN'T AFFORD. NEED " + fmt(c - P.beli) + ' MORE' : 'FINISHED';
        o.goT.textContent = st === 'can' ? (l ? 'UPGRADE ' : 'BUILD ') + fmt(c) : st === 'dear' ? 'NEED ' + fmt(c - P.beli) + ' MORE' : 'FINISHED'; o.go.className = 'up-go' + (st === 'can' ? '' : ' off' + (st === 'dear' ? ' dear' : '')); o.fill.style.width = st === 'dear' ? Math.floor(P.beli / c * 100) + '%' : '0';
        o.mx.style.display = n >= 2 ? 'flex' : 'none'; o.mx.textContent = 'BUY ' + n + ' LEVELS'; });
      els.lockh.forEach(function (h) { var nd = h.tier === 2 ? KNOB.tier2Bosses : KNOB.tier3Bosses, on = (tab === h.g) && P.bossesBeaten < nd, key = on + '|' + P.bossesBeaten; if (h.key === key) return; h.key = key; h.el.style.display = 'none'; h.el.innerHTML = 'LOCKED: BEAT ' + nd + ' BOSSES <b>(YOU: ' + P.bossesBeaten + ')</b>'; });
      GROUPS.forEach(function (gp) { var tb = els.tabs[gp[0]], key = cnt[gp[0]].join('/') + (tab === gp[0]) + (nx && nx.u.branch === gp[0]); if (tb.key === key) return; tb.key = key; tb.t.textContent = gp[1] + ' ' + cnt[gp[0]][0] + '/' + cnt[gp[0]][1]; tb.el.className = 'up-tab' + (tab === gp[0] ? ' on' : '') + (nx && nx.u.branch === gp[0] && tab !== gp[0] ? ' has' : ''); });
      var fee = flagFee(), mine = P.shipFlag === tab, mk = tab + '|' + P.shipFlag + '|' + fee + '|' + (P.beli >= fee); if (els.mKey !== mk) { els.mKey = mk; var keep = g; g = els.mPic.getContext('2d'); g.clearRect(0, 0, 16, 13); spr(MASTER[tab], MASTERP[tab], 0, 0); g = keep;
        els.mT.innerHTML = '<b>A HELPER: ' + BR[tab].n + '</b><br>' + GN[tab] + ' PARTS COST A QUARTER LESS. ALL OTHER PARTS COST A LITTLE MORE. ONE HELPER AT A TIME.'; els.hire.textContent = mine ? BR[tab].n + ' HELPS YOU NOW' : fee ? 'PICK ' + BR[tab].n + ' FOR ' + fmt(fee) + ' BELI' : 'PICK ' + BR[tab].n + ' (COSTS NOTHING)'; els.hire.className = 'up-hire' + (mine || P.beli < fee ? ' off' : ''); }
      var ok = 'BUILT ' + built + ' OF ' + U.length; if (els.ownT.textContent !== ok) { els.ownT.textContent = ok; els.ownB.style.width = Math.round(built / U.length * 100) + '%'; }
    }
    syncTags(nx); moreSync();
  }
  function moreSync() {   /* no row is cut by the bottom edge: a bar covers the cut row and says MORE BELOW; tap it for the next rows */
    var li = els.list, m = els.more; if (!li || !m) return; var top = li.scrollTop, h = li.clientHeight, end = 0, kids = li.children, i, k;
    if (li.scrollHeight - top - h < 2) { m.style.display = 'none'; return; }
    for (i = 0; i < kids.length; i++) { k = kids[i]; if (!k.offsetHeight) continue; var b = k.offsetTop + k.offsetHeight - top; if (b <= h - 34 && b > end) end = b; }
    m.style.display = 'flex'; m.style.height = (h - end) + 'px'; }
  function tagAt(e, u) { var p = scr(u.x + u.w / 2, u.y), below = p[1] - e.offsetHeight - 18 < 0; if (below) p = scr(u.x + u.w / 2, u.y + u.h); e.classList.toggle('below', below); e.style.left = clamp(p[0], e.offsetWidth / 2 + 4, LAY.view[2] - e.offsetWidth / 2 - 4) + 'px'; e.style.top = (p[1] + (below ? 16 : -16)) + 'px'; }
  function stateWords(u) { var st = stateOf(u), l = lv(u), c = cost(u, l); return st === 'can' ? [(l ? 'UPGRADE ' : 'BUILD ') + fmt(c), ''] : st === 'dear' ? ['NEED ' + fmt(c - P.beli) + ' MORE', 'r'] : st === 'lock' ? ['LOCKED: BEAT ' + need(u) + ' BOSSES', 'r'] : ['FINISHED', '']; }
  function syncTags(nx) {
    if (!els.tagN) return; if (nx === undefined) nx = nextUp(); var hide = !!show.id, e = els.tagN, w, k;
    if (nx && !hide) { w = stateWords(nx.u); k = nx.u.id + w[0] + lv(nx.u); if (tagKey[0] !== k) { tagKey[0] = k; e.innerHTML = '<b>NEXT</b>' + nx.u.part; } e.style.display = 'block'; tagAt(e, nx.u); } else e.style.display = 'none';
    e = els.tagS; if (sel && !hide && !(nx && nx.u === sel)) { w = stateWords(sel); k = sel.id + w[0]; if (tagKey[1] !== k) { tagKey[1] = k; e.innerHTML = sel.part + '<span class="' + w[1] + '">' + w[0] + '</span>'; } e.style.display = 'block'; tagAt(e, sel); } else e.style.display = 'none';
    if (layName === 'tags') U.forEach(function (u) { var m = els.minis[u.id], on = unlocked(u) && !hide && u !== sel && !(nx && nx.u === u); m.style.display = on ? 'block' : 'none'; if (on) { var w2 = stateWords(u); m.innerHTML = u.part + '<span class="' + w2[1] + '">' + w2[0].replace(/^(BUILD|UPGRADE) /, '') + '</span>'; tagAt(m, u); } });
  }
  // ---------- FIRST VISIT: a hand, three steps at most, never again (localStorage up_seen)
  function tutStart() { var seen = null; try { seen = window.localStorage.getItem('up_seen'); } catch (e) { } tut = { step: seen ? -1 : 0, at: -1 }; }
  function tutEnd() { tut.step = -1; try { window.localStorage.setItem('up_seen', '1'); } catch (e) { } }
  function tutTap() { if (tut.step >= 1 && tut.at >= 0 && T - tut.at > 500) { tut.step++; tut.at = -1; if (tut.step > 2) tutEnd(); } }
  function tutSync() {
    var e = els.hand; if (!e) return; if (tut.step === 0 && stats.builds > 0) { tut.step = 1; tut.at = -1; }
    if (tut.step < 0 || show.id || camAt) { e.style.display = 'none'; if (els.hint) els.hint.style.display = 'none'; return; }
    if (tut.at < 0) tut.at = T; if (tut.step === 1 && T - tut.at > 4500) { tut.step = 2; tut.at = T; } if (tut.step === 2 && T - tut.at > 6000) { tutEnd(); e.style.display = 'none'; return; }
    var nx = nextUp(), x, y, dn = false, txt, lft = false, V = LAY.view;
    if (tut.step === 0) { if (!nx) { tutEnd(); return; } var tg = els.tagN, bel = tg.classList.contains('below'); x = V[0] + parseFloat(tg.style.left); y = V[1] + parseFloat(tg.style.top) + (bel ? tg.offsetHeight + 16 : -tg.offsetHeight - 16); dn = !bel; txt = nx.can ? 'TAP THE GOLD ONE TO BUILD IT' : 'THE GOLD ONE IS NEXT. EARN MORE BELI'; if (!nx.can) { tut.step = 1; tut.at = T; } }
    else if (tut.step === 1) { var u = sel || (nx && nx.u); if (!u) { tutEnd(); return; } var p = scr(u.x + u.w / 2, u.y + u.h); x = V[0] + p[0]; y = V[1] + p[1] + 8; txt = 'BUILT. IT STAYS ON YOUR SHIP'; }
    else { if (!els.list) { tutEnd(); return; } var R = LAY.led; x = R[0] + 40; y = R[1] + 250; txt = 'EVERY PART IS IN THIS LIST'; lft = true; }
    lft = lft || x > 640; e.style.display = 'block'; e.className = 'up-hand' + (dn ? ' dn' : '') + (lft ? ' lft' : ''); els.tip.innerHTML = txt; if (els.hint) { els.hint.textContent = txt; els.hint.style.display = 'block'; } e.style.left = clamp(x - 18, 4, 1228) + 'px'; e.style.top = clamp(dn ? y - 62 : y, 64, 584) + 'px';
  }
  // ---------- ONE queue for centre text
  function say(a, b, big) { if (big) pops = pops.filter(function (p) { return p.big; }); if (pops.length > 1) pops.splice(0, pops.length - 1); pops.push({ a: a, b: b, big: big }); }
  function stepPops() { if (T < popUntil) return; if (popEl.firstChild && !pops.length) { popEl.innerHTML = ''; return; } if (!pops.length) return; var p = pops.shift(); popEl.innerHTML = ''; popEl.className = 'up-pop in' + (p.big ? '' : ' s'); void popEl.offsetWidth; el('div', '', popEl, p.a); if (p.b) el('small', '', popEl, p.b); popUntil = T + (p.big ? 1500 : 900); }

  // ===================== THE CLOCK =====================
  function advance(dt) {
    if (hit > 0) { hit -= dt; render(); return; }
    T += dt; P.beli += KNOB.income * dt / 1000;
    for (var i = 0; i < timers.length; i++) if (timers[i].at <= T) { var f = timers[i].fn; timers.splice(i, 1); i--; try { f(); } catch (e) { errors.push(String(e && e.stack || e)); } }
    stepCrew(dt); stepGull(dt);
    for (var j = parts.length - 1; j >= 0; j--) { var p = parts[j]; p.age += dt; if (p.age < 0) continue; if (p.fly) { var k = Math.min(1, p.age / p.life), e = k * k; p.x = Math.round(lerp(p.x0, p.x1, e)); p.y = Math.round(lerp(p.y0, p.y1, e) - Math.sin(k * Math.PI) * 14); if (k >= 1) { spark(p.x1, p.y1, 2, { v1: 30, cols: [C.ochre2, C.cr2] }); parts.splice(j, 1); } continue; }
      p.vy += p.g * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; if (p.age > p.life) parts.splice(j, 1); }
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    shake *= Math.exp(-dt / 120); flashA *= Math.exp(-dt / 60); bars += (barsTo - bars) * Math.min(1, dt / 90); dim += (dimTo - dim) * Math.min(1, dt / 120); crane.x += (crane.to - crane.x) * Math.min(1, dt / 200);
    stepPops();
    if (camAt !== camZ && cv) { camAt = camZ; cv.style.transform = camZ ? 'scale(' + ((S + camZ) / S) + ')' : ''; syncTags(); tutSync(); }   /* the camera moves in whole-pixel steps: an art pixel is 3, 4 or 5 screen px */
    if (stampUntil && T > stampUntil) { stampUntil = 0; els.stamp.style.display = 'none'; }
    var b = Math.floor(P.beli); if (b !== beliShown) { beliShown = b; if (els.beli) els.beli.textContent = fmt(b); }
    if (Math.floor(T / 250) !== Math.floor((T - dt) / 250)) { card(); tutSync(); if (!ownShell && P.changed) P.changed('beli'); }
    render();
  }
  function frame(now) { raf = requestAnimationFrame(frame); var dt = Math.min(50, now - last); last = now; if (!frozen && open) try { advance(dt); } catch (e) { errors.push(String(e && e.stack || e)); } }

  // ===================== OPEN / CLOSE / TEST =====================
  function defaults() { P = window.PLAYER = window.PLAYER || { beli: 2.5e6, bossesBeaten: 3 }; if (!P.upgrades) P.upgrades = {}; if (P.shipFlag === undefined) P.shipFlag = null; if (P.flagChanges === undefined) P.flagChanges = 0; }
  function stageXY(ax, ay) { var p = scr(ax, ay); return [LAY.view[0] + p[0], LAY.view[1] + p[1]]; }
  var PAGE = window.PAGE_UPGRADES = {
    open: function (h, a) { if (open) PAGE.close(); host = h; api = a || {}; layName = LAYS[api.layout] ? api.layout : 'right'; LAY = LAYS[layName]; defaults(); root = document.createElement('div'); root.className = 'up-root'; host.appendChild(root); els = {}; open = true; T = 0; timers = []; parts = []; crabs = []; pops = []; vis = {}; jolt = {}; popUntil = 0; bars = barsTo = dim = dimTo = 0; show.id = null; crane.drop = null; gull = null; gullAt = 5000; stats = { taps: 0, builds: 0, firstReward: null, t0: Date.now() };
      camZ = camAt = 0; stampUntil = 0; tagKey = ['', '']; buildUI(); syncCrew(); var nx = nextUp(); sel = nx ? nx.u : BY.gundeck; tab = sel.branch; mode = 'part'; tutStart(); card(); tutSync(); last = performance.now(); raf = requestAnimationFrame(frame); render(); },
    close: function () { if (!open) return; open = false; cancelAnimationFrame(raf); stopHold(); window.removeEventListener('pointerup', stopHold); window.removeEventListener('pointercancel', stopHold); if (root && root.parentNode) root.parentNode.removeChild(root); root = null; els = {}; cv = null; },
    KNOB: KNOB, PARTS: U, PLAIN: PLAIN, LAYS: LAYS,
    test: {
      state: function () { var o = {}, s = {}, nx = nextUp(); U.forEach(function (u) { o[u.id] = lv(u); s[u.id] = stateOf(u); }); return { open: open, T: T, beli: P.beli, bosses: P.bossesBeaten, flag: P.shipFlag, sel: sel && sel.id, mode: mode, levels: o, states: s, best: (best() || {}).id, next: nx && nx.u.id, nextCan: !!(nx && nx.can), nextNeed: nx ? nx.need : 0, built: builtCount(), total: U.length, tab: tab, layout: layName, ownShell: ownShell, tut: tut.step, stamp: stampUntil > 0, crabs: crabs.length, show: show.id, bars: bars, cam: camZ, pops: pops.length, parts: parts.length, timers: timers.length, stats: stats, sounds: played.slice(), errors: errors }; },
      parts: function () { return U.map(function (u) { var p = stageXY(u.x + u.w / 2, u.y + u.h / 2), a = stageXY(u.x, u.y), b = stageXY(u.x + u.w, u.y + u.h); return { id: u.id, x: p[0], y: p[1], box: [a[0], a[1], b[0], b[1]], name: u.part, group: GN[u.branch], unlocked: unlocked(u), state: stateOf(u), lv: lv(u), max: u.max, cost: cost(u, lv(u)), can: canBuy(u), tier: tierOf(u, lv(u)) }; }); },
      select: function (id) { select(BY[id]); }, build: function (id, n) { return build(BY[id], n); }, flag: function (k) { pickFlag(k); hoist(); },
      set: function (o) { if (o.beli !== undefined) P.beli = o.beli; if (o.bosses !== undefined) P.bossesBeaten = o.bosses; if (o.flag !== undefined) P.shipFlag = o.flag; if (o.levels) { for (var k in o.levels) { P.upgrades[BY[k].real] = o.levels[k]; delete vis[k]; } } if (o.all !== undefined) U.forEach(function (u) { P.upgrades[u.real] = Math.min(u.max, o.all); delete vis[u.id]; }); if (o.income !== undefined) KNOB.income = o.income; maskCache = {}; syncCrew(); card(); },
      fresh: function () { U.forEach(function (u) { P.upgrades[u.real] = 0; }); vis = {}; P.shipFlag = null; P.flagChanges = 0; crabs = []; syncCrew(); sel = best(); if (sel) tab = sel.branch; card(); },
      freeze: function (on) { frozen = !!on; }, step: function (ms) { var n = Math.ceil(ms / 16); for (var i = 0; i < n; i++) advance(ms / n); }, seek: function (ms) { PAGE.test.freeze(true); PAGE.test.step(ms); },
      forceMaster: function () { forceMaster = true; }, unbuilt: function (o, l) { UNB.open = o; UNB.locked = l || o; silCache = {}; }, gull: function () { landGull(); gull.x = gull.tx; gull.y = gull.ty; gull.fly = false; gull.until = T + 1e9; var p = stageXY(gull.x + 3, gull.y + 3); return { x: p[0], y: p[1] }; }, seed: function (s) { seed = s || 12345; },
      tutorial: function (n) { if (n === 'reset') { try { window.localStorage.removeItem('up_seen'); } catch (e) { } n = 0; } tut = { step: n === undefined ? -1 : n, at: -1 }; if (tut.step < 0) tutEnd(); tutSync(); }, tab: function (k) { tab = k; card(); }, focus: function (id) { select(BY[id], true); },
      drawOne: function (ctx, id, t, l, time) { var keep = g; g = ctx; DRAW[id](t, l, time || 0); g = keep; }, sprites: { CRAB: CRAB, CRABP: CRABP, spr: function (ctx, rows, pal, x, y, f) { var keep = g; g = ctx; spr(rows, pal, x, y, f); g = keep; } }
    }
  };
})();
