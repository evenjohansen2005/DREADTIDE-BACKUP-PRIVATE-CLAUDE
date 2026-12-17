/* SKILLS v2 (brief 284b, 2026-12-17): the four card slots WEAPON · FRUIT · CREW · ULTIMATE and the shelf behind each.
   window.PAGE_SKILLS = { open(stage, opt), SK, test }.  v1 is kept in lab/v1/.
   - Slots (DECISIONS 02:44 Q8): STYLE is gone; SMOKE FAN and FORGE FLOOR became CREW moves, LIGHTS OUT a fruit, ECHOES an ultimate.
   - FRUIT = the dreadfruits of pages/rolls (same art, lab/art.js) + the other fruit powers; you hold ONE fruit + 1 storage slot (Q5), so most are "to find".
   - CREW = the crew mates' moves (pages/crew/art/mates.js numbers, their heads and busts) + the crew moves of skills2 / v1.
   - REAL skills (the fight's cards, slice.js numbers) preview THE FIGHT CLIP; invented ones a SNEAK PEEK film; a move with no clip yet shows its picture.
   - Stars: the same skill again = +1 star = +10% damage; 5 stars = AWAKENED (the same tile grows: a glow, a crown row, +50%). Never a second tile.
   - Shelf order: in your hand, NEW, nearly awakened (4 stars), owned by rarity (high first), then ONE "N MORE TO FIND" tile grouped by where they come from.
   ALL DATA IS MOCK (who owns what, stars, NEW, sources, every invented number). ?many=1 adds 60 mock skills to prove 100+. ?alt=1 = the alternative main screen. */
(function () {
  'use strict';
  var SLOTS = ['WEAPON', 'FRUIT', 'CREW', 'ULTIMATE'];
  var RN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  var RC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'], RD = ['#5A6478', '#1E6A34', '#1A3E8A', '#4A2080', '#8A5A0E', '#6A0A24', '#0B1026'];
  var RTXT = ['#1A1E2C', '#0A2616', '#061C4A', '#FFFFFF', '#2C1606', '#FFFFFF', '#19D3C5'], RBG = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#0B1026'];
  var SFX = '../../../sfx/final/', HUD = '../fight/lab/slice2/hud-card-';
  var G = { CHEST: 'FROM CHESTS', BOSS: 'FROM BOSSES', PASS: 'BATTLE PASS', CRAFT: 'CRAFTING', ROLL: 'ROLLS', SHOP: 'FRUIT SHOP', STARS: 'CREW STARS' };
  /* k: 'clip' (the fight's own clip), 'film' (sneak peek film), 'bust' (crew move with no clip: the mate's bust), 'fruit' (dreadfruit with no clip).
     pic: tile picture (32 x 24 art px). own: stars 0-5 when owned (missing = locked). how: [group, plain text]. cut: the tease freeze for locked films (s). */
  var SK = [
    /* WEAPON */
    { id: 'keel', name: 'KEEL BREAKER', word: 'KEEL', slot: 'WEAPON', r: 0, k: 'clip', dmg: 150, hits: 1, sec: 6, reach: 'SPLASH 50%', line: 'A plank-cracking slam. Neighbours take half.' },
    { id: 'snuff', name: 'LANTERN SNUFF', word: 'SNUFF', slot: 'WEAPON', r: 1, k: 'clip', dmg: 160, hits: 1, sec: 10, reach: 'LINE 70%', line: 'One cut in the dark runs down the line.' },
    { id: 'thrust', name: 'TRIPLE THRUST', word: 'THRUST', slot: 'WEAPON', r: 0, k: 'film', dmg: 160, hits: 3, sec: 6, reach: 'ONE FOE', line: 'Three stabs. The third knocks him back.' },
    { id: 'chain', name: 'CHAIN SHOT', word: 'CHAIN SHOT', slot: 'WEAPON', r: 1, k: 'film', dmg: 120, hits: 1, sec: 9, reach: 'LINE', line: 'Two balls on a chain trip the whole line.' },
    { id: 'haul', name: 'HAUL IN', word: 'HAUL IN', slot: 'WEAPON', r: 2, k: 'film', dmg: 240, hits: 2, sec: 10, reach: 'LINE + PULL', line: 'The anchor drags the line into one heap.' },
    { id: 'fishing', name: 'GONE FISHING', word: 'FISHING', slot: 'WEAPON', r: 4, k: 'film', dmg: 600, hits: 2, sec: 16, reach: 'FRONT + SPLASH', line: 'Hooked! Up in the sky, down on his friends.', how: ['BOSS', 'HARBOUR WARDEN, 1 IN 40'], cut: .55 },
    { id: 'guillotine', name: 'TIDAL GUILLOTINE', word: 'GUILLOTINE', slot: 'WEAPON', r: 4, k: 'film', dmg: 420, hits: 1, sec: 14, reach: 'LINE 100%', line: 'One cut splits the sea, and the line.', how: ['BOSS', 'WARDEN, SEA 3 AND UP'], cut: 1.5 },
    { id: 'double', name: 'DOUBLE OR DROWN', word: 'DOUBLE', slot: 'WEAPON', r: 4, k: 'film', v916: 1, dmg: 1023, hits: 10, sec: 15, reach: 'ONE FOE', line: 'Every hit doubles the next: 1, 2, 4 ... 512.', how: ['CRAFT', '3 RARE WEAPON SKILLS'], cut: 2.9 },
    { id: 'mega', name: 'MEGALODON', word: 'MEGALODON', slot: 'WEAPON', r: 5, k: 'film', dmg: 700, hits: 7, sec: 20, reach: 'FRONT + HOPS', line: 'Six sharks bite. Then the big jaws close.', how: ['CHEST', "DEEP-SEA OR KRAKEN'S CHEST"], cut: 2.45 },
    /* FRUIT (you hold one; one storage slot) */
    { id: 'gulls', name: 'GULLS', word: 'GULLS', slot: 'FRUIT', r: 2, k: 'fruit', fruit: 'gulls', dmg: 220, hits: 1, sec: 12, reach: 'ONE FOE', line: 'Ten thousand gulls carry one enemy off.' },
    { id: 'wire', name: 'LIVE WIRE', word: 'WIRE', slot: 'FRUIT', r: 2, k: 'clip', dmg: 160, hits: 1, sec: 10, reach: 'CHAIN 70%', line: 'Lightning jumps from foe to foe.' },
    { id: 'salt', name: 'SALT STATUES', word: 'SALT', slot: 'FRUIT', r: 3, k: 'fruit', fruit: 'salt', dmg: 300, hits: 1, sec: 14, reach: 'FRONT ROW', line: 'One hit turns the front row to salt.', how: ['ROLL', 'FRUIT ROLL: 27%'] },
    { id: 'undertow', name: 'UNDERTOW', word: 'UNDERTOW', slot: 'FRUIT', r: 4, k: 'fruit', fruit: 'undertow', dmg: 450, hits: 2, sec: 16, reach: 'ALL', line: 'The sea drains, then hits back as a fist.', how: ['ROLL', 'FRUIT ROLL: 10%'] },
    { id: 'lantern', name: 'LANTERN', word: 'LANTERN', slot: 'FRUIT', r: 5, k: 'fruit', fruit: 'lantern', dmg: 650, hits: 1, sec: 20, reach: 'ALL', line: 'One light. They all walk into the jaws.', how: ['ROLL', 'FRUIT ROLL: 2.7%'] },
    { id: 'moonfall', name: 'MOONFALL', word: 'MOONFALL', slot: 'FRUIT', r: 6, k: 'film', fruit: 'moonfall', dmg: 740, hits: 7, sec: 22, reach: 'ALL ON LAST', line: 'You harpoon the moon and pull it down.', how: ['ROLL', 'FRUIT ROLL: 0.3%'], cut: 2.45 },
    { id: 'moon', name: 'MOONWELL', word: 'MOONWELL', slot: 'FRUIT', r: 1, k: 'clip', dmg: 120, hits: 1, sec: 13, reach: 'ALL 80%', line: 'The moon splits. Both halves fall.', how: ['SHOP', 'SOME DAYS IN THE SHOP'], cut: .8 },
    { id: 'slap', name: 'TIDE SLAP', word: 'TIDE SLAP', slot: 'FRUIT', r: 1, k: 'film', dmg: 130, hits: 1, sec: 10, reach: 'ALL 3', line: 'A hand of sea water slaps the row flat.', how: ['SHOP', 'SOME DAYS IN THE SHOP'], cut: 1.4 },
    { id: 'beacon', name: 'LIGHTHOUSE', word: 'BEACON', slot: 'FRUIT', r: 2, k: 'clip', dmg: 170, hits: 1, sec: 10, reach: 'LINE 70%', line: 'A lighthouse beam burns down the line.', how: ['SHOP', 'SOME DAYS IN THE SHOP'], cut: 1.0 },
    { id: 'anchor', name: 'ANCHOR RAIN', word: 'ANCHORS', slot: 'FRUIT', r: 3, k: 'film', dmg: 670, hits: 15, sec: 18, reach: 'RANDOM + BIG', line: 'Anchors rain down. Then THE BIG ONE.', how: ['CHEST', 'GOLD CHEST OR BETTER'], cut: 2.2 },
    { id: 'lightsout', name: 'LIGHTS OUT', word: 'LIGHTS OUT', slot: 'FRUIT', r: 3, k: 'film', dmg: 470, hits: 4, sec: 14, reach: 'ALL ON LAST', line: 'The lanterns die. Three cuts in the dark.', how: ['BOSS', 'ANY BOSS AT NIGHT, 1 IN 25'], cut: 2.8 },
    { id: 'bottle', name: 'STORM IN A BOTTLE', word: 'BOTTLE', slot: 'FRUIT', r: 4, k: 'film', dmg: 580, hits: 9, sec: 18, reach: 'ALL ON LAST', line: 'The boarders, corked in a bottle storm.', how: ['CHEST', 'DIAMOND CHEST OR BETTER'], cut: 2.5 },
    { id: 'door', name: 'THE SEVENTH DOOR', word: 'DOOR', slot: 'FRUIT', r: 5, k: 'film', dmg: 777, hits: 7, sec: 20, reach: 'UP TO 7', line: 'A door opens and pulls seven through.', how: ['BOSS', 'BEAT 7 BOSSES: YOU BEAT {boss}'], cut: 2.0 },
    { id: 'narwhal', name: 'NARWHAL LANCE', word: 'NARWHAL', slot: 'FRUIT', r: 5, k: 'film', dmg: 800, hits: 2, sec: 30, reach: 'LINE', line: 'Ride a narwhal through the line. Then the beam.', how: ['CHEST', 'DEEP-SEA CHEST'], cut: 2.4 },
    { id: 'ransom', name: "KING'S RANSOM", word: 'RANSOM', slot: 'FRUIT', r: 5, k: 'film', dmg: 1000, hits: 3, sec: 30, reach: 'FRONT, GROWS', line: 'Every cut feeds the blade gold.', how: ['CHEST', 'RUBY CHEST OR BETTER'], cut: 2.6 },
    /* CREW (a mate does it; the crew page's numbers) */
    { id: 'c-wren', name: 'FULL BROADSIDE', word: 'BROADSIDE', slot: 'CREW', r: 0, k: 'bust', mate: 'wren', dmgTxt: '5 x 60%', hits: 5, sec: 20, reach: 'EACH' },
    { id: 'smoke', stand: 1, name: 'SMOKE FAN', word: 'SMOKE', slot: 'CREW', r: 0, k: 'clip', mate: 'wren', dmg: 130, hits: 7, sec: 9, reach: 'CHAIN 60%', line: 'Wren fans six shots through the smoke.' },
    { id: 'c-sorrel', name: 'LAST BOTTLE', word: 'LAST BOTTLE', slot: 'CREW', r: 0, k: 'bust', mate: 'sorrel', dmgTxt: '+18%', hits: 1, sec: 20, reach: 'CREW' },
    { id: 'grog', name: 'GROG BOTTLE', word: 'GROG', slot: 'CREW', r: 0, k: 'film', mate: 'sorrel', dmgTxt: '90', hits: 1, sec: 7, reach: 'ONE + DIZZY', line: 'Sorrel lobs a bottle: stars, and he wobbles.' },
    { id: 'c-knox', name: 'ANCHOR UPPERCUT', word: 'UPPERCUT', slot: 'CREW', r: 2, k: 'bust', mate: 'knox', dmgTxt: '260', hits: 1, sec: 9, reach: 'FRONT' },
    { id: 'cannon', stand: 1, name: 'CANNONBALL CAPTAIN', word: 'CANNONBALL', slot: 'CREW', r: 4, k: 'film', mate: 'knox', dmgTxt: '300 EACH', hits: 3, sec: 18, reach: 'LINE', line: 'Knox fires you from the cannon: STRIKE!', how: ['STARS', 'KNOX AT 3 STARS: HE HAS 2'], cut: 1.5 },
    { id: 'c-vesper', name: 'CHECKMATE', word: 'CHECKMATE', slot: 'CREW', r: 3, k: 'bust', mate: 'vesper', dmgTxt: '+80%', hits: 0, sec: 12, reach: '3 MARKS' },
    { id: 'c-nettle', name: 'STING OPERATION', word: 'STING', slot: 'CREW', r: 3, k: 'bust', mate: 'nettle', dmgTxt: '45/S', hits: 8, sec: 14, reach: 'ALL' },
    { id: 'c-fathom', name: 'ECHO', word: 'ECHO', slot: 'CREW', r: 3, k: 'bust', mate: 'fathom', dmgTxt: '70%', hits: 1, sec: 16, reach: 'COPY', how: ['ROLL', 'CREW ROLL: FATHOM 12%'] },
    { id: 'c-kuroshio', name: 'ONE STROKE', word: 'ONE STROKE', slot: 'CREW', r: 4, k: 'bust', mate: 'kuroshio', dmgTxt: '900', hits: 1, sec: 18, reach: 'ROW' },
    { id: 'c-marrow', name: 'UNSEAL', word: 'UNSEAL', slot: 'CREW', r: 4, k: 'bust', mate: 'marrow', dmgTxt: '1,600', hits: 1, sec: 22, reach: 'ONE', how: ['ROLL', 'CREW ROLL: MARROW 2%'] },
    { id: 'forge', stand: 1, name: 'FORGE FLOOR', word: 'FORGE', slot: 'CREW', r: 3, k: 'clip', mate: 'marrow', dmg: 150, hits: 1, sec: 10, reach: 'ALL 80%', line: 'Marrow\'s arm turns the deck to a forge.', how: ['ROLL', 'CREW ROLL: MARROW 2%'], cut: .9 },
    { id: 'c-barnaby', name: 'STILL GOT IT', word: 'STILL GOT IT', slot: 'CREW', r: 4, k: 'bust', mate: 'barnaby', dmgTxt: '700', hits: 1, sec: 15, reach: 'PIERCE', how: ['ROLL', 'CREW ROLL: BARNABY 2%'] },
    { id: 'powder', stand: 1, name: 'POWDER TRAIL', word: 'POWDER', slot: 'CREW', r: 3, k: 'film', mate: 'barnaby', dmgTxt: '150+150+300', hits: 3, sec: 12, reach: 'LINE', line: 'A powder trail, a spark: boom, boom, KEG.', how: ['ROLL', 'CREW ROLL: BARNABY 2%'], cut: 2.0 },
    { id: 'c-biscuit', name: 'SNACK TIME', word: 'SNACK TIME', slot: 'CREW', r: 5, k: 'bust', mate: 'biscuit', dmgTxt: '3,000', hits: 1, sec: 40, reach: 'ALL' },
    /* ULTIMATE */
    { id: 'sky', name: 'SKYFIRE SALUTE', word: 'SKYFIRE', slot: 'ULTIMATE', r: 1, k: 'clip', dmg: 600, hits: 1, sec: 26, reach: 'ALL 100%', line: 'Fireworks rain on every boarder.' },
    { id: 'tide', name: 'TIDE BREAKER', word: 'TIDE', slot: 'ULTIMATE', r: 3, k: 'clip', dmg: 600, hits: 6, sec: 26, reach: 'ALL 100%', line: 'Six cuts and a wave.' },
    { id: 'bell', name: 'THIRD BELL', word: 'THIRD BELL', slot: 'ULTIMATE', r: 4, k: 'film', dmg: 600, hits: 4, sec: 26, reach: 'ALL', line: 'Three rings. Then the bell drops on them.' },
    { id: 'mutiny', name: 'MUTINY', word: 'MUTINY', slot: 'ULTIMATE', r: 5, k: 'film', dmg: 810, hits: 9, sec: 28, reach: 'THEY HIT EACH OTHER', line: 'Throw gold. They fight each other for it.', how: ['CHEST', 'RUBY CHEST OR BETTER'], cut: 2.6 },
    { id: 'echoes', name: 'ECHOES OF THE DROWNED', word: 'ECHOES', slot: 'ULTIMATE', r: 5, k: 'film', v916: 1, dmg: 456, hits: 6, sec: 18, reach: 'ONE FOE', line: 'Six drowned captains copy your swing.', how: ['PASS', 'PREMIUM TRACK, TIER 30'], cut: 2.5 },
    { id: 'fleet', name: 'GHOST FLEET', word: 'GHOST FLEET', slot: 'ULTIMATE', r: 5, k: 'film', dmg: 1200, hits: 11, sec: 28, reach: 'STACKS x10', line: 'Ghost ships fire. Every shot stacks the broadside.', how: ['PASS', 'PREMIUM TRACK, TIER 50'], cut: 2.45, awake: { name: 'GHOST FLEET: AWAKENED', film: 'awake', cut: 2.1, line: 'At 5 stars the fleet becomes one flagship and rams.' } },
    { id: 'sea', name: 'THE SEA STANDS UP', word: 'THE SEA', slot: 'ULTIMATE', r: 6, k: 'film', v916: 1, dmg: 900, hits: 1, sec: 34, reach: 'ALL + PUSH', line: 'The ocean stands up and falls on them.', how: ['CHEST', "KRAKEN'S CHEST ONLY"], cut: 2.45 }
  ];
  /* the demo player (mock): stars per owned skill; NEW; favourites; what is in each slot; the fruit in storage */
  var OWN0 = { keel: 5, snuff: 1, thrust: 3, chain: 4, haul: 1, gulls: 2, wire: 1, 'c-wren': 2, smoke: 1, 'c-sorrel': 1, grog: 1, 'c-knox': 2, 'c-vesper': 1, 'c-nettle': 1, 'c-kuroshio': 3, 'c-biscuit': 1, sky: 2, tide: 1, bell: 1 };
  var NEW0 = { haul: 1, grog: 1, bell: 1 }, FAV0 = { keel: 1, 'c-kuroshio': 1 }, LO0 = { WEAPON: 'keel', FRUIT: 'gulls', CREW: 'c-wren', ULTIMATE: 'sky' };
  var BY = {};
  function prep() { BY = {}; SK.forEach(function (s) {
    BY[s.id] = s; if (!s.film) s.film = s.k === 'clip' || s.k === 'film' ? s.id : null;
    s.pic = s.fruit ? 'pics/fruit-' + s.fruit + '.png' : s.mate && s.k === 'bust' ? 'pics/face-' + s.mate + '.png' : 'pics/t-' + s.id + '.png';
    s.picK = s.fruit ? 'fruit' : s.mate && s.k === 'bust' ? 'face' : 't';
    if (s.mate && window.C276) { var m = C276.BY[s.mate]; if (m && !s.line) s.line = m.l1 + ' ' + m.l2; }
    if (!s.line) s.line = ''; }); }

  var P = window.PLAYER || {}, el = {}, cur = { slot: 'WEAPON', sel: null }, MUTE = false, playing = null, raf = 0, teaseT = 0, busy = false, ALT = false, COLS = 4;
  var F = { owned: false, fav: false, rar: -1, sort: 0 }, SORTS = ['BEST FIRST', 'DAMAGE', 'RECHARGE', 'A TO Z'], scrollRow = 0;
  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var HAVE = { ui_tap: 1, ding: 1 };   /* 310-C: the only files in sfx/final/; slam, ring_lock and reveal_* were 404s (silent anyway), now they are not asked for. No new sounds (his 121). */
  function snd(f, v) { if (!HAVE[f]) return; if (MUTE || (P.settings && P.settings.sound === false)) return; try { var a = new Audio(SFX + f + '.webm'); a.volume = v || .35; var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function stars(s) { if (GM && (s.slot === 'FRUIT' || s.slot === 'CREW')) return gameStars(s); var v = P.skills.own[s.id]; return v === undefined ? -1 : v; }
  /* 307-B ONE FRUIT, ONE CREW (fxkit/game/DATA-CONTRACT.md). In the game (state.js gives PLAYER.crew) the FRUIT tab is PLAYER.fruit's move only (none: one locked tile,
     ROLL A FRUIT) and the CREW tab the CREW CARD move of every mate in PLAYER.crew.owned, with their stars. The loadout's FRUIT is PLAYER.fruit and its CREW is the mate
     IN FRONT (PLAYER.crew.deck[0]): shown here, picked on the CREW page. Outside the game the demo shelf is as before. */
  var GM = false, NOFRUIT = { id: 'nofruit', name: 'NO FRUIT YET', word: 'NO FRUIT', slot: 'FRUIT', r: 0, k: 'none', dmgTxt: '-', hits: 0, sec: 0, reach: '-', line: 'Roll a fruit on the ROLLS page. It goes in this slot.', how: ['ROLL', 'A FRUIT ROLL'] };
  function gameStars(s) { if (s.slot === 'FRUIT') return P.fruit && s.fruit && s.id === P.fruit.id ? Math.max(0, Math.min(5, P.fruit.stars | 0)) : -1;
    var m = s.k === 'bust' && s.mate && s.id === 'c-' + s.mate && P.crew.owned[s.mate]; return m ? Math.max(0, Math.min(5, m.stars | 0)) : -1; }
  function front() { var d = P.crew.deck || []; return d[0] || d[1] || null; }
  function gameLoadout() { if (!GM) return; var L = P.skills.loadout, f = front(); L.FRUIT = P.fruit && BY[P.fruit.id] && BY[P.fruit.id].slot === 'FRUIT' ? P.fruit.id : 'nofruit';
    if (f && BY['c-' + f]) L.CREW = 'c-' + f; }
  function owned(s) { return stars(s) >= 0; }
  function awake(s) { return stars(s) >= 5; }
  function dmgOf(s) { if (s.dmgTxt) return s.dmgTxt; return fmt(dmgN(s)); }   /* +10% a star; 5 stars = AWAKENED = +50% */
  function dmgN(s) { return s.dmg ? Math.round(s.dmg * (1 + .1 * Math.min(Math.max(0, stars(s)), 5))) : parseInt(String(s.dmgTxt).replace(/[^0-9]/g, ''), 10) || 0; }
  function nameOf(s) { return awake(s) ? (s.awake ? s.awake.name : s.name + ': AWAKENED') : s.name; }
  function how(s) { return (s.how || ['', '']).map(function (t) { return t.replace('{boss}', P.bossesBeaten || 0); }); }
  function press(n, fn) { n.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fn(e); }); }
  function again(n, c) { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); }
  function sign(t) { if (window.SHELL && SHELL.sign) { SHELL.sign(t, 2200); return; } el.sign.textContent = t; again(el.sign, 'on'); }   /* the shell's own sign; ours only without the shell */

  /* ---------------------------------------------------------------- pixel bits, all on the 3-px grid */
  function ART(rows, pal) { var h = rows.length, w = rows[0].length, c = cv(w, h), x = c.getContext('2d'); rows.forEach(function (r, y) { for (var i = 0; i < w; i++) { var ch = r.charAt(i); if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } } }); return c; }
  var STAR = ['..k..', '.kyk.', 'kyyyk', '.kyk.', 'k.k.k'], STARP = { k: '#0A1226', y: '#FFD23C' }, STAR0P = { k: '#0A1226', y: '#2A3358' }, STARC = { k: '#0A1226', y: '#19D3C5' };
  STAR = ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'];
  var HEART = ['.kk.kk.', 'krrkrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'], HEARTP = { k: '#0A1226', r: '#FF5C8A' }, HEART0P = { k: '#0A1226', r: '#3A4670' };
  function pix(rows, pal, k, par, cls) { var a = ART(rows, pal), c = cv(a.width * k, a.height * k), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, c.width, c.height); if (cls) c.className = cls; if (par) par.appendChild(c); return c; }
  function starRow(par, n, cal) { var d = mk('div', 'stars', par); for (var i = 0; i < 5; i++) pix(STAR, i < n ? (n >= 5 ? STARC : STARP) : STAR0P, 3, d); return d; }
  function lockCv(par, k) { var s = SHELL.test.icon('lock'), c = cv(s.width * k, s.height * k), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, c.width, c.height); if (par) par.appendChild(c); return c; }   /* k = whole screen px per art px (3) */
  /* a tile picture: 32 x 24 art px at 3 = 96 x 72. Fruits are 32 x 32 (rows 5-28 shown), faces 26 x 26 (centred, rows 1-24) */
  var IMG = {};
  function img(src, cb) { if (IMG[src]) { if (IMG[src].complete) cb(IMG[src]); else IMG[src].addEventListener('load', function () { cb(IMG[src]); }); return; } var im = IMG[src] = new Image(); im.onload = function () { cb(im); }; im.src = src; }
  function picCv(s, w, h) { var c = cv(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false;   /* the icon at 3 on its rarity's four flat bands */
    if (true) { var n = 4; for (var i = 0; i < n; i++) { x.fillStyle = mixc(RD[s.r], RC[s.r], i / (n + 1)); x.fillRect(0, Math.round(i * h / n / 3) * 3, w, h); } }
    if (s.id === 'nofruit') { var lk = SHELL.test.icon('lock'); x.drawImage(lk, Math.round((w - lk.width * 3) / 6) * 3, Math.round((h - lk.height * 3) / 6) * 3, lk.width * 3, lk.height * 3); return c; }
    var dx = Math.round((w - 96) / 6) * 3, dy = Math.round((h - 72) / 6) * 3, ic = window.SKICON && SKICON.get(s.icon || s.id);
    if (ic) ic.draw(x, dx, dy, 3);
    else img(s.pic, function (im) { x.drawImage(im, 0, 5, 32, 24, dx, dy, 96, 72); });   /* the dreadfruits: their own 32 x 32 art, rows 5-28 */
    return c; }
  function mixc(a, b, u) { var p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = function (sh) { return Math.round(((p >> sh) & 255) * (1 - u) + ((q >> sh) & 255) * u); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }


  /* PIXEL TEXT: a 3 x 5 capital font drawn in whole art pixels with a 1-art-px ink outline, shown at 3 (tile names, card names, tile tags), so the
     shelf and the loadout stay on the one 3-px grid. Glyph rows top to bottom; '1' = ink of the letter. */
  var GL = { A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'],
    F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['1', '1', '1', '1', '1'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'],
    L: ['100', '100', '100', '100', '111'], M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
    Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
    V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
    '0': ['111', '101', '101', '101', '111'], '1': ['01', '11', '01', '01', '01'], '2': ['110', '001', '010', '100', '111'], '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'],
    '5': ['111', '100', '110', '001', '110'], '6': ['011', '100', '110', '101', '010'], '7': ['111', '001', '010', '010', '010'], '8': ['010', '101', '010', '101', '010'], '9': ['010', '101', '011', '001', '110'],
    '!': ['1', '1', '1', '0', '1'], "'": ['1', '1', '0', '0', '0'], ':': ['0', '1', '0', '1', '0'], '-': ['00', '00', '11', '00', '00'], '+': ['000', '010', '111', '010', '000'], '/': ['001', '001', '010', '100', '100'], '%': ['101', '001', '010', '100', '101'], '.': ['0', '0', '0', '0', '1'], ' ': ['0', '0', '0', '0', '0'] };
  var SHORT = { 'c-wren': 'VOLLEY', 'c-vesper': 'CHECK', guillotine: 'BLADE', mega: 'SHARK', bell: 'BELL', fleet: 'FLEET', cannon: 'CANNON', 'c-barnaby': 'HARPOON', slap: 'SLAP', lightsout: 'LIGHTS' };   /* tile names that fit 32 art px */
  /* 310-C (307-B fault c): a mate's CREW-CARD tile says the move's own name, the one on its card (mates.js 'move' = s.name: FULL BROADSIDE, LAST BOTTLE, STILL GOT IT ...),
     never a short stand-in. A name wider than the tile goes on two lines: the first word(s) on the picture's foot, the last word in the name row (a long single word may
     run 1-2 art px over the tile's frame). Returns null for every other tile. */
  function cardLines(s) { if (s.k !== 'bust' || !s.mate || s.id !== 'c-' + s.mate) return null; var n = String(s.name).toUpperCase(); if (ptW(n) <= 34) return [n];
    var w = [], L = []; n.split(' ').forEach(function (q) { if (ptW(q) <= 35) w.push(q); else { var h = Math.ceil(q.length / 2); w.push(q.slice(0, h) + '-', q.slice(h)); } });   /* CHECK- MATE, OPERA- TION */
    w.forEach(function (q) { var j = L.length - 1; if (j >= 0 && !/-$/.test(L[j]) && ptW(L[j] + ' ' + q) <= 34 && L.length + (w.length - w.indexOf(q)) > 2) L[j] += ' ' + q; else L.push(q); });
    return L.length > 3 ? [n] : L; }
  function ptW(t) { var w = 0; for (var i = 0; i < t.length; i++) { var g = GL[t[i]] || GL[' ']; w += (t[i] === ' ' ? 2 : g[0].length) + 1; } return w + 1; }
  function ptext(t, col, k, maxArt) { t = String(t).toUpperCase(); if (maxArt && ptW(t) > maxArt && t.indexOf(' ') > 0) { var ws = t.split(' '); t = ws.reduce(function (a, b) { return a.length >= b.length ? a : b; }); }
    var w = ptW(t), h = 7, a = cv(w, h), x = a.getContext('2d'), cx = 1, i, r, c;
    x.fillStyle = col; for (i = 0; i < t.length; i++) { var g = GL[t[i]] || GL[' ']; if (t[i] !== ' ') for (r = 0; r < 5; r++) for (c = 0; c < g[r].length; c++) if (g[r][c] === '1') x.fillRect(cx + c, 1 + r, 1, 1); cx += (t[i] === ' ' ? 2 : g[0].length) + 1; }
    var d = x.getImageData(0, 0, w, h), o = x.createImageData(w, h); for (r = 0; r < h; r++) for (c = 0; c < w; c++) { var j = (r * w + c) * 4; if (d.data[j + 3]) { o.data.set(d.data.subarray(j, j + 4), j); continue; }
      var n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (q) { var X2 = c + q[0], Y2 = r + q[1]; return X2 >= 0 && Y2 >= 0 && X2 < w && Y2 < h && d.data[((Y2 * w + X2) * 4) + 3]; }); if (n) { o.data[j] = 5; o.data[j + 1] = 7; o.data[j + 2] = 15; o.data[j + 3] = 255; } }
    x.putImageData(o, 0, 0); var big = cv(w * k, h * k), bx = big.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(a, 0, 0, w * k, h * k); return big; }
  /* ---------------------------------------------------------------- the place behind the plates: the dusk deck, 427 x 195 art px at 3 */
  function backdrop() {
    var W = 427, H = 195, c = cv(W, H), x = c.getContext('2d'), y, i;
    var bands = [[0, '#1E1638'], [18, '#2A1E48'], [40, '#3A2A5A'], [62, '#54345F'], [80, '#7A4A6A'], [96, '#A85E64'], [108, '#D88A5A'], [118, '#F0B070']];
    bands.forEach(function (b, k) { x.fillStyle = b[1]; x.fillRect(0, b[0], W, (bands[k + 1] ? bands[k + 1][0] : 128) - b[0]); });
    for (i = 0; i < 60; i++) { x.fillStyle = i % 5 ? '#6A5A96' : '#FFE8C0'; x.fillRect((i * 73 + 11) % W, (i * 37 + 5) % 58, 1, 1); }
    x.fillStyle = '#FFD890'; for (y = 0; y < 11; y++) { var hw = Math.round(Math.sqrt(121 - (11 - y) * (11 - y)) * 1.6); x.fillRect(334 - hw, 117 + y, hw * 2, 1); }
    x.fillStyle = '#3A5A8A'; x.fillRect(0, 128, W, 28); x.fillStyle = '#2E4A78'; x.fillRect(0, 144, W, 12);
    for (i = 0; i < 40; i++) { x.fillStyle = i % 3 ? '#5A7AAA' : '#FFC890'; x.fillRect((i * 47 + 9) % W, 130 + (i * 13) % 24, 4 + i % 5, 1); }
    x.fillStyle = '#4A2E1A'; x.fillRect(0, 155, W, 4); x.fillStyle = '#9A6A3C'; x.fillRect(0, 155, W, 1);
    for (i = 0; i < W; i += 22) { x.fillStyle = '#6B4428'; x.fillRect(i, 155, 3, 13); }
    x.fillStyle = '#5A3A22'; x.fillRect(0, 168, W, 27); for (y = 168; y < H; y += 5) { x.fillStyle = '#4A2E18'; x.fillRect(0, y, W, 1); }
    x.fillStyle = 'rgba(8,8,24,.34)'; x.fillRect(0, 0, W, H);
    c.className = 'sk-bg'; return c;
  }
  function chainPic() { var c = cv(24, 14), x = c.getContext('2d'); x.fillStyle = '#05070F'; x.fillRect(0, 3, 24, 8); x.fillStyle = '#8A94A8'; x.fillRect(1, 4, 10, 6); x.fillRect(13, 5, 10, 4); x.fillStyle = '#C8D0DC'; x.fillRect(1, 4, 10, 1); x.fillRect(13, 5, 10, 1); x.fillStyle = '#05070F'; x.fillRect(4, 6, 4, 2); x.fillStyle = '#4A5468'; x.fillRect(1, 9, 10, 1); return 'url(' + c.toDataURL() + ')'; }
  function rays(r) { var N = 75, c = cv(N, N), x = c.getContext('2d'), i; x.fillStyle = RC[r]; for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; for (var d = 10; d < 37; d++) { var w = Math.max(1, Math.round(d / 12)); x.fillRect(Math.round(37 + Math.cos(a) * d - w / 2), Math.round(37 + Math.sin(a) * d - w / 2), w, w); } } return c; }

  /* ---------------------------------------------------------------- build */
  function frames() { var Fr = SHELL.test.frame, v = el.root.style;
    v.setProperty('--sk-plate', Fr({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
    v.setProperty('--sk-screen', Fr({ line: '#05070F', trim: '#C8D4F0', hi: '#3A4C8C', face: '#1C2548', lo: '#10162E' }));
    v.setProperty('--sk-off', Fr({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 2 }));
    v.setProperty('--sk-cast', Fr({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
    v.setProperty('--sk-buy', Fr({ line: '#12300A', trim: '#DCFFA8', hi: '#A6F25A', face: '#6FD62A', lo: '#2E8A12', lip: 3 }));
    v.setProperty('--sk-red', Fr({ line: '#3A0612', trim: '#FFB4C8', hi: '#8A1A34', face: '#5A0A20', lo: '#3A0612', lip: 2 }));
    v.setProperty('--sk-tile', Fr({ line: '#05070F', trim: '#46527E', hi: '#24336A', face: '#0F1634', lo: '#0A1024', lip: 1 }));
    v.setProperty('--sk-dash', Fr({ line: '#05070F', trim: '#8A94C8', hi: '#1C2548', face: '#141C3A', lo: '#10162E', lip: 1 }));
    RC.forEach(function (c, i) { v.setProperty('--sk-t' + i, Fr({ line: '#05070F', trim: c, hi: i === 6 ? '#0B4F5E' : '#24336A', face: i === 6 ? '#0B1026' : '#131C40', lo: '#0A1024' })); }); }

  function build(stage) {
    var R = el.root = mk('div', ALT ? 'alt' : '', stage); R.id = 'sk'; frames();
    R.appendChild(backdrop());
    el.row = mk('div', 'sk-row', R);
    /* the shelf */
    var col = el.col = mk('div', 'sk-pl sk-col', el.row);
    var tabs = mk('div', 'sk-tabs', col); el.tabs = {};
    SLOTS.forEach(function (s, i) { var t = mk('div', 'sk-tab', tabs); t.setAttribute('data-k', 'tab-' + s.toLowerCase()); mk('span', '', t, s); el.tabs[s] = t; press(t, function () { tab(s, true); }); });
    var fr = el.filt = mk('div', 'sk-filt', col);
    el.fOwn = mk('div', 'sk-fb', fr, 'OWNED'); el.fOwn.setAttribute('data-k', 'f-owned'); press(el.fOwn, function () { F.owned = !F.owned; scrollRow = 0; snd('ui_tap', .25); renderGrid(); });
    el.fFav = mk('div', 'sk-fb fav', fr); el.fFav.setAttribute('data-k', 'f-fav'); pix(HEART, HEARTP, 3, el.fFav); press(el.fFav, function () { F.fav = !F.fav; scrollRow = 0; snd('ui_tap', .25); renderGrid(); });
    el.fRar = mk('div', 'sk-fb rar', fr, 'ALL RARITIES'); el.fRar.setAttribute('data-k', 'f-rarity'); press(el.fRar, function () { F.rar = F.rar >= 6 ? -1 : F.rar + 1; scrollRow = 0; snd('ui_tap', .25); renderGrid(); });
    el.fSort = mk('div', 'sk-fb srt', fr, 'BEST FIRST'); el.fSort.setAttribute('data-k', 'f-sort'); press(el.fSort, function () { F.sort = (F.sort + 1) % SORTS.length; scrollRow = 0; snd('ui_tap', .25); renderGrid(); });
    el.gwrap = mk('div', 'sk-gwrap', col); el.grid = mk('div', 'sk-grid', el.gwrap); el.sbar = mk('div', 'sk-sbar', col); el.sthumb = mk('div', '', el.sbar);
    el.gwrap.addEventListener('wheel', function (e) { e.preventDefault(); scroll(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    var dragY = null; el.gwrap.addEventListener('pointerdown', function (e) { dragY = e.clientY; }); addEventListener('pointerup', function () { dragY = null; });
    addEventListener('pointermove', function (e) { if (dragY === null) return; var k = (SHELL.scale || 1), d = (e.clientY - dragY) / k; if (Math.abs(d) > 60) { scroll(d < 0 ? 1 : -1); dragY = e.clientY; } });
    /* MORE TO FIND: the locked ones, grouped by where they come from (covers the grid) */
    el.hint = mk('div', 'sk-hint', el.gwrap); el.hintH = mk('div', 'h ink2', el.hint, 'YOU HOLD ONE FRUIT, PLUS ONE IN STORAGE.'); el.hintT = mk('div', 't', el.hint, 'A NEW FRUIT REPLACES YOURS. EAT IT HERE TO SWAP WITH THE ONE IN STORAGE.');
    var gr = el.goroll = mk('div', 'sk-pl sk-goroll sk-btn ink2', el.hint, 'GO TO ROLLS'); gr.setAttribute('data-k', 'go-rolls'); press(gr, function () { snd('ui_tap', .3); if (window.SHELL && SHELL.go) SHELL.go('rerolls'); });
    el.find = mk('div', 'sk-find', col); el.findH = mk('div', 'h ink2', el.find, ''); var fx = mk('div', 'x sk-btn ink2', el.find, 'X'); fx.setAttribute('data-k', 'find-close'); press(fx, function () { el.find.classList.remove('on'); });
    el.findL = mk('div', 'l', el.find);
    /* the screen */
    var pv = el.pv = mk('div', 'sk-pl sk-pv', el.row), scr = el.scr = mk('div', 'sk-scr', pv);
    el.v = mk('video', 'src', scr); el.still = mk('canvas', 'still', scr); el.still.width = 640; el.still.height = 360; el.vb = { pause: function () { }, play: function () { }, style: {} };
    el.v.muted = true; el.v.playsInline = true; el.v.setAttribute('playsinline', ''); el.v.preload = 'auto'; paintLoop();
    el.tag = mk('div', 'sk-tag', scr, ''); el.cap = mk('div', 'sk-cap ink2', scr, ''); el.rw = mk('div', 'r', pv, ''); el.wt = mk('div', 'sk-wipe t', scr); el.wb = mk('div', 'sk-wipe b', scr);
    el.awk = mk('div', 'sk-awk sk-btn ink2', pv, 'SEE IT AWAKENED'); el.awk.setAttribute('data-k', 'see-awake'); press(el.awk, function () { var s = BY[cur.sel]; if (s && s.awake) { snd('ui_tap', .3); play(s, true); } });
    var te = el.tease = mk('div', 'sk-tease', scr); mk('div', 'dim', te); var ch = chainPic(); ['a', 'b'].forEach(function (k) { var c = mk('div', 'ch ' + k, te); c.style.backgroundImage = ch; });
    var pl = mk('div', 'plate ink2', te); lockCv(pl, 3); el.tA = mk('div', 'a', pl, 'GET IT TO SEE THE END'); el.tB = mk('div', 'b', pl, '');
    /* numbers + TRY IT */
    var st = el.st = mk('div', 'sk-pl sk-st', el.row); el.stH = mk('div', 'hd', st, 'IN THE FIGHT'); el.stat = {};
    [['dmg', 'DAMAGE'], ['hits', 'HITS'], ['sec', 'RECHARGE'], ['reach', 'REACH']].forEach(function (p, i) { var b = mk('div', 'sk-stat s' + i, st); b.style.top = (27 + i * 72) + 'px'; mk('i', '', b, p[1]); el.stat[p[0]] = { box: b, v: mk('b', 'ink2', b, ''), d: mk('em', 'ink2', b, '') }; });
    el.try = mk('div', 'sk-try sk-btn', st); mk('span', 'ink2', el.try, 'TRY IT'); mk('i', '', el.try, 'SOON'); el.try.setAttribute('data-k', 'try');
    press(el.try, function () { snd('ui_tap', .3); sign('TRAINING ROOM: NOT BUILT YET. YOU WILL TRY ANY SKILL ON THE CHAINED BOSS.'); });
    /* name row + favourite + action */
    var nr = mk('div', 'sk-name', el.row); el.nm = mk('div', 'n ink', nr, '');
    el.srow = mk('div', 'sr', nr); el.stxt = mk('span', 'st ink2', nr, '');
    el.fav = mk('div', 'sk-pl sk-heart sk-btn', el.row); el.fav.setAttribute('data-k', 'fav'); press(el.fav, function () { var s = BY[cur.sel]; if (!s) return; P.skills.fav[s.id] = !P.skills.fav[s.id]; if (P.changed) P.changed('skills'); snd('ui_tap', .3); renderGrid(); renderInfo(); });
    el.act = mk('div', 'sk-pl sk-act sk-sh sk-btn ink2', el.row, 'EQUIP'); el.act.setAttribute('data-k', 'equip');
    press(el.act, function () { if (el.act.classList.contains('eq')) equip(); else if (el.act.classList.contains('go')) { snd('ui_tap', .3); if (window.SHELL && SHELL.go) SHELL.go('crew'); } });
    /* the loadout */
    var lo = el.lo = mk('div', 'sk-pl sk-lo', el.row); mk('div', 't ink2', lo, 'YOUR LOADOUT'); el.loS = mk('div', 's', lo, 'YOUR FOUR FIGHT CARDS. TAP ONE TO CHANGE IT.');
    el.cards = {};
    SLOTS.forEach(function (s, i) { var c = mk('div', 'sk-pl sk-card sk-sh', el.row); c.style.left = (306 + i * 242) + 'px'; c.setAttribute('data-k', 'card-' + s.toLowerCase());
      var o = { el: c, pic: mk('div', 'pic', c), slot: mk('div', 'slot', c, s), nm: mk('div', 'nm ink2', c, ''), bar: mk('div', 'bar', c) }; o.u = mk('u', '', o.bar); el.cards[s] = o;
      press(c, function () { if (GM && s === 'WEAPON' && window.SHELL && SHELL.go) { snd('ui_tap', .3); SHELL.go('armory'); return; } tab(s, true); }); });   /* 310-C: the weapon card opens the ARMORY */
    el.flash = mk('div', 'sk-flash', R); el.sign = mk('div', 'sk-sign ink2', R, '');
    if (window.SHELL && SHELL.dev) { var d = mk('div', 'sk-dev sk-btn', R, 'DEV: OWN ALL'); press(d, function () { SK.forEach(function (s) { if (!owned(s)) P.skills.own[s.id] = 0; }); renderGrid(); renderInfo(); }); }
  }

  /* ---------------------------------------------------------------- the shelf */
  function list(slot) {
    var L = SK.filter(function (s) { return s.slot === slot; }), lo = P.skills.loadout[slot];
    function rank(s) { if (s.id === lo) return 0; if (P.skills.isNew[s.id]) return 1; if (stars(s) === 4) return 2; return 3; }
    var own = L.filter(owned).filter(function (s) { return (!F.fav || P.skills.fav[s.id]) && (F.rar < 0 || s.r === F.rar); });
    own.sort(function (a, b) {
      if (F.sort === 1) return dmgN(b) - dmgN(a); if (F.sort === 2) return a.sec - b.sec; if (F.sort === 3) return a.name < b.name ? -1 : 1;
      return rank(a) - rank(b) || b.r - a.r || stars(b) - stars(a) || (a.name < b.name ? -1 : 1); });
    var locked = L.filter(function (s) { return !owned(s) && (F.rar < 0 || s.r === F.rar) && !F.fav; });
    if (GM && (slot === 'FRUIT' || slot === 'CREW')) { L = L.filter(owned); locked = []; if (slot === 'FRUIT' && !L.length) L = [NOFRUIT]; }   /* 307-B: only what you have */
    return { own: own, locked: locked, all: L };
  }
  function scroll(d) { var n = el.rows || 0, max = Math.max(0, n - 3); scrollRow = Math.max(0, Math.min(max, scrollRow + d)); place(); }
  function place() { el.grid.style.transform = 'translateY(' + (9 - scrollRow * 120) + 'px)'; el.gwrap.classList.toggle('down', scrollRow > 0); var n = el.rows || 0, h = 348; if (n <= 3) { el.sbar.style.display = 'none'; return; } el.sbar.style.display = ''; var th = Math.max(36, Math.round(h * 3 / n / 3) * 3); el.sthumb.style.height = th + 'px'; el.sthumb.style.top = Math.round((h - th) * scrollRow / (n - 3) / 3) * 3 + 'px'; }
  function tileEl(s, i) {
    var t = mk('div', 'sk-tile', el.grid), st = stars(s), lo = P.skills.loadout[s.slot] === s.id;
    t.style.left = (i % COLS) * 105 + 'px'; t.style.top = Math.floor(i / COLS) * 120 + 'px'; t.style.boxShadow = 'inset 0 0 0 3px ' + RC[s.r]; t.setAttribute('data-k', 'tile-' + s.id);
    var p = picCv(s, 96, 72); p.className = 'pic'; t.appendChild(p);
    var two = cardLines(s);
    if (two) two.forEach(function (ln, k) { var c = ptext(ln, '#F4F8FF', 3); c.className = 'pnm'; c.style.left = Math.round((96 - c.width) / 6) * 3 + 'px'; if (k < two.length - 1) c.style.top = (78 - 24 * (two.length - 1 - k)) + 'px'; t.appendChild(c); });
    else { var nmc = ptext(SHORT[s.id] || s.word, '#F4F8FF', 3, 32); nmc.className = 'pnm'; nmc.style.left = Math.max(0, Math.round((96 - nmc.width) / 6) * 3) + 'px'; t.appendChild(nmc); }
    starRow(t, st);
    if (st >= 5) { t.classList.add('awake'); t.style.boxShadow = 'inset 0 0 0 3px ' + RC[6]; }
    if (lo) { var e1 = ptext('IN USE', '#9CF06A', 3); e1.className = 'peq'; t.appendChild(e1); } else if (P.skills.isNew[s.id]) { var e2 = ptext('NEW!', '#FFFFFF', 3); e2.className = 'pnw'; t.appendChild(e2); }
    if (P.skills.fav[s.id]) pix(HEART, HEARTP, 3, t, 'ht');
    if (s.id === cur.sel) t.classList.add('sel');
    press(t, function () { select(s.id, true); }); el.tiles[s.id] = t; return t;
  }
  function renderGrid() {
    var L = list(cur.slot), i = 0; el.grid.innerHTML = ''; el.tiles = {};
    L.own.forEach(function (s) { tileEl(s, i++); });
    if (!F.owned && L.locked.length) { var t = mk('div', 'sk-tile sk-more-t', el.grid); t.style.left = (i % COLS) * 105 + 'px'; t.style.top = Math.floor(i / COLS) * 120 + 'px'; t.setAttribute('data-k', 'tile-more');
      var q = mk('div', 'q', t); lockCv(q, 3); var qn = ptext(L.locked.length + ' MORE', '#FFE27A', 3); qn.className = 'pn'; qn.style.left = Math.round((96 - qn.width) / 6) * 3 + 'px'; q.appendChild(qn); var mt = ptext('TO FIND', '#FFE27A', 3); mt.className = 'pnm'; mt.style.left = Math.round((96 - mt.width) / 6) * 3 + 'px'; t.appendChild(mt); press(t, openFind); i++; }
    if (GM && cur.slot === 'FRUIT' && !P.fruit && !F.fav) { var t2 = mk('div', 'sk-tile sk-more-t', el.grid); t2.style.left = (i % COLS) * 105 + 'px'; t2.style.top = Math.floor(i / COLS) * 120 + 'px'; t2.setAttribute('data-k', 'tile-nofruit');
      if (cur.sel === 'nofruit') t2.classList.add('sel'); var q2 = mk('div', 'q', t2); lockCv(q2, 3); var r1 = ptext('ROLL A', '#FFE27A', 3); r1.className = 'pn'; r1.style.left = Math.round((96 - r1.width) / 6) * 3 + 'px'; q2.appendChild(r1);
      var r2 = ptext('FRUIT', '#FFE27A', 3); r2.className = 'pnm'; r2.style.left = Math.round((96 - r2.width) / 6) * 3 + 'px'; t2.appendChild(r2); press(t2, function () { select('nofruit', true); }); el.tiles.nofruit = t2; i++; }
    if (!i) mk('div', 'sk-empty ink2', el.grid, F.fav ? 'NO FAVOURITES HERE YET. TAP THE HEART ON A SKILL.' : 'NOTHING MATCHES. TAP A FILTER TO CLEAR IT.');
    el.rows = Math.ceil(i / COLS); var max = Math.max(0, el.rows - 3); if (scrollRow > max) scrollRow = max; place();
    SLOTS.forEach(function (s) { var t = el.tabs[s], o = list(s); t.classList.toggle('on', s === cur.slot); t.firstChild.textContent = s; });
    var L0 = list(cur.slot); el.fOwn.textContent = 'OWNED ' + L0.all.filter(owned).length + '/' + L0.all.length;
    var noF = GM && !P.fruit, free = noF && P.rollsFree && P.rollsFree.fruit > 0;   /* 316: with no fruit, the NEXT (get one) shows on every tab that has room under its tiles */
    el.hint.style.display = (cur.slot === 'FRUIT' || (noF && el.rows <= 1)) && !F.fav && F.rar < 0 ? '' : 'none';
    if (GM) { el.hintH.textContent = noF ? 'NEXT: GET YOUR FIRST FRUIT' : 'YOU HOLD ONE FRUIT, PLUS ONE IN STORAGE.'; el.hintT.textContent = noF ? 'A FRUIT IS A BIG MOVE FOR YOUR FRUIT CARD.' + (free ? ' YOUR FIRST FRUIT ROLL IS FREE.' : ' ROLL ONE ON THE ROLLS PAGE.') : 'A NEW FRUIT REPLACES YOURS. THE ONE IN STORAGE SWAPS ON THE ROLLS PAGE.'; el.goroll.textContent = free ? 'FREE FRUIT ROLL' : 'GO TO ROLLS'; el.loS.textContent = cur.slot === 'CREW' ? 'CREW CARD = THE MATE IN FRONT ON THE CREW PAGE.' : cur.slot === 'WEAPON' ? 'WEAPON CARD = THE WEAPON IN YOUR HAND. TAP IT: ARMORY.' : 'YOUR FOUR FIGHT CARDS. TAP ONE TO CHANGE IT.'; }
    el.fOwn.classList.toggle('on', F.owned); el.fFav.classList.toggle('on', F.fav); el.fRar.textContent = F.rar < 0 ? 'ALL RARITIES' : RN[F.rar]; el.fRar.style.color = F.rar < 0 ? '' : RC[F.rar]; el.fSort.textContent = SORTS[F.sort];
  }
  function openFind() {
    var L = list(cur.slot).locked, by = {}; snd('ui_tap', .3); L.forEach(function (s) { var g = s.how ? s.how[0] : 'CHEST'; (by[g] = by[g] || []).push(s); });
    el.findH.textContent = L.length + ' MORE ' + cur.slot + ' SKILLS TO FIND'; el.findL.innerHTML = '';
    Object.keys(G).forEach(function (g) { if (!by[g]) return; var b = mk('div', 'grp', el.findL); mk('div', 'gh ink2', b, G[g] + '  ' + by[g].length);
      by[g].sort(function (a, c) { return a.r - c.r; }).forEach(function (s) { var c = mk('div', 'chip sk-btn', b); c.setAttribute('data-k', 'find-' + s.id); c.style.borderColor = RC[s.r];
        var p = picCv(s, 96, 72); p.className = 'cp'; c.appendChild(p); var tx = mk('div', 'ct', c); var n = mk('div', 'cn ink2', tx, s.name); n.style.color = RC[s.r]; mk('div', 'cw', tx, how(s)[1]);
        press(c, function () { el.find.classList.remove('on'); select(s.id, true); }); }); });
    el.find.classList.add('on'); el.find.scrollTop = 0;
  }

  /* ---------------------------------------------------------------- the loadout cards: the fight card's frame, slot tag, word and bar; the picture is the tile picture at 3 on the rarity's bands */
  function cardSet(o, s) { o.pic.innerHTML = ''; o.pic.appendChild(picCv(s, 213, 72, true)); o.nm.innerHTML = ''; var nc = ptext(cardLines(s) ? s.name : s.word, '#F4F8FF', 3, 72); nc.style.marginLeft = Math.max(0, Math.round((224 - nc.width) / 6) * 3) + 'px'; o.nm.appendChild(nc); o.u.style.background = RC[s.r];   /* 310-C: a crew card says the move's full name, as the tile and the CREW page do */ o.u.style.boxShadow = 'inset 0 3px 0 rgba(255,255,255,.55)'; o.el.classList.toggle('awk', awake(s)); }
  function renderCards() { SLOTS.forEach(function (s) { var o = el.cards[s]; if (GM && s === 'WEAPON') weaponCard(o); else cardSet(o, BY[P.skills.loadout[s]]); o.el.classList.toggle('on', s === cur.slot); }); }
  /* 310-C (his item): in the game the WEAPON card is THE WEAPON IN YOUR HAND (PLAYER.equipped.weapon + its PLAYER.weapons entry), drawn from the armory's own art
     (M4ART rasterised natively by M4.raster, lying blade-right as the armory's anvil view; chest2 pictures turned by 90 degrees), on the 3-px grid; a tap opens the ARMORY.
     PLAYER.loadout.weapon (the weapon tab's move) is still written for the fight. */
  var WBK = {};
  function handW() { var id = P.equipped && P.equipped.weapon, L = P.weapons || [], e = null, M = window.MODEL4, r; if (!id) return null;
    for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === id) e = L[i];
    r = e && typeof e.rarity === 'number' ? e.rarity : 0; if (M) M.POOL.forEach(function (row, ri) { if (row.indexOf(id) >= 0) r = ri; });
    return { id: id, name: (e && e.name) || (M && M.NAMES[id]) || String(id).toUpperCase(), r: Math.max(0, Math.min(6, r)), grade: (e && e.grade) || 'F' }; }
  function wBake(id, bw, bh) { var d = window.M4ART && window.M4ART[id]; if (!d || !window.M4 || !window.M4.raster) return null;
    function bk(k) { var key = id + '|' + k.toFixed(3); if (WBK[key]) return WBK[key]; var o = {}; for (var q in d) o[q] = d[q]; o.id = id + '_sk' + k.toFixed(3); o.k = k;
      var r = window.M4.raster(o, 90, 0, 0, false), W = r.c.width, H = r.c.height, px = r.c.getContext('2d').getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return (WBK[key] = { c: r.c, x0: x0, y0: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, k: k }); }
    var b = bk(2.0), s = Math.min(bw / b.w, bh / b.h); if (s < 1) b = bk(Math.max(0.3, 2.0 * s * 0.97)); if (b.w > bw || b.h > bh) b = bk(Math.max(0.3, b.k * Math.min(bw / b.w, bh / b.h) * 0.96)); return b; }
  function weaponCard(o) { var w = handW(), r = w ? w.r : 0, c = cv(213, 72), x = c.getContext('2d'), n = 4, i; x.imageSmoothingEnabled = false;
    for (i = 0; i < n; i++) { x.fillStyle = mixc(RD[r], RC[r], i / (n + 1)); x.fillRect(0, Math.round(i * 72 / n / 3) * 3, 213, 72); }
    if (w && /^c2_/.test(w.id)) img('../fight/lab/slice2/chest2/weapons/' + w.id.slice(3) + '.png', function (im) { var t = cv(im.naturalHeight, im.naturalWidth), g = t.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(im.naturalHeight, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0);
      var k = Math.max(1, Math.min(3, Math.floor(Math.min(201 / t.width, 66 / t.height)))); x.drawImage(t, Math.round((213 - t.width * k) / 6) * 3, Math.round((72 - t.height * k) / 6) * 3, t.width * k, t.height * k); });
    else if (w) { var b = wBake(w.id, 64, 21); if (b) x.drawImage(b.c, b.x0, b.y0, b.w, b.h, Math.round((71 - b.w) / 2) * 3, Math.round((24 - b.h) / 2) * 3, b.w * 3, b.h * 3); }
    o.pic.innerHTML = ''; o.pic.appendChild(c); o.nm.innerHTML = ''; var nc = ptext(w ? w.name : 'NO WEAPON', '#F4F8FF', 3, 72); nc.style.marginLeft = Math.max(0, Math.round((224 - nc.width) / 6) * 3) + 'px'; o.nm.appendChild(nc);
    o.u.style.background = RC[r]; o.u.style.boxShadow = 'inset 0 3px 0 rgba(255,255,255,.55)'; o.el.classList.remove('awk'); o.el.setAttribute('data-w', w ? w.id : ''); }

  /* ---------------------------------------------------------------- the info */
  function renderInfo() {
    var s = BY[cur.sel], eqd = BY[P.skills.loadout[s.slot]], own = owned(s), st = stars(s), r = awake(s) && s.awake ? 6 : s.r;
    el.nm.textContent = nameOf(s); el.nm.style.fontSize = nameOf(s).length > 18 ? '32px' : '';
    el.cap.textContent = awake(s) && s.awake ? s.awake.line : s.line;
    el.rw.textContent = s.id === 'nofruit' ? 'FRUIT SLOT' : RN[r] + ' ' + s.slot + (s.mate ? ': ' + s.mate.toUpperCase() : ''); el.rw.style.background = RBG[r]; el.rw.style.color = RTXT[r]; el.rw.style.borderColor = r === 6 ? '#19D3C5' : '#05070F';
    el.srow.innerHTML = ''; if (own) { starRow(el.srow, st); el.stxt.textContent = st >= 5 ? 'AWAKENED: +50% DAMAGE' : st === 4 ? 'ONE MORE COPY AWAKENS IT' : (5 - st) + ' MORE COPIES AWAKEN IT (+10% EACH)'; el.stxt.className = 'st ink2' + (st === 4 ? ' near' : ''); } else el.stxt.textContent = '';
    var real = s.k === 'clip' || (s.mate && s.k === 'bust');
    el.stH.textContent = real ? 'IN THE FIGHT' : 'PLANNED'; el.stH.classList.toggle('plan', !real);
    function stat(k, txt, diff, good) { var o = el.stat[k]; o.v.textContent = txt; o.v.className = 'ink2' + (k === 'reach' ? (txt.length > 9 ? ' sm' : ' sm2') : txt.length > 6 ? ' md' : ''); o.d.textContent = diff || ''; o.d.className = 'ink2 ' + (/^BASE/.test(diff || '') ? 'base' : good ? 'up' : 'dn'); }
    var same = eqd.id === s.id, dv = dmgN(s) - dmgN(eqd);
    stat('dmg', dmgOf(s), s.dmg && stars(s) > 0 ? 'BASE ' + fmt(s.dmg) : same || s.dmgTxt || eqd.dmgTxt ? '' : (dv > 0 ? '+' : '') + fmt(dv), dv >= 0 && !same);   /* BASE = the number in the clip; stars add 10% each */
    stat('hits', s.hits ? String(s.hits) : '-'); stat('sec', s.sec ? s.sec + 's' : '-', same || s.sec === eqd.sec ? '' : (s.sec > eqd.sec ? '+' : '') + (s.sec - eqd.sec) + 's', s.sec < eqd.sec); stat('reach', s.reach);
    var a = el.act; a.className = 'sk-pl sk-act sk-sh sk-btn ink2'; a.innerHTML = ''; el.fav.style.display = own ? '' : 'none';
    el.fav.innerHTML = ''; pix(HEART, P.skills.fav[s.id] ? HEARTP : HEART0P, 3, el.fav); el.fav.classList.toggle('on', !!P.skills.fav[s.id]);
    if (!own) { a.classList.add('lk'); lockCv(a, 3); var h = how(s); mk('div', '', a, G[h[0]] || h[0]); mk('div', '', a, h[1]).style.color = '#FFD0DC'; }
    else if (same) { a.classList.add('in'); a.textContent = 'IN USE'; }
    else if (GM && s.slot === 'CREW') { a.classList.add('go'); a.textContent = 'GO TO CREW'; }   /* 307-B: a crew move is picked by putting its mate IN FRONT */
    else { a.classList.add('eq', 'rdy'); a.textContent = s.slot === 'FRUIT' ? 'EAT IT' : 'EQUIP'; }
    el.awk.style.display = s.awake && !awake(s) ? '' : 'none';
  }

  /* ---------------------------------------------------------------- the screen */
  function still(s) {   /* a move with no clip yet: its picture, big, on the rarity's bands. 3 px per art px. */
    var c = el.still, x = c.getContext('2d'), i; x.imageSmoothingEnabled = false; x.clearRect(0, 0, 640, 360);
    for (i = 0; i < 6; i++) { x.fillStyle = mixc('#0A1226', RD[s.r], i / 5 * .8); x.fillRect(0, i * 60, 640, 60); }
    for (i = 0; i < 40; i++) { x.fillStyle = i % 4 ? 'rgba(255,255,255,.25)' : RC[s.r]; x.fillRect((i * 97 + 31) % 640 - (i * 97 + 31) % 3, (i * 53 + 7) % 330 - (i * 53 + 7) % 3, 3, 3); }
    if (s.k === 'bust') img('pics/bust-' + s.mate + '.png', function (im) { x.drawImage(im, 0, 0, 80, 84, 36, 54, 240, 252); });
    else if (s.id === 'nofruit') { var lk = x3(SHELL.test.icon('lock')); x.drawImage(lk, 120 - Math.round(lk.width * 3 / 6) * 3, 180 - Math.round(lk.height * 3 / 6) * 3, lk.width * 3, lk.height * 3); }
    else img(s.pic, function (im) { var c32 = cv(32, 32); c32.getContext('2d').drawImage(im, 0, 0, 32, 32, 0, 0, 32, 32); x.drawImage(x3(c32), 0, 0, 96, 96, 48, 36, 288, 288); });
    x.fillStyle = '#05070F'; x.fillRect(306, 96, 312, 3);
    var w = s.k === 'bust' && window.C276 ? C276.BY[s.mate] : null;
    txtc(x, s.name, 318, 84, 40, '#FFFFFF'); txtc(x, w ? '"' + w.shout + '"' : '', 318, 136, 26, RC[s.r]);
    wrapc(x, s.line, 318, w ? 180 : 140, 24, 300, '#E8EEFF');
    if (s.id !== 'nofruit') txtc(x, 'NO CLIP YET: THIS IS ITS PICTURE', 318, 336, 20, '#9FB0DA');
  }
  /* 316 (page gate, ART-DIRECTION R8): Scale3x. A small picture shown big gets 3x the art pixels (edges re-drawn from the neighbours, no new colours) and is then drawn
     at the page's 3 screen px per art px, instead of fat 9-px pixels beside the 3-px tiles. */
  var X3 = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function x3(src) { if (X3 && X3.has(src)) return X3.get(src); var w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h), a = new Uint32Array(d.data.buffer), o = cv(w * 3, h * 3), od = o.getContext('2d').createImageData(w * 3, h * 3), b = new Uint32Array(od.data.buffer), W3 = w * 3, X, Y;
    function P(xx, yy) { xx = xx < 0 ? 0 : xx >= w ? w - 1 : xx; yy = yy < 0 ? 0 : yy >= h ? h - 1 : yy; return a[yy * w + xx]; }
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { var A = P(X - 1, Y - 1), B = P(X, Y - 1), C = P(X + 1, Y - 1), D = P(X - 1, Y), E = P(X, Y), F = P(X + 1, Y), G = P(X - 1, Y + 1), H = P(X, Y + 1), I = P(X + 1, Y + 1), e = [E, E, E, E, E, E, E, E, E];
      if (B !== H && D !== F) { e[0] = D === B ? D : E; e[1] = (D === B && E !== C) || (B === F && E !== A) ? B : E; e[2] = B === F ? F : E; e[3] = (D === B && E !== G) || (D === H && E !== A) ? D : E;
        e[5] = (B === F && E !== I) || (H === F && E !== C) ? F : E; e[6] = D === H ? D : E; e[7] = (D === H && E !== I) || (H === F && E !== G) ? H : E; e[8] = H === F ? F : E; }
      for (var k = 0; k < 9; k++) b[(Y * 3 + ((k / 3) | 0)) * W3 + X * 3 + k % 3] = e[k]; }
    o.getContext('2d').putImageData(od, 0, 0); if (X3) X3.set(src, o); return o; }
  function txtc(x, t, X, Y, px, col) { x.font = px + 'px "Jersey 25", monospace'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.strokeStyle = '#05070F'; x.lineWidth = px >= 30 ? 6 : 4; x.strokeText(t, X, Y); x.fillStyle = col; x.fillText(t, X, Y); }
  function wrapc(x, t, X, Y, px, w, col) { x.font = px + 'px "Jersey 25", monospace'; var ws = t.split(' '), line = '', y = Y; ws.forEach(function (wd) { var n = line ? line + ' ' + wd : wd; if (x.measureText(n).width > w && line) { txtc(x, line, X, y, px, col); line = wd; y += px + 4; } else line = n; }); if (line) txtc(x, line, X, y, px, col); }
  /* THE SCREEN: the film is ART PIXELS x2 (films/px-*.webm, lossless); a window of 213 x 120 art px is drawn at exactly 3 screen px per art px.
     WIN[film] = [art width, art height, window x, window y] (9:16 films: the world, 180 wide, drawn 540 wide in the middle) */
  var WIN = { _: [256, 144, 10, 12], fleet: [320, 180, 40, 30], awake: [320, 180, 40, 30], door: [320, 180, 90, 24], anchor: [320, 180, 70, 36], moonfall: [320, 180, 70, 36], bottle: [320, 180, 90, 40], mega: [320, 180, 70, 30],
    guillotine: [256, 144, 21, 12], lightsout: [256, 144, 21, 12], sea: [180, 320, 0, 60], echoes: [180, 320, 0, 150], double: [180, 320, 0, 150] }, mode = null;
  function poster(s) {   /* while the film loads: the skill's icon at 9 on its bands (no black screen) */
    var x = el.still.getContext('2d'), i, ic = window.SKICON && SKICON.get(s.icon || s.id); x.imageSmoothingEnabled = false;
    for (i = 0; i < 6; i++) { x.fillStyle = mixc('#0A1226', RD[s.r], i / 5 * .8); x.fillRect(0, i * 60, 640, 60); }
    if (ic) ic.draw(x, 177, 72, 9); }
  function paintLoop() { (function f() { requestAnimationFrame(f); if (!mode || el.v.readyState < 2) return; var x = el.still.getContext('2d'), m = mode, ww = Math.min(213, m[0]), wh = 120, dx = Math.round((640 - ww * 3) / 6) * 3;
      x.imageSmoothingEnabled = false; if (dx > 0) { x.fillStyle = '#05070F'; x.fillRect(0, 0, 640, 360); } x.drawImage(el.v, m[2] * 2, m[3] * 2, ww * 2, wh * 2, dx, 0, ww * 3, wh * 3); })(); }
  function play(s, awk) {
    cancelAnimationFrame(raf); clearTimeout(teaseT); el.tease.classList.remove('on'); playing = s;
    again(el.wt, 'go'); again(el.wb, 'go');
    var own = owned(s), film = awk ? s.awake.film : (awake(s) && s.awake ? s.awake.film : s.film), cut = awk ? s.awake.cut : s.cut; mode = null;
    el.tag.className = 'sk-tag ' + (s.k === 'clip' ? 'real' : s.k === 'film' ? 'peek' : 'pic'); el.tag.textContent = s.k === 'clip' ? 'THE FIGHT CLIP' : s.k === 'film' ? 'SNEAK PEEK FILM' : s.mate ? 'CREW CARD' : 'DREADFRUIT';
    if (s.stand) { el.tag.textContent = 'CLIP: STAND-IN'; el.tag.className = 'sk-tag pic'; }
    if (!film) { mode = null; el.v.pause(); el.v.removeAttribute('src'); el.cap.style.display = 'none'; still(s); return; }
    el.cap.style.display = ''; mode = WIN[film] || WIN._; poster(s);
    var src = 'films/px-' + film + '.webm', v916 = false;
    el.v.src = src; el.v.loop = own && !awk; el.v.currentTime = 0; var p = el.v.play(); if (p && p.catch) p.catch(function () { });
    if (!own || awk) { var h = awk ? ['', 'TAKE GHOST FLEET TO 5 STARS'] : how(s); el.tB.textContent = awk ? h[1] : (G[h[0]] || h[0]) + ': ' + h[1]; el.tA.textContent = 'GET IT TO SEE THE END';
      (function watch() { if (playing !== s) return; var c = cut || (el.v.duration ? el.v.duration * .6 : 99); if (el.v.currentTime >= c) { el.v.pause(); el.vb.pause(); el.tease.classList.add('on'); snd('ring_lock', .3);
          teaseT = setTimeout(function () { if (playing !== s) return; el.tease.classList.remove('on'); again(el.wt, 'go'); again(el.wb, 'go'); el.v.currentTime = 0; el.v.play(); if (v916) { el.vb.currentTime = 0; el.vb.play(); } watch(); }, 2600); return; }
        raf = requestAnimationFrame(watch); })(); }
  }

  /* ---------------------------------------------------------------- actions */
  function tab(s, user) { if (busy) return; if (cur.slot !== s) { scrollRow = 0; el.find.classList.remove('on'); } cur.slot = s; if (user) snd('ui_tap', .3); renderCards(); select(P.skills.loadout[s], false); }
  function select(id, user) {
    var s = BY[id]; if (!s || busy) return; if (s.slot !== cur.slot) { cur.slot = s.slot; scrollRow = 0; renderCards(); }
    cur.sel = id; if (user) snd('ui_tap', .3); if (P.skills.isNew[id] && user) { delete P.skills.isNew[id]; if (P.changed) P.changed('skills'); }
    renderGrid(); if (user && el.tiles[id]) again(el.tiles[id], 'pop'); renderInfo(); play(s);
  }
  function rect(n) { var a = el.root.getBoundingClientRect(), r = n.getBoundingClientRect(), k = a.width / 1280 || 1; return { x: (r.left - a.left) / k, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k }; }
  function bits(cx, cy, r, n, spd) { var cols = [RC[r], RC[r], '#FFFFFF', r === 6 ? '#E8FFF9' : '#FFE27A'], L = [];
    for (var i = 0; i < n; i++) { var e = mk('div', 'sk-bit', el.root), sz = 3 * (1 + Math.floor(Math.random() * 3)); e.style.width = e.style.height = sz + 'px'; e.style.background = cols[i % 4]; e.style.boxShadow = '0 0 0 3px #05070F';
      var a = Math.random() * Math.PI * 2, v = spd * (0.5 + Math.random()); L.push({ e: e, x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * .5, t: 0, life: .45 + Math.random() * .4 }); }
    var last = performance.now(); (function step(now) { var dt = Math.min(.05, (now - last) / 1000); last = now; var alive = 0;
      L.forEach(function (b) { if (b.t > b.life) return; b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.e.style.transform = 'translate(' + Math.round(b.x / 3) * 3 + 'px,' + Math.round(b.y / 3) * 3 + 'px)'; if (b.t > b.life) b.e.remove(); else alive++; });
      if (alive) requestAnimationFrame(step); })(last); }
  function ring(cx, cy, r) { var e = mk('div', 'sk-ring', el.root), t0 = performance.now(); e.style.borderColor = RC[r];
    (function step(now) { var u = Math.min(1, (now - t0) / 380), s = Math.round((42 + u * 258) / 6) * 6; e.style.left = (cx - s / 2) + 'px'; e.style.top = (cy - s * .3) + 'px'; e.style.width = s + 'px'; e.style.height = Math.round(s * .6 / 3) * 3 + 'px'; e.style.opacity = u < .7 ? 1 : (1 - u) / .3; e.style.borderWidth = (u < .5 ? 6 : 3) + 'px'; if (u < 1) requestAnimationFrame(step); else e.remove(); })(t0); }
  /* EQUIP: the card leaves the screen, hangs over its slot, SLAMS in; the old card is knocked off. Bigger with rarity (EPIC rays, LEGENDARY a longer hang and the rarity stamp, MYTHICAL/CALAMITY a colour flash). */
  function equip() {
    var s = BY[cur.sel]; if (!s || !owned(s) || busy || P.skills.loadout[s.slot] === s.id) return;
    busy = true; snd('ui_tap', .35); el.act.classList.remove('rdy'); again(el.act, 'press');
    var slot = s.slot, o = el.cards[slot], to = rect(o.el), from = rect(el.scr), big = s.r >= 4;
    var fly = mk('div', 'sk-pl sk-card sk-fly', el.root); fly.style.borderImageSource = 'var(--sk-cast)';
    var fp = mk('div', 'pic', fly); fp.appendChild(picCv(s, 213, 72, true)); mk('div', 'slot', fly, slot); var fn = mk('div', 'nm ink2', fly, s.word); if (s.word.length > 9) fn.style.fontSize = '24px';
    var x0 = from.x + from.w / 2 - 115, y0 = from.y + from.h / 2 - 59, x1 = to.x, y1 = to.y, hang = big ? 160 : 60, T1 = 260, T2 = 150, t0 = performance.now(), trail = 0;
    (function step(now) { var t = now - t0, x, y, sc, rot;
      if (t < T1) { var u = t / T1, e = 1 - Math.pow(1 - u, 3); x = x0 + (x1 - x0) * e; y = y0 + (y1 - 70 - y0) * e - Math.sin(u * Math.PI) * 60; sc = 1.5 - .3 * e; rot = -8 + 4 * e; }
      else if (t < T1 + hang) { x = x1; y = y1 - 70 - Math.sin((t - T1) / hang * Math.PI) * 6; sc = 1.2; rot = -4 + 4 * ((t - T1) / hang); }
      else { var w = Math.min(1, (t - T1 - hang) / T2), e2 = w * w * w; x = x1; y = y1 - 70 + 70 * e2; sc = 1.2 - .2 * e2; rot = 0; }
      fly.style.transform = 'translate(' + Math.round(x / 3) * 3 + 'px,' + Math.round(y / 3) * 3 + 'px) rotate(' + Math.round(rot) + 'deg) scale(' + sc.toFixed(3) + ')';
      if (t < T1 && now - trail > 30) { trail = now; bits(x + 115, y + 59, s.r, 2, 60); }
      if (t < T1 + hang + T2) { requestAnimationFrame(step); return; }
      fly.remove(); slam(s, o, to); })(t0);
  }
  function slam(s, o, to) {
    var cx = to.x + to.w / 2, cy = to.y + to.h / 2, slot = s.slot, r = awake(s) && s.awake ? 6 : s.r;
    var old = o.el.cloneNode(true); old.className = 'sk-pl sk-old'; old.style.left = to.x + 'px'; old.style.zIndex = 0; el.root.insertBefore(old, el.row); setTimeout(function () { old.remove(); }, 600);
    P.skills.loadout[slot] = s.id; toContract(); if (P.changed) P.changed('skills');
    cardSet(o, s); again(o.el, 'land'); again(el.row, 'shk');
    snd('slam', r >= 4 ? .5 : .38); if (r >= 5) snd(r === 6 ? 'reveal_mythic' : 'reveal_legend', .25);
    bits(cx, to.y + 10, r, r >= 5 ? 40 : 22, r >= 5 ? 620 : 380); ring(cx, to.y + to.h - 10, r);
    if (r >= 3) { var rc = rays(r); rc.className = 'sk-rays'; rc.style.left = (cx - 150) + 'px'; rc.style.top = (cy - 150) + 'px'; rc.style.width = rc.style.height = '300px'; el.row.insertBefore(rc, o.el);
      var t0 = performance.now(); (function sp(now) { var u = (now - t0) / 900; rc.style.transform = 'rotate(' + (Math.floor(u * 8) * 7.5) + 'deg)'; rc.style.opacity = u < .6 ? 1 : Math.max(0, (1 - u) / .4); if (u < 1) requestAnimationFrame(sp); else rc.remove(); })(t0); }
    if (r >= 5) { el.flash.style.background = RC[r]; again(el.flash, 'go'); }
    var st = mk('div', 'sk-stamp ink', el.root, r >= 4 ? RN[r] + '!' : (slot === 'FRUIT' ? 'EATEN!' : 'EQUIPPED!')); st.style.color = r === 6 ? '#19D3C5' : r >= 4 ? RC[r] : '#FFFFFF'; st.style.left = (cx - 100) + 'px'; st.style.top = (to.y - 58) + 'px';
    setTimeout(function () { st.style.left = (cx - st.offsetWidth / 2) + 'px'; }, 0); setTimeout(function () { st.remove(); }, 1150);
    setTimeout(function () { busy = false; renderGrid(); renderInfo(); }, 380);
  }

  /* ---------------------------------------------------------------- ?many=1: 60 mock skills to show the shelf at 100+ */
  function many() { var A = ['IRON', 'SALT', 'STORM', 'BRINE', 'CORAL', 'GHOST', 'GOLD', 'TAR', 'KELP', 'BONE', 'REEF', 'MOON'], B = ['HOOK', 'VOLLEY', 'TIDE', 'LASH', 'KEG', 'GALE', 'FANG', 'DRUM', 'WAKE', 'SPIKE'];
    var pics = SK.filter(function (s) { return s.picK === 't'; }).map(function (s) { return s.id; }), slots = ['WEAPON', 'FRUIT', 'CREW', 'ULTIMATE'], gs = Object.keys(G).filter(function (g) { return g !== 'STARS'; });
    for (var i = 0; i < 60; i++) { var a = A[(i * 7) % A.length], b = B[(i * 3 + 1) % B.length], id = 'm' + i, src = BY[pics[i % pics.length]], r = [0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 6][(i * 5) % 11];
      SK.push({ id: id, name: a + ' ' + b, word: b, slot: slots[i % 4], r: r, k: src.k, film: src.film, v916: src.v916, cut: 1.2, dmg: 100 + r * 120, hits: 1 + i % 4, sec: 8 + r * 3, reach: 'MOCK', line: 'A mock skill: proves the shelf at 100+.', how: [gs[i % gs.length], 'MOCK SOURCE'], mockPic: src.id });
      if (i % 5) P.skills.own[id] = (i * 7) % 5; }
    prep(); SK.forEach(function (s) { if (s.mockPic) s.icon = s.mockPic; }); }

  /* ---------------------------------------------------------------- open */
  function open(stage, opt) {
    opt = opt || {}; P = window.PLAYER || {}; MUTE = !!opt.mute; ALT = !!opt.alt; COLS = ALT ? 8 : 4;
    GM = !!(P.crew && P.crew.owned); if (GM && SK.indexOf(NOFRUIT) < 0) SK.push(NOFRUIT);
    var bad = !P.skills || !P.skills.own || !P.skills.loadout || !BY_ok(P.skills.loadout), old = P.skills;
    if (bad || opt.fresh) P.skills = { loadout: JSON.parse(JSON.stringify(LO0)), own: JSON.parse(JSON.stringify(OWN0)), isNew: JSON.parse(JSON.stringify(NEW0)), fav: JSON.parse(JSON.stringify(FAV0)) };
    if ((bad || opt.fresh) && P.isNewGame) { P.skills.own = {}; SLOTS.forEach(function (sl) { P.skills.own[LO0[sl]] = 0; }); P.skills.isNew = {}; P.skills.fav = {}; }   /* 289: a NEW GAME (state.js) owns only the four starting cards, no mock shelf */
    prep(); fromContract(bad && !opt.fresh ? old : null, !opt.fresh); if (GM) { gameLoadout(); toContract(); if (P.changed) P.changed('skills'); } if (opt.many) many();
    build(stage);
    var s0 = opt.sel && BY[opt.sel] ? BY[opt.sel] : BY[P.skills.loadout[GM && P.fruit ? 'FRUIT' : 'WEAPON']] || BY[P.skills.loadout.WEAPON];   /* 316: no fruit = open on the WEAPON move (owned), not the padlock */   /* 310-C: in the game the WEAPON card is the armory's, so the page opens on FRUIT */ cur.slot = s0.slot; renderCards(); select(s0.id, false);
    API.ready = true;
  }
  function BY_ok(lo) { prep(); return SLOTS.every(function (s) { return BY[lo[s]] && BY[lo[s]].slot === s; }); }
  /* 289 DATA CONTRACT (fxkit/game/DATA-CONTRACT.md): the loadout is PLAYER.loadout = { weapon, fruit, crew, ultimate } (skill ids; the fight reads it); it is written on
     every equip and once on open. Skills granted by other pages before this page ever opened (the battle pass: LIGHTHOUSE, GHOST FLEET; the store: a shop fruit) sit in
     PLAYER.skills.own and are kept when the demo shelf is first made. A slot that another page set (the store's fruit) is taken if that skill is owned. */
  var CK = { WEAPON: 'weapon', FRUIT: 'fruit', CREW: 'crew', ULTIMATE: 'ultimate' };
  function toContract() { var L = P.skills.loadout, o = {}; SLOTS.forEach(function (s) { o[CK[s]] = L[s] === 'nofruit' ? null : L[s]; }); P.loadout = o; }
  function fromContract(old, useLo) { var S2 = P.skills;
    if (old && old.own) Object.keys(old.own).forEach(function (id) { if (BY[id] && old.own[id] !== undefined) { S2.own[id] = Math.max(S2.own[id] === undefined ? -1 : S2.own[id], old.own[id]); if (old.isNew && old.isNew[id]) S2.isNew[id] = 1; } });
    if (useLo && P.loadout) SLOTS.forEach(function (s) { var id = P.loadout[CK[s]]; if (id && BY[id] && BY[id].slot === s && S2.own[id] !== undefined) S2.loadout[s] = id; });
    toContract(); }
  var API = window.PAGE_SKILLS = { ready: false, open: open, SK: SK,
    test: { state: function () { var L = list(cur.slot); return { slot: cur.slot, sel: cur.sel, busy: busy, loadout: JSON.parse(JSON.stringify(P.skills.loadout)), order: L.own.map(function (s) { return s.id; }), locked: L.locked.length, rows: el.rows, scroll: scrollRow, filters: JSON.parse(JSON.stringify(F)), find: el.find.classList.contains('on'), src: el.v.currentSrc || '', t: el.v.currentTime, paused: el.v.paused, tease: el.tease.classList.contains('on'), total: SK.length, stars: stars(BY[cur.sel]) }; },
      select: function (id) { select(id, true); }, equip: equip, tab: function (s) { tab(s, true); }, scroll: scroll } };
})();
