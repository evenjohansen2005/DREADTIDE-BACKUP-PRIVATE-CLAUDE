/* STORE (pages/treasury; briefs 271 JOB A2, 280 JOB 1, docs/briefs/BUY-BUTTONS.md; product list from docs/atlas/STORE-CATALOGUE.md, 2026-12-17, Fable helper).
   Six tabs (catalogue section 5): FEATURED, GEMS, PASSES, FRUITS, BOOSTS, LOOKS. Every card: a WINDOW INTO THE GAME drawn with the game's own art
   (CHEST4 chests, the Tide Pass galleon, avatar-maker captains) at ONE pixel size (2 screen px per art px), ONE concrete line, ONE lime pill.
   Honest (catalogue section 0): no countdown pressure, no fake discounts; every PAID RANDOM item has a DETAILS button with percents that add to 100
   and is swapped for "NOT AVAILABLE IN YOUR REGION" for restricted players (?region=1). The fruit shop clock is the real clock.
   Buying is a DEMO toggle: nothing is bought. Prices and gem amounts are the catalogue's (ITEMS).
   window.PAGE_TREASURY = { open, ITEMS, ODDS, test: { state(), rects(), oddsSums(), fast } } */
(function () {
  'use strict';
  var W = 1280, H = 584, R = Math.round, INK = '#0A1226', CREAM = '#FFF4D0', WHITE = '#FFFFFF', GOLD = '#FFD23C', NAVY = '#141C3A', NAVY2 = '#1C2850', BRASS = '#E0A040', BRASS_D = '#8A5A1E', MUTE = '#9FB0D8', GREEN = '#5CE06A';
  var RC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'], RN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  var LIME = ['#7CEB3A', '#B4FF62', '#E8FFC0', '#3E9A1E'], HONEY = ['#FFC83A', '#FFE27A', '#FFF6C8', '#B87A10'], OWN = ['#2E8A5A', '#3EA870', '#8AE0B0', '#1A5A3A'];
  var CATS = [['featured', 'FEATURED'], ['gems', 'GEMS'], ['passes', 'PASSES'], ['fruits', 'FRUITS'], ['boosts', 'BOOSTS'], ['looks', 'LOOKS']];
  var FEAT = ['pass', 'f_lantern', 'hoard'], FEATC = ['starter', 'vip', 'ships'], PACKS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], SHOP = ['f_gulls', 'f_salt', 'f_undertow', 'f_lantern'];
  var CHIPS = [['reroll', 'GRADE REROLL', '50'], ['lock', 'LOCK CHARM', '40'], ['roll', 'FRUIT ROLL', '75'], ['k_ruby', 'KEYS', 'FROM 150'], ['potion', 'LUCK POTIONS', 'FROM 30'], ['storage', 'FRUIT STORAGE', 'FROM 250']];
  var MYFRUIT = 'GULLS', MYFRUIT_ID = 'gulls';   /* 289: the name of PLAYER.loadout.fruit (set in open(); FRUIT_NAMES below), GULLS = the skills page's default fruit */
  var FRUIT_NAMES = { gulls: 'GULLS', salt: 'SALT STATUES', undertow: 'UNDERTOW', lantern: 'LANTERN', moonfall: 'MOONFALL', moon: 'MOONWELL', wire: 'LIVE WIRE', beacon: 'LIGHTHOUSE', anchor: 'ANCHOR RAIN', bottle: 'STORM IN A BOTTLE', slap: 'TIDE SLAP', lightsout: 'LIGHTS OUT', door: 'THE SEVENTH DOOR', narwhal: 'NARWHAL LANCE', ransom: "KING'S RANSOM" };
  /* kind: pass (owned once) | once (one per account) | product (bought again and again) | shelf (three looks, each its own price) | fruit | gems (a pack) | sub.
     cur: 'R' Robux (default) or 'G' gems; an array gives one per option. random: the ODDS table behind DETAILS. hide: not on a grid (opened from a chip). try: TRY IT in the training room. */
  var ITEMS = [
    { id: 'pass', cat: 'featured', name: 'BATTLE PASS PREMIUM', line: 'A SEASON OF REROLLS, LUCK, LOOKS AND THE GHOST FLEET', st: 'SEASON 1', kind: 'once', price: [449], try: 1, gift: 1, lines: ['THE PREMIUM TRACK: REROLLS, LUCK POTIONS, GEMS AND LOOKS', 'THE GHOST FLEET SKILL AT TIER 30', 'EVERY TIER YOU ALREADY REACHED PAYS OUT AT ONCE', 'NO WEAPONS AND NOTHING RANDOM: EVERY PRIZE IS FIXED'] },
    { id: 'starter', cat: 'featured', name: 'STARTER PACK', line: '300 GEMS + SAILS + A RARE FRUIT + A LOCK CHARM', st: 'ONE PER CAPTAIN', kind: 'once', price: [99], lines: ['300 GEMS', 'CORAL SAILS FOR YOUR SHIP', 'THE RARE FRUIT GULLS', '1 LOCK CHARM. NO TIMER: THE PACK WAITS FOR YOU'] },
    { id: 'hoard', cat: 'featured', name: "ADMIRAL'S HOARD", line: "3,000 GEMS + A KRAKEN'S KEY + THE SEASON SHIP", st: 'SEASON 1', kind: 'once', price: [1999], random: 'kraken', lines: ['3,000 GEMS', "1 KRAKEN'S KEY: ITS ODDS ARE UNDER DETAILS", 'THE ROYAL TIDE SHIP SKIN', 'IN THE STORE UNTIL SEASON 1 ENDS ON 31 JANUARY'] },
    { id: 'vip', cat: 'passes', name: 'VIP', line: 'GOLD TAG + 16 H AFK + 25 GEMS A DAY', st: 'FOREVER', kind: 'pass', price: [349], gift: 1, lines: ['A GOLD VIP TAG IN CHAT, ON THE BOARDS AND ON YOUR CAPTAIN CARD', 'AFK KEEPS SAILING FOR 16 HOURS, NOT 8', 'A DAILY GIFT: 25 GEMS + DOUBLOONS', '+10% DOUBLOONS FROM ALL PLAY'] },
    { id: 'crew4', cat: 'passes', name: '4TH CREW SLOT', line: 'A FOURTH MATE FIGHTS ON YOUR DECK', kind: 'pass', price: [399], try: 1, gift: 1, lines: ['A FOURTH CREW MATE ON DECK FROM NOW ON', 'ALSO EARNED FREE AT SEA 40', 'TRY IT IN THE TRAINING ROOM FIRST'] },
    { id: 'flag', cat: 'passes', name: 'LUCKY FLAG', line: 'LUCK x1.2 ON EVERY CHEST AND FRUIT ROLL', kind: 'pass', price: [449], random: 'flag', try: 1, gift: 1, lines: ['LUCK x1.2 ON EVERY CHEST CLIMB AND FRUIT ROLL, FOREVER', 'YOUR LUCK METER SHOWS "FLAG x1.2"', 'THE "1 IN N" ON A TROPHY STAYS THE TRUE RARITY'] },
    { id: 'quick', cat: 'passes', name: 'QUICK OPEN', line: 'SKIPS THE CHEST CLIMB UP TO EPIC', kind: 'pass', price: [99], gift: 1, lines: ['SKIPS THE CHEST CLIMB UP TO EPIC', 'LEGENDARY AND ABOVE ALWAYS PLAY IN FULL', 'THE RESULT CARD STILL SHOWS ITS "1 IN N"', 'THE ODDS NEVER CHANGE'] },
    { id: 'speed', cat: 'passes', name: 'x3 FIGHT SPEED', line: 'THE FIGHT RUNS AT x3 (x2 STAYS FREE)', kind: 'pass', price: [149], try: 1, gift: 1, lines: ['A x3 SWITCH ON THE FIGHT PAGE', 'SAME DAMAGE, SAME DROPS, LESS WAITING', 'x2 STAYS FREE FOR EVERYONE'] },
    { id: 'beli', cat: 'passes', name: 'DOUBLE DOUBLOONS', line: 'x2 DOUBLOONS FROM ALL PLAY', kind: 'pass', price: [299], gift: 1, lines: ['x2 DOUBLOONS FROM EVERY FIGHT AND EVERY FISH', 'DOUBLOONS BUY UPGRADES', 'DOUBLOONS NEVER BUY CHESTS, KEYS OR ROLLS'] },
    { id: 'hold', cat: 'passes', name: 'BIGGER HOLD', line: '+50 WEAPON SLOTS IN YOUR HOLD', kind: 'pass', price: [149], gift: 1, lines: ['YOUR HOLD KEEPS 50 MORE WEAPONS', 'A FULL HOLD NEVER THROWS A DROP AWAY: IT WAITS'] },
    { id: 'auto', cat: 'passes', name: 'AUTO-CLAIM', line: 'YOUR REWARDS CLAIM THEMSELVES', kind: 'pass', price: [99], gift: 1, lines: ['DAILY, TIDE PASS AND GUILD REWARDS ARE CLAIMED THE MOMENT YOU REACH THEM', 'GOOD FOR LONG AFK NIGHTS'] },
    { id: 'g1', cat: 'gems', name: 'HANDFUL', kind: 'gems', gems: 80, bonus: 0, price: [79] }, { id: 'g2', cat: 'gems', name: 'POUCH', kind: 'gems', gems: 220, bonus: 10, price: [199] },
    { id: 'g3', cat: 'gems', name: 'SACK', kind: 'gems', gems: 470, bonus: 18, price: [399] }, { id: 'g4', cat: 'gems', name: 'CHEST', kind: 'gems', gems: 1000, bonus: 25, price: [799] },
    { id: 'g5', cat: 'gems', name: 'HOARD', kind: 'gems', gems: 2300, bonus: 35, price: [1699] }, { id: 'g6', cat: 'gems', name: "KRAKEN'S HOARD", kind: 'gems', gems: 5800, bonus: 45, price: [3999] },
    { id: 'club', cat: 'gems', name: "CAPTAIN'S CLUB", line: '40 GEMS A DAY + A CLUB SAIL EVERY MONTH', kind: 'sub', price: [0], label: '$4.99', per: 'A MONTH', hide: 1, lines: ['40 GEMS EVERY DAY: 1,200 A MONTH', 'A CLUB-ONLY SAIL EVERY MONTH, YOURS TO KEEP', 'A CLUB TAG ON YOUR CAPTAIN CARD', 'ROBLOX SHOWS THE PRICE IN YOUR OWN MONEY. STOP ANY TIME'] },
    { id: 'reroll', cat: 'gems', name: 'GRADE REROLL', line: "ROLL ONE WEAPON'S GRADE AGAIN", kind: 'product', cur: 'G', price: [50, 450], opt: ['1 REROLL', '10 REROLLS'], qty: [1, 10], random: 'grade', hide: 1, lines: ['USED AT THE WHETSTONE IN THE ARMORY', 'THE NEW GRADE REPLACES THE OLD ONE: IT CAN GO WORSE', 'EVERY REROLL ALSO GIVES 1 TIDE SHARD. 10 SHARDS = A LOCK CHARM'] },
    { id: 'lock', cat: 'gems', name: 'LOCK CHARM', line: 'KEEPS YOUR GRADE IF THE REROLL IS WORSE', kind: 'product', cur: 'G', price: [40], hide: 1, lines: ['KEEPS YOUR GRADE IF THE NEXT REROLL IS WORSE', 'WHILE A LOCK IS ON, THE REROLL TABLE SHOWS "KEEP CURRENT"', 'USED UP BY ONE REROLL'] },
    { id: 'roll', cat: 'gems', name: 'FRUIT ROLL', line: 'ONE ROLL FOR A RANDOM FRUIT', kind: 'product', cur: 'G', price: [75, 675], opt: ['1 ROLL', '10 ROLLS'], qty: [1, 10], random: 'fruit', hide: 1, lines: ['ONE ROLL ON THE ROLLS PAGE', 'THE 10TH ROLL OF A x10 IS RARE OR BETTER', 'WANT ONE EXACT FRUIT? THE FRUIT SHOP SELLS IT WITH NO LUCK'] },
{ id: 'f_gulls', cat: 'fruits', name: 'GULLS', kind: 'fruit', fruit: 'gulls', rar: 2, shape: 0, cur: ['R', 'G'], price: [199, 220], opt: ['WITH ROBUX', 'WITH GEMS'], try: 1, say: 'TEN THOUSAND GULLS CARRY ONE ENEMY OFF' },
    { id: 'f_salt', cat: 'fruits', name: 'SALT STATUES', kind: 'fruit', fruit: 'salt', rar: 3, shape: 1, cur: ['R', 'G'], price: [449, 500], opt: ['WITH ROBUX', 'WITH GEMS'], try: 1, say: 'ONE HIT TURNS THE FRONT ROW TO SALT' },
    { id: 'f_undertow', cat: 'fruits', name: 'UNDERTOW', kind: 'fruit', fruit: 'undertow', rar: 4, shape: 2, cur: ['R', 'G'], price: [999, 1100], opt: ['WITH ROBUX', 'WITH GEMS'], try: 1, say: 'THE SEA DRAINS, THEN HITS BACK AS A FIST' },
    { id: 'f_lantern', cat: 'fruits', name: 'LANTERN', kind: 'fruit', fruit: 'lantern', rar: 5, shape: 3, cur: ['R', 'G'], price: [1999, 2200], opt: ['WITH ROBUX', 'WITH GEMS'], try: 1, say: 'ONE LIGHT. THEY ALL WALK INTO THE JAWS' },
    { id: 'storage', cat: 'fruits', name: 'FRUIT STORAGE', line: 'KEEP YOUR OLD FRUIT IN SLOT 2', kind: 'product', cur: 'G', price: [250], hide: 1, lines: ['SLOT 1 IS FREE. THIS IS SLOT 2', 'A STORED FRUIT IS KEPT WHEN A NEW ONE REPLACES IT', 'SLOT 3 COSTS 500 GEMS, SLOT 4 1,000, THEN 1,500 EACH'] },
    { id: 'sluck', cat: 'boosts', name: 'SERVER LUCK', line: 'LUCK FOR EVERY CAPTAIN HERE, 15 MIN', st: 'FOR THE SERVER', kind: 'product', price: [49, 99, 199, 399], opt: ['LUCK x2', 'LUCK x4', 'LUCK x8', 'LUCK x16'], random: 'luck', lines: ['EVERY CAPTAIN IN THIS SERVER GETS THIS LUCK ON CHEST CLIMBS FOR 15 MIN', 'YOUR NAME GOES UP ON THE SERVER BANNER', 'THE TIMER SHOWS THE REAL TIME LEFT'] },
    { id: 'round', cat: 'boosts', name: 'BUY A ROUND', line: 'x2 DOUBLOONS FOR EVERYONE IN THE SERVER', st: 'FOR THE SERVER', kind: 'product', price: [149, 299], opt: ['15 MIN', '30 MIN'], lines: ['EVERYONE IN THE SERVER EARNS x2 DOUBLOONS', 'THE SERVER SEES: "K0RSAIR BOUGHT A ROUND!"', 'DOUBLOONS BUY NOTHING RANDOM'] },
    { id: 'bell', cat: 'boosts', name: 'SUMMON BELL', line: 'CALLS THE SERVER BOSS HERE, NOW', st: 'FOR THE SERVER', kind: 'product', price: [249], random: 'chest', lines: ['THE SERVER BOSS COMES TO THIS SERVER NOW', 'EVERYONE CAN FIGHT IT. YOUR NAME IS ON THE CALL', "THE BOSS PAYS A CHEST: ITS ODDS ARE UNDER DETAILS"] },
    { id: 'potion', cat: 'boosts', name: 'LUCK POTION', line: 'LUCK x2 OR x3 FOR YOUR OWN FIGHTS', kind: 'product', cur: 'G', price: [30, 100, 120], opt: ['x2 15 MIN', 'x2 60 MIN', 'x3 30 MIN'], random: 'luck', lines: ['LUCK FOR YOUR OWN CHEST CLIMBS', 'START IT WHEN YOU WANT', 'THE LUCK METER SHOWS IT WHILE IT RUNS'] },
    { id: 'wind', cat: 'boosts', name: 'SECOND WIND x3', line: 'YOUR CAPTAIN GETS UP ONCE IN A FIGHT', kind: 'product', cur: ['G', 'R'], price: [60, 59], opt: ['WITH GEMS', 'WITH ROBUX'], qty: [3, 3], lines: ['3 CHARGES. ONE IS USED BY ITSELF WHEN YOUR CAPTAIN FALLS', 'THE CHARGE COUNT SHOWS ON THE FIGHT PAGE', 'ALSO COMES FROM DAILY AND PASS REWARDS'] },
    { id: 'k_ruby', cat: 'boosts', name: 'RUBY KEY', line: 'OPENS ONE RUBY CHEST', kind: 'product', cur: 'G', price: [150], random: 'ruby', chest: 'ruby', lines: ['OPENS ONE RUBY CHEST', 'RARE OR BETTER, EVERY TIME', 'THE FULL TABLE IS UNDER DETAILS'] },
    { id: 'k_deep', cat: 'boosts', name: 'DEEP-SEA KEY', line: 'OPENS ONE DEEP-SEA CHEST', kind: 'product', cur: 'G', price: [450], random: 'deep', chest: 'deepsea', lines: ['OPENS ONE DEEP-SEA CHEST', 'EPIC OR BETTER, EVERY TIME', 'THE FULL TABLE IS UNDER DETAILS'] },
    { id: 'k_kraken', cat: 'boosts', name: "KRAKEN'S KEY", line: "OPENS ONE KRAKEN'S CHEST", kind: 'product', cur: 'G', price: [1500], random: 'kraken', chest: 'kraken', lines: ["OPENS ONE KRAKEN'S CHEST", 'LEGENDARY OR BETTER, EVERY TIME', 'THE SAME CHEST DROPS FREE FROM PLAY, RARELY'] },
    { id: 'ships', cat: 'looks', name: 'SHIP SKINS', line: 'A NEW HULL AND SAILS FOR YOUR SHIP', kind: 'shelf', price: [299, 499, 799], opt: ['NIGHT RAIDER', 'EMBER WIND', 'ROYAL TIDE'], gift: 1, lines: ['YOUR SHIP ON THE DECK, THE SAIL AND THE PODIUM', 'OTHER CAPTAINS SEE IT ON YOUR CARD', 'A LOOK ONLY: NO STATS'] },
    { id: 'finish', cat: 'looks', name: 'WEAPON FINISHERS', line: 'A TRAIL, AN IMPACT AND A FINISHING FLASH', kind: 'shelf', price: [249, 499, 699], opt: ['FROST', 'BLOOD MOON', 'STARFALL'], try: 1, gift: 1, lines: ['A NEW TRAIL, IMPACT AND FINISHING FLASH FOR ONE WEAPON FAMILY', 'SEEN IN EVERY FIGHT', 'SAME DAMAGE'] },
    { id: 'outfits', cat: 'looks', name: 'OUTFITS', line: 'COATS AND HATS FOR YOU AND YOUR MATES', kind: 'shelf', price: [149, 299, 499], opt: ['PRIVATEER', 'CORAL DIVER', 'FURNACE'], gift: 1, lines: ['SEEN ON THE PODIUM, YOUR CAPTAIN CARD AND THE DECK', 'CREW MATE OUTFITS COST 199 EACH', 'A LOOK ONLY: NO STATS'] },
    { id: 'chests', cat: 'looks', name: 'CHEST SKINS', line: 'HOW YOUR CHEST LOOKS WHEN IT SLAMS DOWN', kind: 'shelf', price: [249, 349, 499], opt: ['BRASS', 'FROST', 'EMBER'], gift: 1, lines: ['YOUR CHESTS WEAR THIS SKIN IN EVERY REVEAL', 'THE ODDS NEVER CHANGE: A SKIN IS ONLY A LOOK'] },
    { id: 'pets', cat: 'looks', name: 'DECK PETS', line: 'A CRAB OR A PARROT THAT WALKS YOUR DECK', kind: 'shelf', price: [299, 399, 499], opt: ['DECK CRAB', 'PARROT', 'GHOST CRAB'], gift: 1, lines: ['IT WALKS YOUR DECK AND STANDS ON YOUR PODIUM', 'IT CHEERS WHEN YOU WIN. NO STATS'] },
    { id: 'emotes', cat: 'looks', name: 'EMOTES + TITLES', line: 'FACES TO SEND, NAMES TO WEAR', kind: 'shelf', price: [49, 99, 149], opt: ['GRIN', 'TEARS', 'TIDECALLER'], gift: 1, lines: ['EMOTES POP OVER YOUR CAPTAIN FOR THE SERVER TO SEE', 'A TITLE SHOWS UNDER YOUR NAME ON THE LEADERBOARDS'] }
  ];
  function fruitLines() { ITEMS.forEach(function (it) { if (it.kind === 'fruit') { var mine = it.fruit === MYFRUIT_ID;
      if (!MYFRUIT_ID) { it.line = 'YOUR FIRST FRUIT: IT GOES IN YOUR SLOT'; it.lines = [it.say, 'YOU GET THIS EXACT FRUIT: NOTHING IS RANDOM', 'YOU HAVE NO FRUIT YET: IT IS YOURS AT ONCE']; return; }   /* 310-C: a new game holds no fruit */ it.line = mine ? 'YOU HOLD IT: ONE MORE = +1 STAR' : 'REPLACES: ' + MYFRUIT; it.lines = [it.say, 'YOU GET THIS EXACT FRUIT: NOTHING IS RANDOM', mine ? 'YOU HOLD ' + MYFRUIT + ': A SECOND ONE ADDS A STAR' : 'IT REPLACES ' + MYFRUIT + '. STORE ' + MYFRUIT + ' FIRST TO KEEP IT']; } }); }
  fruitLines();
  ITEMS.forEach(function (it) {
    if (it.kind === 'gems') { it.line = fmt(it.gems) + ' GEMS'; it.lines = [fmt(it.gems) + ' GEMS' + (it.bonus ? ': ' + it.bonus + '% MORE PER ROBUX THAN THE HANDFUL' : ''), 'THE FIRST TIME YOU BUY THIS PACK IT IS DOUBLED: ' + fmt(it.gems * 2) + ' GEMS', 'GEMS BUY REROLLS, ROLLS, KEYS, POTIONS, LOCK CHARMS AND STORAGE']; } });
  function fmt(n) { return ('' + n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* ODDS (percent; every column adds to 100). ruby, deep and kraken are the catalogue's (section 2b). The rest are MOCK until the game's tables are wired. */
  var ODDS = { ruby: { head: ['A RUBY CHEST GIVES', 'CHANCE'], rows: [['RARE', 25], ['EPIC', 45], ['LEGENDARY', 24], ['MYTHICAL', 5.946], ['CALAMITY', 0.054]] },
    deep: { head: ['A DEEP-SEA CHEST GIVES', 'CHANCE'], rows: [['EPIC', 40], ['LEGENDARY', 45.6], ['MYTHICAL', 13.9104], ['CALAMITY', 0.4896]] },
    kraken: { head: ["A KRAKEN'S CHEST GIVES", 'CHANCE'], rows: [['LEGENDARY', 50], ['MYTHICAL', 45], ['CALAMITY', 5]] },
    grade: { head: ['GRADE', 'CHANCE'], mock: 1, rows: [['F', 20], ['E', 20], ['D', 20], ['C', 17], ['B', 13], ['A', 8], ['S', 2]] },
    fruit: { head: ['A FRUIT ROLL GIVES', 'CHANCE'], mock: 1, rows: [['UNCOMMON', 55], ['RARE', 30], ['EPIC', 11], ['LEGENDARY', 3.5], ['MYTHICAL', 0.5]] },
    chest: { head: ['THE CHEST GIVES', 'CHANCE'], mock: 1, rows: [['RARE', 40], ['EPIC', 40], ['LEGENDARY', 17], ['MYTHICAL', 3]] },
    luck: { head: ['A CHEST GIVES', 'NORMAL', 'LUCK x2'], mock: 1, note: 'x3 AND UP ARE LISTED THE SAME WAY.', rows: [['COMMON', 60, 49.4], ['UNCOMMON', 25, 20.6], ['RARE', 10, 20], ['EPIC', 4, 8], ['LEGENDARY', 0.9, 1.8], ['MYTHICAL', 0.1, 0.2]] },
    flag: { head: ['A CHEST GIVES', 'NORMAL', 'FLAG x1.2'], mock: 1, rows: [['COMMON', 60, 57.9], ['UNCOMMON', 25, 24.1], ['RARE', 10, 12], ['EPIC', 4, 4.8], ['LEGENDARY', 0.9, 1.08], ['MYTHICAL', 0.1, 0.12]] } };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function back(u) { u = clamp(u, 0, 1); var s = 1.70158; u -= 1; return u * u * ((s + 1) * u + s) + 1; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(a, b, u) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = function (s) { return R(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * u); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }
  function hash(a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function r(q, x, y, w, h, c) { if (c) q.fillStyle = c; q.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(q, x, y, rad, c) { if (c) q.fillStyle = c; var ri = Math.ceil(rad); for (var dy = -ri; dy <= ri; dy++) { var s = rad * rad - dy * dy; if (s < 0) continue; var w = Math.floor(Math.sqrt(s) + 0.3); q.fillRect(R(x) - w, R(y) + dy, w * 2 + 1, 1); } }
  function poly(q, pts, c) { if (c) q.fillStyle = c; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, s) { return p - s; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) q.fillRect(xa, y, xb - xa, 1); } } }
  function outline(c, ink) { var w = c.width, h = c.height, o = mk(w + 2, h + 2), og = o.getContext('2d'), src = c.getContext('2d').getImageData(0, 0, w, h).data, x, y; og.fillStyle = ink || INK;
    function a(xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3] > 100; }
    for (y = -1; y <= h; y++) for (x = -1; x <= w; x++) { if (a(x, y)) continue; if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) og.fillRect(x + 1, y + 1, 1, 1); } og.drawImage(c, 1, 1); return o; }
  function art(w, h, fn) { var c = mk(w, h); fn(c.getContext('2d')); return outline(c); }

  var cv, g, host, shellOn = false, fast = false, ERR = [];
  var S = { cat: 'featured', owned: {}, count: {} }, V = { t: 0, last: 0, hits: [], hover: null, panel: null, toast: null, catT: 0, feat: 0, featT: 0 };
  function font(px) { return px + 'px "Jersey 25", monospace'; }
  function tw(s, px) { g.font = font(px); return g.measureText(s).width; }
  function txt(s, x, y, px, col, al, o) { o = o || {}; g.font = font(px); g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; x = R(x); y = R(y);
    var ow = o.ow === undefined ? (px >= 28 ? 6 : 4) : o.ow; if (o.sh) { g.strokeStyle = 'rgba(10,18,38,0.5)'; g.lineWidth = ow; g.strokeText(s, x, y + o.sh); } if (ow) { g.strokeStyle = o.oc || INK; g.lineWidth = ow; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
  function fit(s, x, y, px, maxW, col, al, o) { var p = px; while (p > 16 && tw(s, p) > maxW) p -= 2; txt(s, x, y, p, col, al, o); return p; }
  function plate(x, y, w, h, fill, edge, o) { o = o || {}; x = R(x / 2) * 2; y = R(y / 2) * 2; w = R(w / 2) * 2; h = R(h / 2) * 2; g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
    g.fillStyle = edge; g.fillRect(x + 4, y + 2, w - 8, h - 4); g.fillRect(x + 2, y + 4, w - 4, h - 8); g.fillStyle = fill; g.fillRect(x + 6, y + 4, w - 12, h - 8); g.fillRect(x + 4, y + 6, w - 8, h - 12);
    if (o.hi) { g.fillStyle = o.hi; g.fillRect(x + 6, y + 4, w - 12, 2); } }
  function hit(id, x, y, w, h, fn) { V.hits.push({ id: id, x: x, y: y, w: w, h: h, fn: fn }); }
  /* THE BUY PILL (BUY-BUTTONS 7): dark outline, a gloss band on the top half, a 1-art-px highlight row, a dark lip. P = [body, gloss, highlight, lip]. */
  function pill(x, y, w, h, P, hv) { x = R(x / 2) * 2; y = R(y / 2) * 2 - (hv ? 2 : 0); w = R(w / 2) * 2; h = R(h / 2) * 2; g.fillStyle = INK; g.fillRect(x + 6, y, w - 12, h + 2); g.fillRect(x + 2, y + 2, w - 4, h - 2); g.fillRect(x, y + 6, w, h - 10);
    g.fillStyle = P[3]; g.fillRect(x + 6, y + 2, w - 12, h - 2); g.fillRect(x + 2, y + 6, w - 4, h - 10); g.fillStyle = P[0]; g.fillRect(x + 6, y + 2, w - 12, h - 8); g.fillRect(x + 2, y + 6, w - 4, h - 14);
    g.fillStyle = hv ? P[2] : P[1]; g.fillRect(x + 6, y + 4, w - 12, R(h * 0.36 / 2) * 2); g.fillStyle = P[2]; g.fillRect(x + 8, y + 4, w - 16, 2); return y; }
  /* ---------------- art ---------------- */
  var A = {}, figC = {}, wpnC = {};
  function bake() {
    A.robux = art(12, 12, function (q) { poly(q, [[3, 0], [9, 0], [12, 6], [9, 12], [3, 12], [0, 6]], '#FFFFFF'); poly(q, [[4, 2], [8, 2], [10, 6], [8, 10], [4, 10], [2, 6]], '#141C3A'); r(q, 5, 5, 2, 2, '#FFFFFF'); });
    A.coin = art(8, 8, function (q) { disc(q, 4, 4, 3.6, '#E0A040'); disc(q, 4, 3.6, 2.6, '#FFD23C'); r(q, 3, 2, 1, 3, '#FFF2A0'); });
    A.gem = art(10, 9, function (q) { poly(q, [[2, 0], [8, 0], [10, 3], [5, 9], [0, 3]], '#C2246A'); poly(q, [[2, 0], [8, 0], [9, 3], [1, 3]], '#FF5A9A'); r(q, 3, 1, 2, 1, '#FFFFFF'); });
    A.tick = art(12, 10, function (q) { poly(q, [[0, 5], [2, 3], [5, 6], [10, 0], [12, 2], [5, 10]], '#B4FF62'); });
    A.gift = art(12, 12, function (q) { r(q, 1, 4, 10, 8, '#FF5A6A'); r(q, 0, 3, 12, 3, '#FF8A9A'); r(q, 5, 3, 2, 9, '#FFFFFF'); r(q, 3, 0, 2, 3, '#FFFFFF'); r(q, 7, 0, 2, 3, '#FFFFFF'); });
    A.bottle = art(22, 34, function (q) { r(q, 7, 0, 8, 6, '#A0662E'); r(q, 7, 0, 8, 2, '#D29A5A'); r(q, 8, 6, 6, 5, '#BFE8F0'); r(q, 6, 9, 10, 2, '#8AC8D8'); disc(q, 11, 22, 10.4, '#BFE8F0'); disc(q, 11, 23, 8.4, '#2E9A4A'); disc(q, 11, 24, 7.4, GREEN); r(q, 5, 17, 12, 2, '#B4FF9A'); r(q, 5, 16, 2, 6, '#FFFFFF'); r(q, 7, 14, 3, 2, '#FFFFFF'); [[9, 22], [13, 22], [9, 26], [13, 26]].forEach(function (p) { r(q, p[0] - 1, p[1] - 1, 3, 3, '#E8FFC0'); }); r(q, 10, 23, 3, 3, '#2E9A4A'); });
    A.dice = art(12, 12, function (q) { r(q, 0, 0, 12, 12, '#FFF4D0'); r(q, 0, 10, 12, 2, '#C8B890'); [[2, 2], [8, 2], [5, 5], [2, 8], [8, 8]].forEach(function (p) { r(q, p[0], p[1], 2, 2, '#C8323C'); }); });
    A.parrot = art(18, 24, function (q) { var B = '#2A8AE0', G2 = '#2EAA5A', Y = '#FFD23C'; disc(q, 8, 6, 5.4, '#E8483A'); r(q, 4, 8, 9, 10, '#E8483A'); r(q, 3, 10, 5, 9, B); r(q, 4, 12, 3, 5, '#6AB8FF'); r(q, 9, 12, 4, 6, G2); r(q, 12, 5, 4, 3, Y); r(q, 13, 8, 2, 2, '#C89A1E'); r(q, 8, 4, 3, 3, '#FFFFFF'); r(q, 9, 5, 1, 1, INK); r(q, 5, 1, 4, 2, '#FF8A7A'); r(q, 3, 18, 3, 6, B); r(q, 6, 18, 2, 5, '#E8483A'); r(q, 8, 18, 2, 2, Y); r(q, 11, 18, 2, 2, Y); });
    A.vip = art(30, 14, function (q) { r(q, 0, 0, 30, 14, '#A86A10'); r(q, 1, 1, 28, 12, '#FFD23C'); r(q, 1, 1, 28, 2, '#FFF2A0'); r(q, 1, 11, 28, 2, '#E0A040'); var I = '#5A3A0A'; r(q, 5, 4, 2, 4, I); r(q, 9, 4, 2, 4, I); r(q, 6, 8, 2, 2, I); r(q, 8, 8, 2, 2, I); r(q, 7, 9, 2, 2, I); r(q, 14, 4, 2, 7, I); r(q, 19, 4, 2, 7, I); r(q, 21, 4, 4, 2, I); r(q, 21, 7, 4, 2, I); r(q, 24, 5, 2, 3, I); });
    /* the window every preview looks through: dusk sky, sea, a strip of deck (art px, shown 2x or 3x) */
    var b = mk(162, 74), q = b.getContext('2d'), sky = ['#3A2468', '#552C78', '#7A3A80', '#A84A7A', '#D8686A', '#F08A5A', '#FFB05A'], i; for (i = 0; i < sky.length; i++) r(q, 0, i * 6, 162, 7, sky[i]);
    disc(q, 122, 34, 14, '#FFE9A0'); r(q, 0, 42, 162, 8, '#C8707A'); r(q, 0, 48, 162, 8, '#6A4A8A'); r(q, 0, 54, 162, 10, '#3A2E78'); for (i = 0; i < 26; i++) r(q, hash(i, 1) * 162, 43 + hash(i, 2) * 18, 3 + hash(i, 3) * 6, 1, '#FFD27A');
    r(q, 0, 62, 162, 12, '#6A4226'); r(q, 0, 62, 162, 1, '#B07A3A'); for (i = 0; i < 162; i += 23) r(q, i + 5, 64, 1, 10, '#4A2C16'); A.win = b;
    var s = mk(162, 74), sq = s.getContext('2d'); sq.drawImage(b, 0, 0); r(sq, 0, 56, 162, 18, '#2A2466'); for (i = 0; i < 20; i++) r(sq, hash(i, 7) * 162, 58 + hash(i, 8) * 14, 4 + hash(i, 9) * 6, 1, '#5A4A9A'); A.sea = s;
    var wd = mk(628, 128), wq = wd.getContext('2d'), sk2 = ['#2A1E5A', '#3A2468', '#552C78', '#7A3A80', '#A84A7A', '#D8686A', '#F08A5A', '#FFB05A']; for (i = 0; i < sk2.length; i++) r(wq, 0, i * 10, 628, 11, sk2[i]);
    disc(wq, 470, 70, 30, '#FFE9A0'); disc(wq, 470, 70, 25, '#FFF6D0'); [[330, 18, 70], [540, 30, 60], [400, 46, 44]].forEach(function (cl) { r(wq, cl[0], cl[1], cl[2], 4, '#6A3A86'); r(wq, cl[0] + 8, cl[1] - 3, cl[2] - 22, 3, '#6A3A86'); });
    var se2 = ['#F0A060', '#C8707A', '#8A4A8A', '#5A3A88', '#3A2E78', '#2A2466']; for (i = 0; i < se2.length; i++) r(wq, 0, 80 + i * 8, 628, 9, se2[i]); for (i = 0; i < 70; i++) r(wq, hash(i, 15) * 628, 82 + hash(i, 16) * 40, 4 + hash(i, 17) * 10, 1, hash(i, 16) < 0.4 ? '#FFD27A' : '#8A6AB0'); A.wide = wd;
    var hd = mk(162, 74), hq = hd.getContext('2d'); r(hq, 0, 0, 162, 74, '#3A2416'); for (i = 0; i < 74; i += 12) r(hq, 0, i, 162, 1, '#24140A'); r(hq, 0, 62, 162, 12, '#5A3620'); r(hq, 0, 62, 162, 1, '#8A5A2E'); A.hold = hd; }
  function fig(key, look, gear) { if (figC[key]) return figC[key]; var h; try { h = PEOPLE.avatar(look || null, gear || null); } catch (e) { ERR.push('fig ' + e.message); h = PEOPLE.random(3); } return (figC[key] = h); }
  function me(gear) { var gg = {}, src = (window.PLAYER && PLAYER.gear) || {}, k; for (k in src) gg[k] = src[k]; for (k in (gear || {})) gg[k] = gear[k]; return fig('me' + JSON.stringify(gear || 0), null, gg); }
  function crowd(i) { return fig('c' + i, window.RIG.randomLook(40 + i * 13), {}); }
  function weapon(id) { if (wpnC[id]) return wpnC[id]; var a = mk(112, 92), b = mk(112, 92), h = PEOPLE.avatar({ hair: 'crop', skin: 'skin2' }, { weapon: id }), D, B, p, x0 = 999, y0 = 999, x1 = 0, y1 = 0;
    PEOPLE.draw(a.getContext('2d'), h, 40, 88, { anim: 'idle', tick: 0, noAura: true }); PEOPLE.draw(b.getContext('2d'), h, 40, 88, { anim: 'idle', tick: 0, noWeapon: true, noAura: true });
    D = a.getContext('2d').getImageData(0, 0, 112, 92); B = b.getContext('2d').getImageData(0, 0, 112, 92);
    for (p = 0; p < D.data.length; p += 4) { if (D.data[p] === B.data[p] && D.data[p + 1] === B.data[p + 1] && D.data[p + 2] === B.data[p + 2] && D.data[p + 3] === B.data[p + 3]) D.data[p + 3] = 0; else if (D.data[p + 3] > 100) { var x = (p / 4) % 112, y = Math.floor(p / 4 / 112); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } else D.data[p + 3] = 0; }
    a.getContext('2d').putImageData(D, 0, 0); if (x1 < x0) { x0 = y0 = 0; x1 = y1 = 4; } var c = mk(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').drawImage(a, -x0, -y0); return (wpnC[id] = outline(c)); }
  /* THE GAME'S SHIP: the galleon drawn for the Tide Pass page (pass/pass.js galleon()), copied here with four hull palettes. s = size; it is rasterised at that size, never scaled. */
  var SHIP = { oak: { hull: '#6A4226', hullD: '#4A2C16', rim: '#D8A860', sail: '#E8DCC0', sailL: '#FFF4D0', yard: '#3A2212', port: '#FFE070', mast: '#2A1A0E' },
    night: { hull: '#141828', hullD: '#0A0E1A', rim: '#4AA0FF', sail: '#2A3050', sailL: '#3E4A78', yard: '#0A0E1A', port: '#8CC2F8', mast: '#0A0E1A' },
    coral: { hull: '#9A3A2A', hullD: '#6A2218', rim: '#FFC83A', sail: '#FF8A7A', sailL: '#FFC0B0', yard: '#5A1E14', port: '#FFE070', mast: '#3A140C' },
    ember: { hull: '#3A1A14', hullD: '#200C0A', rim: '#FF8A2A', sail: '#C8402A', sailL: '#FF7A4A', yard: '#200C0A', port: '#FFD27A', mast: '#200C0A' },
    royal: { hull: '#2A2A6A', hullD: '#18184A', rim: '#FFD23C', sail: '#F0E8FF', sailL: '#FFFFFF', yard: '#18184A', port: '#FFE070', mast: '#18184A' },
    ghost: { hull: '#0E2A26', hullD: '#081A18', rim: '#7CFFB2', sail: '#2E8A62', sailL: '#4AAA80', yard: '#123A33', port: '#C8FFE0', mast: '#0E1812', torn: 1 } }, GAL = {};
  function line(q, x0, y0, x1, y1, w, c) { if (c) q.fillStyle = c; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor(w / 2); for (var i = 0; i <= n; i++) q.fillRect(R(x0 + (x1 - x0) * i / n) - o, R(y0 + (y1 - y0) * i / n) - o, w, w); }
  function gal(pal, s) { var key = pal + s; if (GAL[key]) return GAL[key]; var P = SHIP[pal], c = mk(R(104 * s) + 4, R(94 * s) + 4), q = c.getContext('2d');
    function U(v) { return R(v * s) + 2; } function Ln(v) { return Math.max(1, R(v * s)); } function rect(x, y, w, h, col) { r(q, U(x), U(y), Ln(w), Ln(h), col); } function pl(pts, col) { poly(q, pts.map(function (p) { return [p[0] * s + 2, p[1] * s + 2]; }), col); }
    var masts = [[28, 12], [52, 2], [76, 14]]; masts.forEach(function (m) { rect(m[0] - 1, m[1], 3, 62 - m[1], P.mast); });
    masts.forEach(function (m, i) { var mx = m[0], ty = m[1], rows = [[26, 13, ty + 6], [30, 15, ty + 22], [24, 11, ty + 40]]; rows.forEach(function (w0, j) { var w = w0[0] - (i === 1 ? 0 : 2), h = w0[1], y = w0[2]; if (y + h > 60) h = 60 - y; if (h < 4) return;
        pl([[mx - w / 2, y], [mx + w / 2, y], [mx + w / 2 + 2, y + h], [mx - w / 2 - 2, y + h]], P.sail); pl([[mx - w / 2 + 2, y + 2], [mx - 1, y + 2], [mx - 2, y + h - 2], [mx - w / 2, y + h - 2]], P.sailL); rect(mx - w / 2 - 1, y - 1, w + 2, 2, P.yard);
        if (P.torn) { q.save(); q.globalCompositeOperation = 'destination-out'; pl([[mx - w / 4 - 2, y + h + 1], [mx - w / 4 + 2, y + h + 1], [mx - w / 4, y + h - 4]], '#000'); q.restore(); } rect(mx - w / 2 - 2, y + h - 1, w + 4, 1, P.rim); }); });
    masts.forEach(function (m) { pl([[m[0] + 1, m[1]], [m[0] + 11, m[1] + 2], [m[0] + 1, m[1] + 5]], P.rim); }); line(q, U(86), U(58), U(100), U(44), Ln(2), P.mast);
    pl([[2, 50], [26, 50], [26, 62], [92, 58], [100, 52], [93, 80], [18, 86], [4, 76]], P.hull); pl([[10, 76], [93, 72], [93, 80], [18, 86], [6, 78]], P.hullD); rect(2, 50, 24, 2, P.rim); rect(26, 60, 66, 2, P.rim); pl([[92, 58], [100, 52], [100, 54], [93, 60]], P.rim);
    for (var i2 = 0; i2 < 6; i2++) rect(30 + i2 * 10.5, 66, 5, 4, P.port); rect(6, 54, 4, 3, P.port); rect(14, 54, 4, 3, P.port); return (GAL[key] = outline(c, '#04080A')); }
  /* THE GAME'S CHESTS: fight/lab/reveal4v2/chest.js (CHEST4), drawn once at art size and cropped. A plain box stands in if that file is missing. */
  var CHS = {};
  function chestSpr(type, open, rar) { var key = type + open + rar; if (CHS[key]) return CHS[key]; var c = mk(160, 150), q = c.getContext('2d'), x0 = 999, y0 = 999, x1 = 0, y1 = 0, p;
    try { window.CHEST4.draw(q, type, 80, 140, { open: open, rar: rar, heap: open ? 1 : -1 }); } catch (e) { if (ERR.length < 5) ERR.push('chest ' + e.message); r(q, 40, 90, 80, 50, '#8A5A2E'); }
    var d = q.getImageData(0, 0, 160, 150).data; for (p = 0; p < d.length; p += 4) if (d[p + 3] > 0) { var xx = (p / 4) % 160, yy = Math.floor(p / 4 / 160); x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); }
    var o = mk(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return (CHS[key] = o); }
  function img(c, x, y, k) { g.drawImage(c, R(x / 2) * 2, R(y / 2) * 2, c.width * k, c.height * k); }
  function man(h, x, y, o) { PEOPLE.draw(g, h, R(x / 2) * 2, R(y / 2) * 2, o); }
  /* more art, all at art px (shown 2x). The gem is the top strip's own gem icon. */
  function bake2() {
    try { if (window.SHELL && SHELL.test && SHELL.test.icon) { var gi = SHELL.test.icon('gem'); if (gi && gi.width) A.gem = gi; } } catch (e) { }
    try { A.lock = SHELL.test.icon('lock'); } catch (e) { } if (!A.lock) A.lock = art(10, 10, function (q) { r(q, 2, 0, 6, 5, '#C8D0DC'); r(q, 4, 2, 2, 3, NAVY); r(q, 0, 4, 10, 6, GOLD); });
    A.pouch = art(24, 24, function (q) { r(q, 9, 0, 6, 4, '#C8A070'); r(q, 7, 1, 2, 2, '#C8A070'); r(q, 15, 1, 2, 2, '#C8A070'); disc(q, 12, 14, 9.6, '#8A6238'); disc(q, 11, 13, 8.4, '#B48A52'); r(q, 6, 9, 3, 2, '#D8B078'); r(q, 5, 11, 2, 3, '#D8B078'); r(q, 8, 4, 8, 2, '#8A2A2A'); r(q, 15, 5, 2, 4, '#8A2A2A'); });
    A.sack = art(38, 38, function (q) { r(q, 14, 0, 10, 6, '#C8A070'); r(q, 11, 1, 3, 3, '#C8A070'); r(q, 24, 1, 3, 3, '#C8A070'); disc(q, 19, 22, 15.6, '#8A6238'); r(q, 6, 26, 26, 12, '#8A6238'); disc(q, 18, 21, 14, '#B48A52'); r(q, 6, 26, 24, 10, '#B48A52'); r(q, 8, 13, 5, 2, '#D8B078'); r(q, 6, 15, 3, 6, '#D8B078'); r(q, 12, 6, 14, 3, '#8A2A2A'); r(q, 24, 8, 3, 6, '#8A2A2A'); poly(q, [[15, 18], [23, 18], [26, 22], [19, 30], [12, 22]], '#C2246A'); poly(q, [[15, 18], [23, 18], [25, 22], [13, 22]], '#FF5A9A'); r(q, 6, 36, 26, 2, '#6A4A26'); });
    A.bell = art(20, 23, function (q) { r(q, 8, 0, 4, 3, '#8A5A1E'); disc(q, 10, 10, 7.6, '#E0A040'); r(q, 3, 10, 14, 8, '#E0A040'); r(q, 0, 17, 20, 3, '#FFD23C'); r(q, 0, 19, 20, 1, '#A86A10'); r(q, 8, 20, 4, 3, '#8A5A1E'); r(q, 5, 6, 2, 9, '#FFF2A0'); r(q, 14, 8, 2, 9, '#A86A10'); });
    A.lflag = art(42, 30, function (q) { poly(q, [[0, 0], [42, 2], [32, 13], [42, 24], [0, 28]], '#1E8A4A'); poly(q, [[0, 0], [42, 2], [36, 8], [0, 8]], '#3EC86A'); r(q, 0, 26, 30, 2, '#14603A'); poly(q, [[14, 6], [17, 12], [23, 12], [18, 16], [20, 22], [14, 18], [8, 22], [10, 16], [5, 12], [11, 12]], GOLD); r(q, 13, 11, 2, 2, '#FFF2A0'); });
    A.fruitS = art(14, 16, function (q) { disc(q, 7, 10, 5.6, '#7A3AC0'); disc(q, 6, 9, 4.6, '#B060FF'); r(q, 3, 7, 2, 2, '#E0C0FF'); r(q, 6, 2, 2, 3, '#6A4226'); r(q, 8, 1, 4, 2, '#3EC86A'); r(q, 6, 11, 3, 1, '#7A3AC0'); });
    A.potS = art(12, 18, function (q) { r(q, 4, 0, 4, 3, '#A0662E'); r(q, 4, 3, 4, 3, '#BFE8F0'); disc(q, 6, 11, 5.6, '#BFE8F0'); disc(q, 6, 12, 4.4, GREEN); r(q, 3, 8, 2, 3, '#FFFFFF'); });
    A.slot = art(12, 12, function (q) { r(q, 0, 0, 12, 12, '#4A5A9A'); r(q, 1, 1, 10, 10, NAVY2); r(q, 5, 3, 2, 6, GOLD); r(q, 3, 5, 6, 2, GOLD); });
    A.gcrab = crabArt('#4AE0B0', '#1E8A6A', '#B0FFE0'); A.crab = crabArt('#E8483A', '#B02A22', '#FF8A7A'); }
  function crabArt(C, D, Lc) { return art(26, 17, function (q) { disc(q, 13, 10, 6.4, C); r(q, 6, 10, 15, 4, C); r(q, 7, 13, 13, 2, D); r(q, 9, 5, 8, 2, Lc); r(q, 9, 2, 2, 5, C); r(q, 15, 2, 2, 5, C); r(q, 8, 0, 4, 3, '#FFFFFF'); r(q, 14, 0, 4, 3, '#FFFFFF'); r(q, 10, 1, 1, 1, INK); r(q, 16, 1, 1, 1, INK);
    r(q, 0, 2, 6, 5, C); r(q, 2, 4, 2, 2, INK); r(q, 0, 2, 6, 1, Lc); r(q, 20, 2, 6, 5, C); r(q, 22, 4, 2, 2, INK); r(q, 20, 2, 6, 1, Lc); r(q, 3, 7, 2, 4, D); r(q, 21, 7, 2, 4, D); [[4, 14], [7, 15], [17, 15], [20, 14]].forEach(function (p) { r(q, p[0], p[1], 2, 2, D); }); r(q, 11, 11, 4, 1, D); }); }
  var KEYC = { ruby: ['#FF2E63', '#FF8AA8', '#A01A3E'], deepsea: ['#19D3C5', '#9AFFF0', '#0E7A78'], kraken: ['#B060FF', '#DAB0FF', '#5A2AA0'] }, KEYS = {};
  function keySpr(type) { if (KEYS[type]) return KEYS[type]; var C = KEYC[type] || KEYC.ruby; return (KEYS[type] = art(28, 12, function (q) { disc(q, 6, 6, 5.6, GOLD); disc(q, 6, 6, 3.4, C[0]); r(q, 5, 4, 2, 2, C[1]); r(q, 11, 5, 16, 3, GOLD); r(q, 11, 5, 16, 1, '#FFF2A0'); r(q, 20, 8, 2, 4, GOLD); r(q, 24, 8, 3, 3, GOLD); r(q, 11, 7, 16, 1, '#A86A10'); })); }
  /* a fruit: STAND-IN art (the game has no fruit pictures yet). shape 0-3, rarity colour, s = size (rasterised at that size, never scaled). */
  var FRU = {};
  /* 289: THE SHOP'S FRUITS ARE THE ROLLS PAGE'S FRUITS. The drawing code below is COPIED from pages/rolls/rolls.js (bakeFruits, and the FRUITS tab picture),
     read-only source, on the same rasteriser (pages/crew/art/pix.js, loaded by index.html). Each fruit is 32 x 32 art px, drawn at 2 or 4 or 6 screen px (the 2-px grid). */
  var RFRUIT = null, FRUIT = {};
  function bakeFruits() { var X = window.PIX, L = function () { return X.L(32, 32); };
    /* GULLS: a round sea-blue fruit with a gull's face and two white wings */
    var a = L(); a.poly([[9, 17], [1, 8], [5, 8], [7, 11], [9, 10], [12, 14]], '#F4F8FF'); a.poly([[23, 17], [31, 8], [27, 8], [25, 11], [23, 10], [20, 14]], '#F4F8FF');
    a.atop(function () { a.poly([[1, 8], [5, 8], [4, 11]], '#9AA8C4'); a.poly([[31, 8], [27, 8], [28, 11]], '#9AA8C4'); a.rect(6, 12, 3, 1, '#C4D0E4'); a.rect(23, 12, 3, 1, '#C4D0E4'); });
    var b = L(); b.ell(16, 19, 9.5, 9.5, '#4AA0FF'); b.atop(function () { b.ell(19, 23, 9, 8, '#2A6ACC'); b.ell(15, 18, 8.5, 8, '#4AA0FF'); b.rect(10, 13, 4, 2, '#BFE0FF'); b.rect(9, 15, 2, 2, '#BFE0FF'); b.ell(16, 24, 5, 3, '#EAF4FF');
      b.rect(11, 18, 3, 3, INK); b.rect(18, 18, 3, 3, INK); b.px(11, 18, '#FFFFFF'); b.px(18, 18, '#FFFFFF'); b.poly([[14, 21], [18, 21], [16, 25]], '#FFB02A'); b.rect(15, 21, 2, 1, '#FFE08A'); });
    var c = L(); c.rect(15, 6, 2, 4, '#6A4A2A'); c.poly([[17, 7], [22, 4], [23, 7], [19, 9]], '#5CE06A'); c.atop(function () { c.rect(19, 7, 3, 1, '#2A9A44'); });
    FRUIT.gulls = fin([a, c, b]);
    /* SALT STATUES: a carved violet stone head crusted with white salt cubes */
    b = L(); b.poly([[9, 11], [23, 11], [27, 17], [24, 29], [8, 29], [5, 17]], '#B060FF'); b.atop(function () { b.poly([[18, 11], [23, 11], [27, 17], [24, 29], [19, 29], [21, 18]], '#7A3ACC'); b.poly([[9, 11], [13, 11], [9, 18], [5, 17]], '#E4C8FF');
      b.rect(10, 18, 4, 2, '#3A1A70'); b.rect(18, 18, 4, 2, '#3A1A70'); b.rect(15, 17, 2, 6, '#D8B0FF'); b.rect(14, 22, 4, 1, '#5A2A9E'); b.rect(12, 25, 8, 1, '#3A1A70'); b.rect(13, 26, 6, 1, '#5A2A9E'); });
    c = L(); c.rect(10, 5, 7, 7, '#FFFFFF'); c.rect(17, 7, 6, 5, '#FFFFFF'); c.rect(6, 9, 4, 4, '#FFFFFF'); c.rect(23, 20, 4, 4, '#FFFFFF'); c.rect(4, 23, 4, 4, '#FFFFFF');
    c.atop(function () { c.rect(15, 5, 2, 7, '#B8C4E0'); c.rect(21, 7, 2, 5, '#B8C4E0'); c.rect(9, 9, 1, 4, '#B8C4E0'); c.rect(10, 11, 7, 1, '#B8C4E0'); c.rect(26, 20, 1, 4, '#B8C4E0'); c.rect(7, 23, 1, 4, '#B8C4E0'); });
    FRUIT.salt = fin([b, c]);
    /* UNDERTOW: a gold fruit with a whirlpool pulling into a dark hole */
    b = L(); b.ell(16, 18, 11, 11, '#FFD23C'); b.atop(function () { b.ell(19, 21, 10, 10, '#C8901E'); b.ell(15, 17, 10, 10, '#FFD23C'); b.ring(16, 18, 8.5, 8.5, 2, '#A8741A'); b.rect(14, 8, 8, 4, '#FFD23C'); b.ring(16, 18, 5, 5, 1.6, '#A8741A'); b.rect(9, 19, 5, 4, '#FFD23C');
      b.ell(16, 18, 3, 3, '#0B1026'); b.px(15, 17, '#19D3C5').px(16, 17, '#19D3C5'); b.rect(8, 11, 4, 2, '#FFF6C8'); b.rect(7, 13, 2, 3, '#FFF6C8'); b.px(22, 10, '#FFFFFF').px(25, 16, '#FFFFFF').px(11, 26, '#FFFFFF'); });
    c = L(); c.rect(15, 4, 2, 4, '#6A4A2A'); c.poly([[16, 5], [9, 2], [7, 5], [12, 7]], '#4AA0FF'); c.atop(function () { c.rect(9, 4, 4, 1, '#BFE0FF'); });
    FRUIT.undertow = fin([c, b]);
    /* LANTERN: a red paper-lantern fruit on a hooked lure stem, lit from inside */
    b = L(); b.poly([[16, 7], [24, 11], [27, 19], [22, 28], [10, 28], [5, 19], [8, 11]], '#FF2E63'); b.atop(function () { b.poly([[21, 9], [24, 11], [27, 19], [22, 28], [19, 28], [23, 19]], '#B8163F'); b.ell(15, 18, 6, 8, '#FFD23C'); b.ell(15, 18, 4, 6, '#FFF6C8'); b.ell(15, 18, 2, 3, '#FFFFFF');
      b.rect(10, 10, 1, 18, '#8A1038'); b.rect(15, 8, 1, 20, '#8A1038'); b.rect(20, 10, 1, 18, '#8A1038'); b.rect(6, 18, 20, 1, '#8A1038'); b.rect(8, 12, 2, 3, '#FFC0D0'); });
    c = L(); c.rect(12, 5, 8, 3, '#8A1038'); c.rect(14, 28, 4, 2, '#8A1038'); c.rect(15, 30, 2, 2, '#FFD23C'); c.curve([16, 5], [17, 0], [24, 2], '#6A4A2A', 2); c.rect(24, 2, 2, 3, '#6A4A2A'); c.atop(function () { c.rect(12, 5, 8, 1, '#FF7A9A'); });
    FRUIT.lantern = fin([b, c]);
    /* MOONFALL: a dark moon with a bright foam crescent, falling (three teal streaks) */
    a = L(); a.line(22, 9, 29, 2, '#19D3C5', 2); a.line(26, 13, 31, 8, '#19D3C5', 2); a.line(17, 6, 22, 1, '#19D3C5', 2); a.px(30, 2, '#E8FFF9').px(23, 1, '#E8FFF9');
    b = L(); b.ell(15, 18, 11, 11, '#16306A'); b.atop(function () { b.ell(18, 15, 9, 9, '#0B1026'); b.ell(21, 12, 3, 3, '#16306A'); });
    c = L(); c.ell(15, 18, 11, 11, '#E8FFF9'); for (var i = 0; i < c.d.length; i++) { var x = i % 32, y = (i / 32) | 0, dx = (x + 0.5 - 19.5) / 9.5, dy = (y + 0.5 - 15) / 9.5; if (dx * dx + dy * dy <= 1) c.d[i] = 0; }
    c.atop(function () { c.rect(4, 16, 2, 6, '#19D3C5'); c.rect(6, 22, 2, 4, '#19D3C5'); c.rect(8, 26, 4, 2, '#19D3C5'); c.rect(12, 28, 5, 1, '#19D3C5'); c.px(7, 14, '#8AF0E4').px(9, 23, '#8AF0E4'); });
    var o = X.L(32, 32); a.outline(INK); a.onto(o); b.onto(o); c.onto(o); o.outline(INK); FRUIT.moonfall = o;
    function fin(list) { var o2 = X.L(32, 32); list.forEach(function (l) { l.onto(o2); }); o2.outline(INK); return o2; } }
  function rollsFruits() { if (RFRUIT) return RFRUIT; if (!window.PIX) return null; try { bakeFruits(); var X = window.PIX, l = X.L(13, 13); l.ell(6.5, 8, 5, 4.6, '#B060FF'); l.atop(function () { l.ell(8, 9.5, 4, 3.4, '#7A3ACC'); l.rect(3, 5, 2, 2, '#E4C8FF'); }); l.rect(6, 1, 1, 3, '#6A4A2A'); l.rect(7, 1, 3, 2, '#5CE06A'); l.outline(INK);
      RFRUIT = { tab: l.canvas() }; for (var k in FRUIT) RFRUIT[k] = FRUIT[k].canvas(); } catch (e) { ERR.push('fruits ' + e.message); RFRUIT = null; } return RFRUIT; }
  function fruitArt(id) { var F = rollsFruits(); return (F && F[id]) || null; }
  /* a rolls fruit, centred on cx, its top at y, m screen px per art px; false when the art is missing (then the caller draws its stand-in) */
  /* 316-P2: THE LANTERN RE-BAKED at 96 x 96 art px for the FEATURED banner, drawn at 2 screen px like the captain beside it (it was the 32-px fruit blown up to 6-px pixels = a mixel).
     Same design as the rolls page's fruit (red faceted paper lantern, gold light inside, dark ribs, lure stem, tassel), with the detail the bigger size allows. */
  var BIGF = {};
  function bigLantern() { if (BIGF.lantern !== undefined) return BIGF.lantern; BIGF.lantern = null; if (!window.PIX) return null;
    try { var X = window.PIX, b = X.L(96, 96), c = X.L(96, 96), o = X.L(96, 96);
      /* stem and lure hook (behind) */
      c.curve([48, 16], [50, 1], [71, 5], '#6A4A2A', 4); c.rect(70, 4, 5, 10, '#6A4A2A'); c.rect(67, 12, 8, 3, '#6A4A2A'); c.atop(function () { c.curve([47, 15], [49, 2], [70, 5], '#9A7046', 1); c.rect(71, 5, 1, 7, '#9A7046'); });
      /* the faceted body: light, mid, shadow */
      b.poly([[48, 20], [73, 32], [82, 57], [67, 85], [29, 85], [14, 57], [23, 32]], '#FF2E63');
      b.atop(function () { b.poly([[60, 25], [73, 32], [82, 57], [67, 85], [56, 85], [68, 57]], '#D81E4E'); b.poly([[66, 28], [73, 32], [82, 57], [67, 85], [61, 85], [73, 57]], '#B8163F');
        b.poly([[23, 32], [33, 27], [22, 57], [31, 85], [29, 85], [14, 57]], '#FF5A85');
        /* the light inside, cut to flat rings */
        b.ell(46, 56, 23, 28, '#FF7A3A'); b.ell(46, 56, 19, 24, '#FFB02A'); b.ell(46, 56, 15, 19, '#FFD23C'); b.ell(46, 56, 10, 14, '#FFF6C8'); b.ell(46, 55, 5, 8, '#FFFFFF');
        /* ribs over the light (2 art px), the paper seams */
        b.curve([32, 29], [20, 57], [32, 85], '#8A1038', 2); b.curve([62, 27], [74, 57], [62, 85], '#8A1038', 2); b.rect(46, 22, 2, 63, '#8A1038');
        b.curve([16, 57], [48, 62], [80, 57], '#8A1038', 2); b.curve([22, 40], [48, 44], [76, 40], '#8A1038', 1); b.curve([22, 73], [48, 77], [74, 73], '#8A1038', 1);
        /* glints on the paper */ b.rect(25, 36, 4, 8, '#FFC0D0'); b.rect(26, 37, 2, 3, '#FFFFFF'); b.rect(21, 52, 2, 5, '#FFC0D0'); b.rect(39, 47, 3, 4, '#FFFFFF'); });
      /* caps and tassel */
      c.rect(34, 15, 28, 8, '#8A1038'); c.rect(36, 13, 24, 2, '#8A1038'); c.rect(34, 15, 28, 2, '#FF7A9A'); c.rect(34, 21, 28, 2, '#5A0A24'); c.rect(38, 17, 2, 3, '#FFD23C'); c.rect(56, 17, 2, 3, '#FFD23C');
      c.rect(40, 84, 16, 6, '#8A1038'); c.rect(40, 84, 16, 2, '#FF7A9A'); c.rect(44, 90, 8, 3, '#B8901E'); c.rect(45, 93, 6, 2, '#FFD23C'); c.rect(46, 90, 2, 5, '#FFF6C8');
      c.onto(o); b.onto(o); /* the caps again, over the body edge */ var cap = X.L(96, 96); cap.rect(34, 15, 28, 8, '#8A1038'); cap.rect(36, 13, 24, 2, '#8A1038'); cap.rect(34, 15, 28, 2, '#FF7A9A'); cap.rect(34, 21, 28, 2, '#5A0A24'); cap.rect(38, 17, 2, 3, '#FFD23C'); cap.rect(56, 17, 2, 3, '#FFD23C');
      cap.rect(40, 84, 16, 6, '#8A1038'); cap.rect(40, 84, 16, 2, '#FF7A9A'); cap.onto(o); o.outline(INK); BIGF.lantern = o.canvas(); } catch (e) { ERR.push('lantern ' + e.message); }
    return BIGF.lantern; }
  function fruitAt(id, cx, y, m) { if (id === 'lantern' && m === 6) { var bl = bigLantern(); if (bl) { g.drawImage(bl, R((cx - bl.width) / 2) * 2, R(y / 2) * 2, bl.width * 2, bl.height * 2); return true; } }
    var f = fruitArt(id); if (!f) return false; g.drawImage(f, R((cx - f.width * m / 2) / 2) * 2, R(y / 2) * 2, f.width * m, f.height * m); return true; }
  function fruitSpr(shape, rar, s) { var key = shape + '.' + rar + '.' + s; if (FRU[key]) return FRU[key]; var col = RC[rar], dk = mix(col, '#101020', 0.45), lt = mix(col, '#FFFFFF', 0.55), cx = 13 * s, cy = 18 * s, top;
    function body(q, ox, oy, c, sh) { q.fillStyle = c; var d = sh ? s : 0; if (shape === 0) disc(q, cx + ox, cy + oy, 10 * s - d); else if (shape === 1) { disc(q, cx + ox, cy + 2 * s + oy, 9 * s - d); disc(q, cx + ox, cy - 5 * s + oy, 6 * s - d); } else if (shape === 2) { disc(q, cx - 4 * s + ox, cy + oy, 7.6 * s - d); disc(q, cx + 4 * s + ox, cy + oy, 7.6 * s - d); } else { disc(q, cx + ox, cy + 3 * s + oy, 8.4 * s - d); r(q, cx - 4 * s + ox + d, cy - 8 * s + oy + d, 8 * s - 2 * d, 10 * s); } }
    top = cy - [10, 11, 7.6, 8][shape] * s;
    return (FRU[key] = art(26 * s, 30 * s, function (q) { body(q, 0, 0, dk, 0); body(q, -s * 0.6, -s * 0.6, col, 1); r(q, cx - 6 * s, cy - 3 * s, 2 * s, 3 * s, lt); r(q, cx - 5 * s, cy - 5 * s, 3 * s, 2 * s, lt);
      [[-2, 1], [3, -2], [1, 5], [-5, 4], [5, 3]].forEach(function (p, i) { if (shape === 3 && p[1] < 0) return; r(q, cx + p[0] * s, cy + p[1] * s, 3 * s, s, dk); r(q, cx + (p[0] + (i % 2 ? 2 : 0)) * s, cy + (p[1] + 1) * s, s, s, dk); });
      r(q, cx - s, top - 3 * s, 2 * s, 4 * s, '#6A4226'); poly(q, [[cx + s, top - 2 * s], [cx + 6 * s, top - 4 * s], [cx + 7 * s, top - s], [cx + 3 * s, top]], '#3EC86A'); })); }
  /* a heap of gems: n gems in a mound */
  var PILE = {};
  function pile(n) { if (PILE[n]) return PILE[n]; var b = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2), gw = A.gem.width, gh = A.gem.height, w = b * 9 + gw, h = b * 6 + gh, c = mk(w, h), q = c.getContext('2d'), skip = b * (b + 1) / 2 - n, j, i;
    for (j = 0; j < b; j++) for (i = 0; i <= j; i++) { if (skip > 0) { skip--; continue; } q.drawImage(A.gem, R((w - (j + 1) * 9 - gw + 9) / 2 + i * 9 + (hash(i, j + n) * 3 - 1)), R(j * 6 + hash(j, i + 7) * 2)); } return (PILE[n] = c); }
  /* a gem pack's picture: the heap grows, then a pouch, a sack and the game's own chests */
  var PACKA = {};
  function packArt(i) { if (PACKA[i]) return PACKA[i]; var back = [null, A.pouch, A.sack, chestSpr('gold', 0, 3), chestSpr('ruby', 0, 4), chestSpr('kraken', 0, 5)][i], n = [6, 6, 10, 6, 10, 15][i], p = pile(n), c, q;
    if (!back) return (PACKA[i] = p); if (i < 3) { c = mk(back.width + p.width - 8, Math.max(back.height, p.height)); q = c.getContext('2d'); q.drawImage(back, 0, c.height - back.height); q.drawImage(p, back.width - 8, c.height - p.height); return (PACKA[i] = c); }
    c = mk(back.width, back.height + 4); q = c.getContext('2d'); q.drawImage(back, 0, 0); q.drawImage(p, R((back.width - p.width) / 2) + (i === 3 ? -18 : 0), c.height - p.height); return (PACKA[i] = c); }

  /* ---------------- the previews: each loops forever. (x, y) = the window's top left; k = screen px per art px (always 2); sel = the chosen look on a shelf ---------------- */
  function idle(h, x, y, k, t, o) { o = o || {}; o.anim = o.anim || 'idle'; o.tick = Math.floor(t / 100); o.k = k; man(h, x, y, o); }
  function cyc(t, ms, n, sel) { return sel === undefined ? Math.floor(t / ms) % n : sel; }
  function bob(t, ms) { return R(Math.sin(t / (ms || 700)) * 2); }
  function sparks(x, y, k, t, col, n, w, h) { for (var i = 0; i < n; i++) { var a = 0.5 + 0.5 * Math.sin(t / 380 + i * 2.3); if (a > 0.45) { g.fillStyle = col; g.fillRect(x + R(hash(i, 21) * w) * k, y + R(hash(i, 22) * h) * k, k, k); } } }
  function keyPrev(type, rar) { return function (x, y, k, t) { win(A.hold, x, y, k); var c = chestSpr(type, 0, rar), ks = keySpr(type); img(c, x + (64 - R(c.width / 2)) * k, y + (73 - c.height) * k, k); img(ks, x + 112 * k, y + (30 + bob(t, 400)) * k, k); sparks(x + 104 * k, y + 16 * k, k, t, KEYC[type][1], 6, 44, 40); }; }
  function fruitPrev(it) { return function (x, y, k, t) { win(A.win, x, y, k); sparks(x + 40 * k, y + 4 * k, k, t, RC[it.rar], 12, 84, 56); if (fruitAt(it.fruit, x + 81 * k, y + (4 + bob(t, 500)) * k, 2 * k)) return; var f = fruitSpr(it.shape, it.rar, 2); img(f, x + (81 - R(f.width / 2)) * k, y + (5 + bob(t, 500)) * k, k); }; }
  function packPrev(i) { return function (x, y, k, t) { win(A.hold, x, y, k); var a = packArt(i); img(a, x + (81 - R(a.width / 2)) * k, y + (72 - a.height) * k, k); sparks(x + 30 * k, y + 6 * k, k, t, '#FFB0D8', 8, 100, 50); }; }
  var SHIPSEL = ['night', 'ember', 'royal'], FINC = ['#8ADCFF', '#FF2E63', '#FFD23C'], OUTSEL = [{ coat: 'privateer', hat: 'tricorn' }, { coat: 'coral', hat: 'lure' }, { coat: 'furnace', hat: 'kepi' }], CHSEL = [['gold', 3], ['diamond', 4], ['ruby', 5]];
  var PREV = {
    pass: function (x, y, k, t) { win(A.sea, x, y, k); img(gal('ghost', 0.6), x + 14 * k, y + (5 + bob(t)) * k, k); idle(me({ coat: 'tide', hat: 'tricorn' }), x + 122 * k, y + 62 * k, k, t); },
    starter: function (x, y, k, t) { win(A.sea, x, y, k); img(gal('coral', 0.6), x + 12 * k, y + (5 + bob(t)) * k, k); idle(me({ coat: 'peacoat' }), x + 96 * k, y + 62 * k, k, t); img(A.gem, x + 114 * k, y + 8 * k, k); txt('300', x + 130 * k, y + 18 * k, 11 * k, '#FFB0D8'); if (!fruitAt('gulls', x + 134 * k, y + 26 * k, k)) img(fruitSpr(0, 2, 1), x + 118 * k, y + 26 * k, k); },
    hoard: function (x, y, k, t) { win(A.hold, x, y, k); var c = chestSpr('kraken', 0, 5), p = pile(15); img(c, x + (58 - R(c.width / 2)) * k, y + (73 - c.height) * k, k); img(p, x + 92 * k, y + (72 - p.height) * k, k); img(keySpr('kraken'), x + 108 * k, y + (14 + bob(t, 400)) * k, k); },
    vip: function (x, y, k, t) { win(A.win, x, y, k); idle(me(), x + 50 * k, y + 62 * k, k, t); img(A.vip, x + 82 * k, y + 6 * k, k); txt('K0RSAIR', x + 116 * k, y + 17 * k, 9 * k, GOLD); var u = (t % 1800) / 1800;
      img(A.coin, x + 96 * k, y + (34 + (u < 0.5 ? 0 : 1)) * k, k);   /* 316-P2: the +10% stands still on its plate (a moving, fading label was unreadable) */ var py10 = y + 44 * k; g.fillStyle = 'rgba(10,18,38,0.88)'; g.fillRect(x + 106 * k, py10 - 11 * k, 30 * k, 14 * k); txt('+10%', x + 108 * k, py10, 11 * k, '#FFE070');   /* 316-P2: on a dark plate (was gold on gold art) */ img(A.gem, x + 94 * k, y + 49 * k, k); txt('25 A DAY', x + 110 * k, y + 58 * k, 9 * k, '#FFB0D8'); },
    crew4: function (x, y, k, t) { win(A.win, x, y, k); idle(me(), x + 30 * k, y + 62 * k, k, t); for (var j = 1; j < 4; j++) idle(fig('mate' + j, window.RIG.randomLook(70 + j * 9), OUTSEL[j - 1]), x + (30 + j * 32) * k, y + 62 * k, k, t + j * 300); var p = (t % 1200) < 600 ? 0 : 1; txt('4TH', x + 126 * k, y + (14 - p) * k, 11 * k, GOLD, 'center'); g.fillStyle = GOLD; g.fillRect(x + 124 * k, y + (17 - p) * k, 4 * k, 2 * k); g.fillRect(x + 125 * k, y + (19 - p) * k, 2 * k, k); },
    flag: function (x, y, k, t) { win(A.sea, x, y, k); g.fillStyle = '#2A1A0E'; g.fillRect(x + 92 * k, y + 4 * k, 2 * k, 60 * k); img(A.lflag, x + 94 * k, y + (6 + ((t % 800) < 400 ? 0 : 1)) * k, k); idle(me(), x + 46 * k, y + 62 * k, k, t); txt('LUCK x1.2', x + 116 * k, y + 56 * k, 10 * k, GREEN, 'center'); },
    quick: function (x, y, k, t) { win(A.win, x, y, k); var u = (t % 2400) / 2400, open = u > 0.3, c = chestSpr('gold', open ? 1 : 0, 3); img(c, x + 14 * k, y + (72 - c.height) * k, k); if (open) { var up = clamp((u - 0.3) / 0.12, 0, 1), w = weapon('sunfang'); img(w, x + (55 - R(w.width / 2)) * k, y + (30 - R(up * 26)) * k, k); }
      var ar = Math.floor(t / 160) % 3; for (var i = 0; i < 3; i++) { var ax = x + (104 + i * 14) * k, ay = y + 24 * k; for (var s = 0; s < 8; s++) { g.fillStyle = INK; g.fillRect(ax + s * k - k, ay + s * k - k, k * 3, (16 - s * 2) * k + 2 * k); } for (s = 0; s < 8; s++) { g.fillStyle = i <= ar ? GOLD : '#7A5A2A'; g.fillRect(ax + s * k, ay + s * k, k, (16 - s * 2) * k); } } },
    speed: function (x, y, k, t) { win(A.win, x, y, k); var an = ['flurry_a', 'flurry_b', 'flurry_c'][Math.floor(t / 330) % 3]; for (var i = 0; i < 5; i++) { var sx = ((t / 3 + i * 60) % 200); g.fillStyle = 'rgba(255,244,208,0.5)'; g.fillRect(x + R(150 - sx) * k, y + (14 + i * 9) * k, 16 * k, k); }
      man(me(), x + 54 * k, y + 62 * k, { anim: an, tick: Math.floor((t % 330) / 110), k: k, trail: '#FFD23C' }); txt('x3', x + 120 * k, y + 44 * k, 26 * k, GOLD, 'center'); },
    beli: function (x, y, k, t) { win(A.win, x, y, k); idle(me(), x + 48 * k, y + 62 * k, k, t); for (var i = 0; i < 7; i++) { var u = ((t / 1300 + hash(i, 4)) % 1); img(A.coin, x + (84 + R(hash(i, 5) * 54)) * k, y + (56 - R(u * 54)) * k, k); } txt('x2', x + 116 * k, y + 46 * k, 26 * k, GOLD, 'center'); },
    hold: function (x, y, k, t) { win(A.hold, x, y, k); var n = Math.floor((t % 3000) / 140), ids = ['rusty', 'brasscut', 'longblade', 'heavy', 'twin']; for (var i = 0; i < 18; i++) { var cx = x + (10 + (i % 6) * 24) * k, cy = y + (6 + Math.floor(i / 6) * 19) * k, nw = i >= 6, lit = nw && i - 6 <= n; g.fillStyle = INK; g.fillRect(cx, cy, 21 * k, 16 * k); g.fillStyle = nw ? (lit ? GOLD : '#5A4A1E') : '#4A5A9A'; g.fillRect(cx + k, cy + k, 19 * k, 14 * k); g.fillStyle = nw && lit ? '#3A2E0E' : NAVY2; g.fillRect(cx + 2 * k, cy + 2 * k, 17 * k, 12 * k);
        if (i < 5) { var w = weapon(ids[i]), sw = Math.min(w.width, 17), sh = Math.min(w.height, 12); g.drawImage(w, 0, 0, sw, sh, cx + 2 * k, cy + 2 * k, sw * k, sh * k); } else if (nw && lit) { g.fillStyle = GOLD; g.fillRect(cx + 10 * k, cy + 5 * k, k, 6 * k); g.fillRect(cx + 8 * k, cy + 7 * k, 5 * k, 2 * k); } } },
    auto: function (x, y, k, t) { win(A.hold, x, y, k); var n = Math.floor((t % 2400) / 600); for (var i = 0; i < 3; i++) { var cx = x + (18 + i * 44) * k, cy = y + 12 * k; plate(cx, cy, 38 * k, 44 * k, NAVY2, RC[i + 1]); img([A.coin, A.gem, A.bottle][i], cx + [15, 12, 8][i] * k, cy + [8, 7, 3][i] * k, k); if (i < n) img(A.tick, cx + 12 * k, cy + 28 * k, k); } },
    club: function (x, y, k, t) { win(A.sea, x, y, k); img(gal('night', 0.6), x + 48 * k, y + (5 + bob(t)) * k, k); },
    reroll: function (x, y, k, t) { win(A.win, x, y, k); idle(me({ weapon: 'heavy' }), x + 44 * k, y + 62 * k, k, t); var seq = ['C', 'E', 'B', 'D', 'A', 'F', 'C', 'S'], i = Math.floor(t / 650) % seq.length, gl = seq[i], c = gl === 'S' ? GOLD : gl === 'A' ? '#FF8A2A' : gl === 'B' ? '#B060FF' : CREAM, pop = (t % 650) < 120 ? 2 : 0;
      plate(x + 104 * k, y + 8 * k - pop, 44 * k, 46 * k, NAVY, c); txt('GRADE', x + 126 * k, y + 20 * k - pop, 8 * k, MUTE, 'center', { ow: 0 }); txt(gl, x + 126 * k, y + 46 * k - pop, 24 * k, c, 'center'); img(A.dice, x + 84 * k, y + 22 * k, k); },
    lock: function (x, y, k, t) { win(A.win, x, y, k); idle(me({ weapon: 'heavy' }), x + 44 * k, y + 62 * k, k, t); plate(x + 104 * k, y + 8 * k, 44 * k, 46 * k, NAVY, '#FF8A2A'); txt('GRADE', x + 126 * k, y + 20 * k, 8 * k, MUTE, 'center', { ow: 0 }); txt('A', x + 126 * k, y + 46 * k, 24 * k, '#FF8A2A', 'center'); img(A.lock, x + 82 * k, y + (22 + bob(t, 500)) * k, k); },
    roll: function (x, y, k, t) { win(A.win, x, y, k); var i = Math.floor(t / 500) % 4, f = fruitSpr(i, [1, 2, 3, 4][i], 2); if (!fruitAt(['gulls', 'salt', 'undertow', 'lantern'][i], x + 70 * k, y + 6 * k, 2 * k)) img(f, x + (70 - R(f.width / 2)) * k, y + 6 * k, k); img(A.dice, x + 112 * k, y + (26 + ((t % 500) < 120 ? -2 : 0)) * k, k); },
    storage: function (x, y, k, t) { win(A.hold, x, y, k); for (var i = 0; i < 4; i++) { var cx = x + (11 + i * 36) * k, cy = y + 16 * k, on = i === 1, lit = on && (fast || (t % 1200) < 800); plate(cx, cy, 32 * k, 40 * k, on ? '#3A2E0E' : NAVY2, i === 0 ? GREEN : on ? GOLD : '#4A5A9A'); if (i === 0) { if (!fruitAt(MYFRUIT_ID, cx + 16 * k, cy + 4 * k, k)) img(fruitSpr(0, 1, 1), cx + 2 * k, cy + 4 * k, k); } else if (on) { if (lit) { g.fillStyle = GOLD; g.fillRect(cx + 15 * k, cy + 13 * k, 2 * k, 14 * k); g.fillRect(cx + 9 * k, cy + 19 * k, 14 * k, 2 * k); } } else img(A.lock, cx + 9 * k, cy + 14 * k, k); } },
    sluck: function (x, y, k, t) { win(A.win, x, y, k); for (var j = 0; j < 5; j++) man(crowd(j + 5), x + (22 + j * 29) * k, y + 64 * k, { size: 'small', anim: 'victory', tick: Math.floor(t / 200) + j, k: k }); var i = Math.floor(t / 1500) % 4, st = [2, 4, 8, 16][i], c = RC[i + 1];
      txt('LUCK x' + st, x + 81 * k, y + 26 * k, 16 * k, c, 'center'); sparks(x + 20 * k, y + 4 * k, k, t, c, 8, 122, 30); },
    round: function (x, y, k, t) { win(A.win, x, y, k); for (var i = 0; i < 9; i++) { var u = ((t / 1100 + hash(i, 4)) % 1); img(A.coin, x + (14 + R(hash(i, 5) * 126)) * k, y + (R(u * 58) - 4) * k, k); } for (var j = 0; j < 5; j++) man(crowd(j), x + (22 + j * 29) * k, y + 64 * k, { size: 'small', anim: 'victory', tick: Math.floor(t / 200) + j, k: k }); txt('x2 DOUBLOONS', x + 81 * k, y + 24 * k, 16 * k, GOLD, 'center'); },
    bell: function (x, y, k, t) { win(A.win, x, y, k); img(A.bell, x + (71 + ((t % 600) < 300 ? -2 : 2)) * k, y + 4 * k, k); for (var j = 0; j < 5; j++) man(crowd(j + 2), x + (22 + j * 29) * k, y + 64 * k, { size: 'small', anim: 'victory', tick: Math.floor(t / 200) + j, k: k }); txt('BOSS!', x + 81 * k, y + 44 * k, 12 * k, '#FF8A7A', 'center'); },
    potion: function (x, y, k, t) { win(A.win, x, y, k); idle(me(), x + 46 * k, y + 62 * k, k, t); img(A.bottle, x + 98 * k, y + (8 + bob(t, 400)) * k, k); txt('LUCK x2', x + 109 * k, y + 58 * k, 10 * k, GREEN, 'center'); sparks(x + 94 * k, y + 2 * k, k, t, GREEN, 5, 30, 10); },
    wind: function (x, y, k, t) { win(A.win, x, y, k); var h = me(), u = (t % 3000) / 3000, an = u < 0.3 ? 'defeated' : u < 0.6 ? 'getup' : 'victory', L = 1; try { L = PEOPLE.len(h, an) || 1; } catch (e) { } var uu = u < 0.3 ? 0.99 : u < 0.6 ? (u - 0.3) / 0.3 : ((u - 0.6) / 0.4 * 2) % 1; man(h, x + 54 * k, y + 62 * k, { anim: an, tick: Math.min(L - 1, Math.floor(uu * L)), k: k }); if (u >= 0.3) sparks(x + 34 * k, y + 20 * k, k, t, GREEN, 8, 40, 40); txt('x3', x + 118 * k, y + 44 * k, 26 * k, GREEN, 'center'); },
    k_ruby: keyPrev('ruby', 4), k_deep: keyPrev('deepsea', 4), k_kraken: keyPrev('kraken', 5),
    ships: function (x, y, k, t, sel) { win(A.sea, x, y, k); img(gal(SHIPSEL[cyc(t, 1500, 3, sel)], 0.6), x + 48 * k, y + (5 + bob(t)) * k, k); },
    finish: function (x, y, k, t, sel) { win(A.win, x, y, k); var i = cyc(t, 900, 3, sel), h = me(), L = PEOPLE.len(h, 'attack'); man(h, x + 60 * k, y + 62 * k, { anim: 'attack', tick: Math.floor((t % 900) / 900 * L), k: k, trail: FINC[i] }); for (var j = 0; j < 3; j++) { g.fillStyle = INK; g.fillRect(x + (112 + j * 12) * k - 2, y + 8 * k - 2, 10 * k + 4, 10 * k + 4); g.fillStyle = FINC[j]; g.fillRect(x + (112 + j * 12) * k, y + 8 * k, 10 * k, 10 * k); if (j === i) { g.fillStyle = WHITE; g.fillRect(x + (112 + j * 12) * k, y + 20 * k, 10 * k, 2 * k); } } },
    outfits: function (x, y, k, t, sel) { win(A.win, x, y, k); var i = cyc(t, 1100, 3, sel); idle(me(OUTSEL[i]), x + 54 * k, y + 62 * k, k, t); idle(fig('m' + ((i + 1) % 3), window.RIG.randomLook(9), OUTSEL[(i + 1) % 3]), x + 108 * k, y + 62 * k, k, t + 300, { flip: true }); },
    chests: function (x, y, k, t, sel) { win(A.win, x, y, k); var i = cyc(t, 1500, 3, sel), u = (t % 1500) / 1500, dy = u < 0.14 ? R((1 - u / 0.14) * 30) : 0, c = chestSpr(CHSEL[i][0], 0, CHSEL[i][1]); img(c, x + (81 - R(c.width / 2)) * k, y + (73 - c.height - dy) * k, k); },
    pets: function (x, y, k, t, sel) { win(A.win, x, y, k); idle(me(), x + 44 * k, y + 62 * k, k, t); var i = cyc(t, 1400, 3, sel), hop = R(Math.abs(Math.sin(t / 220)) * 5), wx = R(92 + Math.sin(t / 900) * 10); if (i === 1) img(A.parrot, x + 100 * k, y + (22 + bob(t, 300)) * k, k); else img(i ? A.gcrab : A.crab, x + wx * k, y + (47 - hop) * k, k); },
    emotes: function (x, y, k, t, sel) { win(A.win, x, y, k); idle(me(), x + 46 * k, y + 62 * k, k, t); var i = cyc(t, 1000, 3, sel); if (i === 2) { plate(x + 76 * k, y + 22 * k, 72 * k, 14 * k, NAVY, RC[3]); txt('TIDECALLER', x + 112 * k, y + 32.5 * k, 9 * k, RC[3], 'center', { ow: 0 }); return; } var bx = x + 80 * k, by = y + 10 * k; plate(bx, by, 30 * k, 28 * k, '#FFF4D0', INK); var fx = bx + 15 * k, fy = by + 14 * k;
      g.fillStyle = INK; g.fillRect(fx - 9 * k, fy - 7 * k, 18 * k, 14 * k); g.fillRect(fx - 7 * k, fy - 9 * k, 14 * k, 18 * k); g.fillStyle = ['#FFD23C', '#8ACBFF'][i]; g.fillRect(fx - 8 * k, fy - 6 * k, 16 * k, 12 * k); g.fillRect(fx - 6 * k, fy - 8 * k, 12 * k, 16 * k); g.fillStyle = INK; g.fillRect(fx - 5 * k, fy - 4 * k, 2 * k, 3 * k); g.fillRect(fx + 3 * k, fy - 4 * k, 2 * k, 3 * k); g.fillRect(fx - 4 * k, fy + 3 * k, 8 * k, (i === 0 ? 3 : 1) * k); if (i === 1) { g.fillStyle = '#4AA0FF'; g.fillRect(fx + 3 * k, fy - 1 * k, 2 * k, 5 * k); } }
  };
  ITEMS.forEach(function (it) { if (it.kind === 'fruit') PREV[it.id] = fruitPrev(it); }); PACKS.forEach(function (id, i) { PREV[id] = packPrev(i); });
  function win(bg, x, y, k) { g.drawImage(bg, 0, 0, 162, 74, x, y, 162 * k, 74 * k); }
  function tag(s, x, y, col) { var w = R((tw(s, 20) + 20) / 2) * 2; g.fillStyle = INK; g.fillRect(x, y, w, 28); g.fillStyle = col; g.fillRect(x + 2, y + 2, w - 4, 24); g.fillStyle = '#101836'; g.fillRect(x + 4, y + 4, w - 8, 20); txt(s, x + w / 2, y + 21, 20, col, 'center', { ow: 0 }); return w; }
  /* the window: crop = art px cut from each side (a narrow card shows the middle 144 of 162) */
  function prev(it, x, y, k, t, crop, sel) { crop = crop || 0; var w = (162 - crop * 2) * k; g.fillStyle = INK; g.fillRect(x - 4, y - 4, w + 8, 74 * k + 8); g.fillStyle = BRASS_D; g.fillRect(x - 2, y - 2, w + 4, 74 * k + 4); g.save(); g.beginPath(); g.rect(x, y, w, 74 * k); g.clip(); try { PREV[it.id](x - crop * k, y, k, t, sel); } catch (e) { if (ERR.length < 10) ERR.push('prev ' + it.id + ' ' + e.message); } g.restore(); g.globalAlpha = 1; }
  /* the DETAILS word button: on every paid random item (catalogue rule 1) */
  function details(it, xr, y, id) { var w = R((tw('DETAILS', 20) + 20) / 2) * 2, x = xr - w, hv = V.hover === id; g.fillStyle = INK; g.fillRect(x, y, w, 28); g.fillStyle = '#7CC8FF'; g.fillRect(x + 2, y + 2, w - 4, 24); g.fillStyle = hv ? '#2A4A8A' : '#101836'; g.fillRect(x + 4, y + 4, w - 8, 20); txt('DETAILS', x + w / 2, y + 21, 20, '#7CC8FF', 'center', { ow: 0 }); hit(id, x - 4, y - 4, w + 8, 36, function () { openPanel(it, true); }); }

  function curOf(it, i) { return Array.isArray(it.cur) ? it.cur[i || 0] : (it.cur || 'R'); }
  function priceText(it) { if (it.label) return it.label; var same = !Array.isArray(it.cur); return fmt(it.price[0]) + (it.price.length > 1 && same ? '+' : ''); }
  function isOwned(it) { if (it.kind === 'shelf') return false; return !!S.owned[it.id] && (it.kind === 'pass' || it.kind === 'once'); }
  function shelfCount(it) { var n = 0; for (var i = 0; i < it.opt.length; i++) if (S.owned[it.id + ':' + i]) n++; return n; }
  function blocked(it) { return S.region && !!it.random; }
  function byId(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  function items() { return S.cat === 'featured' ? FEATC.map(byId) : S.cat === 'gems' ? PACKS.map(byId) : S.cat === 'fruits' ? SHOP.map(byId) : ITEMS.filter(function (i) { return i.cat === S.cat && !i.hide; }); }
  function openPanel(it, odds) { V.panel = { it: it, t0: V.t, opt: 0, odds: !!odds && !!it.random }; }
  /* the price pill: lime = buy, green = owned, grey plate = not sold in this region */
  var QUIET = ['#24347A', '#3044A0', '#6078D8', '#101838'];   /* 316-P2: a secondary buy pill (navy candy, lime price): the FEATURED banner's lime pill is the one primary on that tab */
  function pricePill(it, x, y, w, h, id, px, quiet) { if (blocked(it)) { plate(x, y, w, h, '#2A3050', '#6A7498'); fit('NOT IN YOUR REGION', x + w / 2, y + h / 2 + 7, 20, w - 12, '#C8D0DC', 'center', { ow: 0 }); return; }
    var own = isOwned(it), hv = V.hover === id, yy = pill(x, y, w, h, own ? OWN : quiet ? QUIET : LIME, hv), s = own ? 'OWNED' : priceText(it), ic = own ? A.tick : it.label ? null : curOf(it) === 'G' ? A.gem : A.robux, iw = ic ? ic.width * 2 + 8 : 0, wT = tw(s, px), x0 = x + (w - wT - iw) / 2;
    if (ic) img(ic, x0, yy + (h - ic.height * 2) / 2 - 1, 2); txt(s, x0 + iw, yy + h / 2 + px * 0.32, px, quiet && !own ? '#B4FF62' : WHITE, 'left'); }

  var CH = 256, CX = 12, CY = 58;
  function tabs(t) { g.fillStyle = '#12183A'; g.fillRect(0, 0, W, 54); g.fillStyle = INK; g.fillRect(0, 52, W, 2);
    CATS.forEach(function (c, i) { var on = c[0] === S.cat, x = 12 + i * 148, hv = V.hover === 'cat_' + c[0]; if (on) { plate(x, 6, 140, 40, '#2A3A78', GOLD); txt(c[1], x + 70, 35, 26, GOLD, 'center'); }   /* 316-P2: the open tab is lit, not a lime buy pill */ else { plate(x, 8, 140, 38, hv ? '#2A3A78' : NAVY2, '#4A5A9A'); txt(c[1], x + 70, 35, 24, CREAM, 'center'); }
      hit('cat_' + c[0], x, 0, 144, 54, function () { if (S.cat !== c[0]) { S.cat = c[0]; V.catT = V.t; } }); });
    if (window.SHELL && SHELL.dev) txt('DEMO: NOTHING HERE IS BOUGHT', W - 16, 34, 22, '#7CFFB2', 'right', { ow: 0 }); }   /* 289: the demo banner only with ?dev=1 */
  function pop(i, t) { return fast ? 1 : clamp((t - V.catT - i * 60) / 240, 0, 1); }
  /* a card: the game's own navy plate (calm), a window into the game, the lime pill as the one bright thing. cols 3 = wide card, 4 = narrow card. */
  function card(it, i, row, t, cols) { var wide = cols !== 4, cw = wide ? 412 : 306, x = CX + i * (cw + 10), y = CY + row * (CH + 10), age = pop(i + row * cols, t), id = 'tile_' + it.id, hv = V.hover === id, own = isOwned(it); if (age <= 0) return;
    g.globalAlpha = clamp(age * 2, 0, 1); y += R((1 - back(age)) * 10) * 2; var wx = wide ? x + 44 : x + 9, wy = y + (wide ? 14 : 12), ww = wide ? 324 : 288; plate(x, y, cw, CH, hv ? '#22306A' : NAVY, own ? GREEN : hv ? GOLD : it.kind === 'fruit' ? RC[it.rar] : BRASS, { hi: '#3A4C8A' }); prev(it, wx, wy, 2, t, wide ? 0 : 9);
    if (wide) { fit(it.name, x + 18, y + 194, 30, cw - 36, CREAM); wrap(it.line, x + 18, y + 218, 20, cw - 204, MUTE, 2, true); pricePill(it, x + cw - 174, y + 202, 158, 42, id, 30, S.cat === 'featured'); }
    else { fit(it.name, x + 12, y + 187, 26, cw - 24, CREAM); fit(it.line, x + 12, y + 207, 20, cw - 24, it.kind === 'fruit' ? '#FFE08A' : MUTE, 'left', { ow: 0 }); pricePill(it, x + 10, y + 214, cw - 20, 34, id, 26); }
    var tx = wx, n; if (it.kind === 'fruit') tx += tag(RN[it.rar], tx, wy, RC[it.rar]) - 2; if (it.st) tx += tag(it.st, tx, wy, '#FFE08A') - 2; if (it.kind === 'shelf' && (n = shelfCount(it))) tag('YOURS: ' + n, tx, wy, GREEN); else if (it.kind === 'product' && S.count[it.id]) tag('YOURS: ' + S.count[it.id], tx, wy, GREEN);
    g.globalAlpha = 1; hit(id, x, y, cw, CH, function () { openPanel(it); }); if (it.random) details(it, wx + ww, wy, 'det_' + it.id); }
  /* THE HERO of the FEATURED tab: one wide window onto the dusk sea, the offer's own art in it at the game's pixel size, the title, ONE lime pill with a shine */
  function banner(t) { var n = FEAT.length; if (!fast && !V.panel && t - V.featT > 4200) { V.feat = (V.feat + 1) % n; V.featT = t; } var it = byId(FEAT[V.feat]), x = CX, y = CY, w = W - 24, h = CH, bb = bob(t) * 2, sl = fast ? 0 : R((1 - back(clamp((t - Math.max(V.featT, V.catT)) / 300, 0, 1))) * 20) * 2;
    g.fillStyle = INK; g.fillRect(x, y, w, h); g.fillStyle = GOLD; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.save(); g.beginPath(); g.rect(x + 6, y + 6, w - 12, h - 12); g.clip(); g.drawImage(A.wide, 0, 0, 628, 128, x, y, 1256, 256);
    for (var i = 0; i < 10; i++) { var a = 0.5 + 0.5 * Math.sin(t / 420 + i * 2.1); if (a > 0.5) { g.fillStyle = 'rgba(255,255,255,' + (a * 0.9).toFixed(2) + ')'; g.fillRect(x + 620 + R(hash(i, 3) * 300) * 2, y + 12 + R(hash(i, 4) * 30) * 2, 2, 2); } }
    var hx = x + 660 + sl, fy = y + 222;
    if (it.id === 'pass') { img(gal('ghost', 0.5), hx + 380, y + 60 - bb / 2, 2); img(gal('ghost', 1), hx + 40, y + 36 + bb, 2); idle(me({ coat: 'tide', hat: 'tricorn' }), hx + 330, fy, 2, t); }
    else if (it.kind === 'fruit') { var f = fruitSpr(it.shape, it.rar, 3), hh = me(); sparks(hx + 150, y + 20, 2, t, RC[it.rar], 16, 110, 80); if (!fruitAt(it.fruit, hx + 268, y + 26 + bb, 6)) img(f, hx + 190, y + 26 + bb, 2); idle(hh, hx + 110, fy, 2, t); img(gal('oak', 0.5), hx + 430, y + 70 - bb / 2, 2); }
    else { img(gal('royal', 1), hx + 364, y + 36 + bb, 2); var c = chestSpr('kraken', 0, 5), p = pile(15); img(c, hx + 40, fy - c.height * 2 + 8, 2); img(p, hx + 262, fy - p.height * 2 + 10, 2); img(keySpr('kraken'), hx + 276, y + 70 + bb, 2); }
    g.fillStyle = '#6A4226'; g.fillRect(x + 6, y + 222, w - 12, 30); g.fillStyle = '#B07A3A'; g.fillRect(x + 6, y + 222, w - 12, 2); for (var q = 0; q < w; q += 76) { g.fillStyle = '#4A2C16'; g.fillRect(x + 20 + q, y + 226, 2, 26); }
    g.restore();
    /* the words sit on a navy plate so nothing is drawn over the art */
    plate(x + 18, y + 18, 600, 220, 'rgba(14,20,48,0.90)', '#4A5A9A'); var tx = x + 40 + tag('FEATURED', x + 40, y + 30, GOLD) + 8; if (it.kind === 'fruit') tx += tag(RN[it.rar] + ' FRUIT', tx, y + 30, RC[it.rar]) + 8; if (it.st) tag(it.st, tx, y + 30, '#FFE08A');
    fit(it.name + '!', x + 40, y + 112, 56, 560, GOLD, 'left', { ow: 8 }); fit(it.kind === 'fruit' ? "IN TODAY'S FRUIT SHOP. " + it.line : it.line, x + 42, y + 144, 24, 556, CREAM);
    pricePill(it, x + 40, y + 160, 240, 62, 'feat_buy', 40); if (!blocked(it)) shineOn(x + 40, y + 160, 240, 62, t);
    if (it.gift) { var gy = pill(x + 294, y + 166, 170, 50, HONEY, V.hover === 'feat_gift'); img(A.gift, x + 310, gy + 12, 2); txt('GIFT IT', x + 344, gy + 35, 26, WHITE); }
    for (var d = 0; d < n; d++) { g.fillStyle = INK; g.fillRect(x + 500 + d * 30 - 2, y + 184, d === V.feat ? 28 : 16, 16); g.fillStyle = d === V.feat ? GOLD : '#4A5A9A'; g.fillRect(x + 500 + d * 30, y + 186, d === V.feat ? 24 : 12, 12); }
    hit('feat', x, y, w, h, function () { openPanel(it); }); hit('feat_buy', x + 40, y + 160, 240, 62, function () { openPanel(it); });
    if (it.gift) hit('feat_gift', x + 294, y + 166, 170, 50, function () { say('DEMO: A GIFT GOES TO A FRIEND YOU PICK. NOTHING WAS BOUGHT.'); });
    for (var d2 = 0; d2 < n; d2++) (function (dd) { hit('dot' + dd, x + 496 + dd * 30, y + 176, 30, 32, function () { V.feat = dd; V.featT = V.t; }); })(d2);
    if (it.random) details(it, x + 606, y + 30, 'det_feat'); }
  /* the shine: a band of light crossing the hero pill every 3.6 s, in whole 2-px steps */
  function shineOn(x, y, w, h, t) { if (fast) return; var u = (t % 3600) / 500; if (u > 1) return; var sx = x - 40 + R(u * (w + 40) / 2) * 2; g.save(); g.beginPath(); g.rect(x + 4, y + 2, w - 8, h - 6); g.clip(); g.fillStyle = 'rgba(255,255,255,0.5)'; for (var j = 0; j < h; j += 2) g.fillRect(sx - j, y + j, 16, 2); g.restore(); }
  /* GEMS: six packs rising in size (the KRAKEN'S HOARD breaks out of its card), the club beside WHAT GEMS BUY */
  function gemsTab(t) { var PW = 196, y0 = 96, ph = 286;
    PACKS.forEach(function (pid, i) { var it = byId(pid), x = 20 + i * (PW + 10), age = pop(i, t), id = 'tile_' + pid, hv = V.hover === id, hero = i === 5; if (age <= 0) return; g.globalAlpha = clamp(age * 2, 0, 1); var y = y0 + R((1 - back(age)) * 10) * 2;
      plate(x, y, PW, ph, hv ? '#22306A' : NAVY, hero || hv ? GOLD : BRASS, { hi: '#3A4C8A' }); g.fillStyle = INK; g.fillRect(x + 10, y + 10, PW - 20, 140); g.fillStyle = hero ? '#3A2A5A' : '#101836'; g.fillRect(x + 12, y + 12, PW - 24, 136); g.fillStyle = '#5A3620'; g.fillRect(x + 12, y + 136, PW - 24, 12); g.fillStyle = '#8A5A2E'; g.fillRect(x + 12, y + 136, PW - 24, 2);
      var a = packArt(i); g.save(); if (!hero) { g.beginPath(); g.rect(x + 12, y + 12, PW - 24, 136); g.clip(); } img(a, x + PW / 2 - a.width, y + 144 - a.height * 2, 2); g.restore(); if (hero) sparks(x + 20, y - 26, 2, t, '#FFB0D8', 10, 80, 30);
      fit(it.name, x + PW / 2, y + 176, 24, PW - 16, hero ? GOLD : CREAM, 'center'); var s = fmt(it.gems), w0 = tw(s, 34) + A.gem.width * 2 + 8; img(A.gem, x + (PW - w0) / 2, y + 184, 2); txt(s, x + (PW - w0) / 2 + A.gem.width * 2 + 8, y + 209, 34, '#FFB0D8');
      fit(it.bonus ? '+' + it.bonus + '% MORE GEMS' : 'THE BASE RATE', x + PW / 2, y + 229, 20, PW - 16, it.bonus ? GREEN : MUTE, 'center', { ow: 0 }); fit(S.count[pid] ? 'BOUGHT: ' + S.count[pid] : 'FIRST TIME: x2', x + PW / 2, y + 247, 20, PW - 16, '#FFE08A', 'center', { ow: 0 }); pricePill(it, x + 10, y + 252, PW - 20, 28, id, 24);
      g.globalAlpha = 1; hit(id, x, y, PW, ph, function () { openPanel(it); }); });
    var y1 = 392, club = byId('club'), hv = V.hover === 'tile_club'; plate(12, y1, 412, 184, hv ? '#22306A' : NAVY, hv ? GOLD : BRASS, { hi: '#3A4C8A' }); prev(club, 26, y1 + 18, 2, t, 44); fit(club.name, 190, y1 + 40, 28, 222, CREAM); wrap(club.line, 190, y1 + 64, 20, 222, MUTE, 3, true);
    var cy = pill(190, y1 + 122, 220, 44, LIME, hv); txt('$4.99 A MONTH', 300, cy + 31, 26, WHITE, 'center'); hit('tile_club', 12, y1, 412, 184, function () { openPanel(club); });
    plate(434, y1, 834, 184, '#101836', '#4A5A9A'); txt('WHAT GEMS BUY', 456, y1 + 38, 28, GOLD);
    CHIPS.forEach(function (c, i) { var it = byId(c[0]), cx = 450 + (i % 3) * 270, cy2 = y1 + 50 + Math.floor(i / 3) * 64, id = 'chip_' + c[0], hv2 = V.hover === id, ic = [A.dice, A.lock, fruitArt('tab') || A.fruitS, keySpr('ruby'), A.potS, A.slot][i];
      plate(cx, cy2, 262, 58, hv2 ? '#2A3A78' : NAVY2, hv2 ? GOLD : '#4A5A9A'); img(ic, cx + 36 - ic.width, cy2 + 29 - ic.height, 2); fit(c[1], cx + 72, cy2 + 26, 22, 180, CREAM, 'left', { ow: 0 }); img(A.gem, cx + 72, cy2 + 30, 2); txt(c[2], cx + 72 + A.gem.width * 2 + 6, cy2 + 50, 22, '#FFB0D8', 'left', { ow: 0 });
      hit(id, cx, cy2, 262, 58, function () { openPanel(it); }); }); }
  /* FRUITS: today's four, named and exact (never random), a real clock, and storage beside them */
  function clockText() { var ms = 6 * 3600e3, left = ms - (Date.now() % ms), hh = Math.floor(left / 3600e3), mm = Math.floor((left % 3600e3) / 60e3); return 'NEW FRUITS IN ' + hh + ' H ' + mm + ' MIN'; }
  function fruitsTab(t) { SHOP.forEach(function (id, i) { card(byId(id), i, 0, t, 4); }); var y0 = CY + CH + 10, st = byId('storage');
    plate(CX, y0, 938, CH, '#101836', '#4A5A9A'); txt("TODAY'S FRUITS", CX + 28, y0 + 50, 34, GOLD); txt(clockText(), CX + 910, y0 + 48, 26, CREAM, 'right');
    ['YOU PICK THE EXACT FRUIT. NOTHING HERE IS RANDOM.', 'THE SHOP CHANGES EVERY 6 HOURS ON THE REAL CLOCK.', 'IT IS NEVER REFRESHED FOR ROBUX OR GEMS.', (MYFRUIT_ID ? 'A NEW FRUIT REPLACES ' + MYFRUIT + ' UNLESS YOU STORE IT.' : 'YOUR FIRST FRUIT GOES STRAIGHT INTO YOUR SLOT.')].forEach(function (s, i) { img(A.tick, CX + 30, y0 + 74 + i * 42, 2); txt(s, CX + 68, y0 + 94 + i * 42, 24, CREAM); });
    card(st, 3, 1, t, 4); }
  function grid(t) { for (var y = 0; y < H; y += 26) { g.fillStyle = (y / 26) % 2 ? '#1E1A44' : '#1A163C'; g.fillRect(0, y, W, 26); }
    if (S.cat === 'featured') { FEATC.forEach(function (id, i) { card(byId(id), i, 1, t, 3); }); banner(t); return; } if (S.cat === 'gems') return gemsTab(t); if (S.cat === 'fruits') return fruitsTab(t);
    var list = items(), cols = list.length > 6 ? 4 : 3; list.forEach(function (it, i) { card(it, i % cols, Math.floor(i / cols), t, cols); }); }

  function panel(t) { var P = V.panel; if (!P) return; var it = P.it, u = fast ? 1 : back((t - P.t0) / 240), pw = 920, ph = 470, x = (W - pw) / 2, y = R(((H - ph) / 2 + (1 - u) * 30) / 2) * 2, own = it.kind === 'shelf' ? !!S.owned[it.id + ':' + P.opt] : isOwned(it), no = blocked(it), cur = curOf(it, P.opt);
    g.fillStyle = 'rgba(6,8,24,0.8)'; g.fillRect(0, 0, W, H); hit('shade', 0, 0, W, H, function () { V.panel = null; }); plate(x, y, pw, ph, NAVY, it.kind === 'fruit' ? RC[it.rar] : GOLD, { hi: '#FFF2A0' }); hit('pbody', x, y, pw, ph, function () { });
    prev(it, x + 28, y + 28, 2, t, 0, it.kind === 'shelf' ? P.opt : undefined); var tx = x + 384, wr = pw - 384 - 28, lw = 324;
    fit(it.name + '!', tx, y + 62, 44, wr - 60, GOLD);
    if (P.odds && it.random) { var O = ODDS[it.random], cw = wr / O.head.length; O.head.forEach(function (h, i) { txt(h, tx + (i ? cw * i + cw - 8 : 8), y + 98, 20, MUTE, i ? 'right' : 'left', { ow: 0 }); });
      var sums = O.head.map(function () { return 0; }); O.rows.forEach(function (rw, j) { var yy = y + 128 + j * 32; g.fillStyle = j % 2 ? '#101836' : '#1C2850'; g.fillRect(tx, yy - 24, wr, 32); var ri = RN.indexOf(rw[0]); txt(rw[0], tx + 8, yy, 24, ri >= 0 ? RC[ri] : CREAM); for (var i = 1; i < rw.length; i++) { sums[i] += rw[i]; txt(rw[i] + '%', tx + cw * i + cw - 8, yy, 24, CREAM, 'right'); } });
      var ys = y + 128 + O.rows.length * 32 + 4; txt('TOTAL', tx + 8, ys, 20, MUTE, 'left', { ow: 0 }); for (var i2 = 1; i2 < O.head.length; i2++) txt(Math.round(sums[i2] * 1e4) / 1e4 + '%', tx + cw * i2 + cw - 8, ys, 20, MUTE, 'right', { ow: 0 });
      wrap((O.mock ? 'MOCK NUMBERS. ' : "THE CATALOGUE'S TABLE. ") + (O.note || 'THERE IS NO EMPTY RESULT.'), tx + 8, ys + 26, 18, wr - 16, MUTE, 2, true); }
    else it.lines.forEach(function (s, i) { var yy = y + 110 + i * 58; img(A.tick, tx, yy - 16, 2); wrap(s, tx + 36, yy, 22, wr - 40, CREAM, 2); });
    if (it.random) { var oy = y + ph - 80; plate(tx, oy, wr, 52, P.odds ? '#3A2E0E' : NAVY2, '#7CC8FF'); txt(P.odds ? 'BACK TO WHAT IT DOES' : 'DETAILS: THE ODDS', tx + wr / 2, oy + 35, 28, '#7CC8FF', 'center'); hit('odds', tx, oy, wr, 52, function () { P.odds = !P.odds; }); }
    else if (it.kind === 'fruit') { fit('ALSO IN GEMS. THE SHOP CHANGES ON THE REAL CLOCK: ' + clockText() + '.', tx, y + ph - 46, 20, wr, MUTE, 'left', { ow: 0 }); }
    var by = y + 196; if (it.opt) { var no4 = it.opt.length > 3; it.opt.forEach(function (o, i) { var on = P.opt === i, ow2 = (lw + 8 - (it.opt.length - 1) * 8) / it.opt.length, ox2 = x + 24 + i * (ow2 + 8), got = it.kind === 'shelf' && S.owned[it.id + ':' + i], ic = curOf(it, i) === 'G' ? A.gem : A.robux; plate(ox2, by, ow2, 70, on ? '#3A2E0E' : NAVY2, got ? GREEN : on ? GOLD : '#4A5A9A'); fit(o, ox2 + ow2 / 2, by + 28, no4 ? 20 : 22, ow2 - 12, on ? GOLD : CREAM, 'center', { ow: 0 });
        var pt = got ? 'YOURS' : fmt(it.price[i]), ps = no4 ? 22 : 26, iw = got ? 0 : ic.width * 2 + 4, w0 = tw(pt, ps) + iw; if (!got) img(ic, ox2 + ow2 / 2 - w0 / 2, by + 38, 2); txt(pt, ox2 + ow2 / 2 - w0 / 2 + iw, by + 60, ps, got ? GREEN : on ? GOLD : CREAM, 'left', { ow: 0 });
        hit('opt' + i, ox2, by, ow2, 70, function () { P.opt = i; }); }); }
    else { var unit = cur === 'G' ? ' GEMS' : ' ROBUX', l1 = it.label ? it.label + ' ' + it.per : fmt(it.price[0]) + unit + (it.id === 'pass' ? ' A SEASON' : it.kind === 'once' ? ', ONCE' : it.kind === 'pass' ? ', FOREVER' : ''), l2 = it.kind === 'sub' ? 'A ROBLOX SUBSCRIPTION. STOP ANY TIME.' : it.kind === 'gems' ? 'FIRST TIME: ' + fmt(it.gems * 2) + ' GEMS.' : 'NO TIMER. THE PRICE IS THE PRICE.';
      fit(l1, x + 26, by + 34, 30, lw + 4, CREAM); fit(l2, x + 26, by + 60, 20, lw + 4, MUTE, 'left', { ow: 0 }); }
    by += 84; if (no) { plate(x + 24, by, lw + 8, 66, '#2A3050', '#6A7498'); fit('NOT AVAILABLE IN YOUR REGION', x + 24 + (lw + 8) / 2, by + 42, 24, lw - 8, '#C8D0DC', 'center', { ow: 0 }); }
    else { var word = own ? 'OWNED' : it.kind === 'sub' ? 'VIEW ON ROBLOX' : (it.kind === 'pass' || it.kind === 'once' || it.kind === 'shelf' ? 'UNLOCK  ' : 'BUY  ') + fmt(it.price[P.opt || 0]), ic2 = own ? A.tick : it.kind === 'sub' ? null : cur === 'G' ? A.gem : A.robux, icw = ic2 ? ic2.width * 2 + 8 : 0;
      var yy2 = pill(x + 24, by, lw + 8, 66, own ? OWN : LIME, V.hover === 'buy'), ww = tw(word, 34), x0 = x + 24 + (lw + 8 - ww - icw) / 2; if (ic2) img(ic2, x0, yy2 + 33 - ic2.height, 2); txt(word, x0 + icw, yy2 + 44, 34, WHITE); hit('buy', x + 24, by, lw + 8, 68, function () { buy(it, P.opt); }); }
    by += 78; var half = it.gift && it.try, bw = half ? (lw + 8 - 8) / 2 : lw + 8;
    if (it.gift) { var gy = pill(x + 24, by, bw, 50, HONEY, V.hover === 'gift'), gw2 = tw('GIFT IT', 26) + 32; img(A.gift, x + 24 + (bw - gw2) / 2, gy + 12, 2); txt('GIFT IT', x + 24 + (bw - gw2) / 2 + 32, gy + 35, 26, WHITE); hit('gift', x + 24, by, bw, 52, function () { say('DEMO: A GIFT GOES TO A FRIEND YOU PICK. NOTHING WAS BOUGHT.'); }); }
    if (it.try) { var bx = half ? x + 24 + bw + 8 : x + 24; plate(bx, by, bw, 50, V.hover === 'try' ? '#2A3A78' : NAVY2, CREAM); txt('TRY IT', bx + bw / 2, by + 35, 26, CREAM, 'center'); hit('try', bx, by, bw, 52, function () { say('DEMO: THE TRAINING ROOM IS NOT BUILT YET.'); }); }
    var n = it.kind === 'shelf' ? 0 : S.count[it.id];
    if (it.random) fit('NOT SOLD WHERE ROBLOX RESTRICTS PAID RANDOM ITEMS.', x + 26, y + ph - 20, 18, lw + 20, MUTE, 'left', { ow: 0 }); else if (n) txt('YOURS: ' + n, x + 26, y + ph - 22, 22, GREEN);
    var xx = pill(x + pw - 58, y + 10, 46, 44, ['#E03A4A', '#FF7A8A', '#FFC0C8', '#8A1E2A'], V.hover === 'px'); txt('X', x + pw - 35, xx + 33, 30, WHITE, 'center'); hit('px', x + pw - 62, y + 4, 56, 56, function () { V.panel = null; }); }
  function wrap(s, x, y, px, maxW, col, maxLines, plain) { var words = s.split(' '), ln = '', n = 0, o = plain ? { ow: 0 } : undefined; for (var i = 0; i < words.length; i++) { var tr = ln ? ln + ' ' + words[i] : words[i]; if (tw(tr, px) > maxW && ln) { txt(ln, x, y + n * (px + 2), px, col, 'left', o); ln = words[i]; n++; if (maxLines && n >= maxLines) return; } else ln = tr; } if (ln) txt(ln, x, y + n * (px + 2), px, col, 'left', o); }
  /* 289 DATA CONTRACT (fxkit/game/DATA-CONTRACT.md): what is bought goes to PLAYER.items (ids in the contract), never to PLAYER.treasury. Gem prices are paid from
     PLAYER.gems; a gem pack pays its gems to the counter; a shop fruit is the skill of the same id (PLAYER.skills.own) and REPLACES yours (PLAYER.loadout.fruit).
     No Robux are charged in this prototype (the toast says so). S.owned / S.count are this page's view of PLAYER.items, rebuilt by sync(). */
  var PROD = { reroll: ['reroll'], lock: ['lock'], roll: ['roll_fruit'], storage: ['fruit_slot'], potion: ['luck_x2_15m', 'luck_x2_60m', 'luck_x3_30m'], wind: ['wind'], k_ruby: ['key_ruby'], k_deep: ['key_deepsea'], k_kraken: ['key_kraken'] };
  var GIVES = { starter: { gems: 300, items: { lock: 1, 'look:sails:coral': 1 }, fruit: 'gulls' }, hoard: { gems: 3000, items: { key_kraken: 1, 'look:ships:2': 1 } } };   /* what a bundle holds (its lines) */
  function bag() { var P = window.PLAYER; if (!P) return {}; P.items = P.items || {}; return P.items; }
  function keyOf(it, opt) { opt = opt || 0; if (it.kind === 'pass') return 'pass:' + it.id; if (it.kind === 'once') return 'once:' + it.id; if (it.kind === 'shelf') return 'look:' + it.id + ':' + opt; if (it.kind === 'gems') return 'pack:' + it.id;
    if (it.kind === 'fruit') return 'fruit:' + it.fruit; if (PROD[it.id]) return PROD[it.id][Math.min(opt, PROD[it.id].length - 1)]; return 'boost:' + it.id + ':' + opt; }
  function sync() { var B = bag(); S.owned = {}; S.count = {}; ITEMS.forEach(function (it) { if (it.kind === 'sub') return;
      if (it.kind === 'shelf') { it.opt.forEach(function (o, i) { if (B[keyOf(it, i)]) S.owned[it.id + ':' + i] = 1; }); return; } if (it.kind === 'pass' || it.kind === 'once') { if (B[keyOf(it)]) S.owned[it.id] = 1; return; }
      var n = 0, seen = {}; (it.opt || [0]).forEach(function (o, i) { var k = keyOf(it, i); if (!seen[k]) { seen[k] = 1; n += +B[k] || 0; } }); if (n) S.count[it.id] = n; }); }
  function grant(key, n) { var B = bag(); B[key] = (+B[key] || 0) + n; }
  /* 310-C (307-B fault a): in the game a shop fruit is PLAYER.fruit by the DATA CONTRACT (the one fruit you hold, stars 1-5), as a rolled fruit is: none -> it is yours;
     the same fruit -> +1 star; another -> it REPLACES yours (the panel says so; storing is on the ROLLS page). Outside the game (no PLAYER.crew) the old skills.own path stays. */
  function gameP() { var P = window.PLAYER; return P && P.crew && P.crew.owned && P.fruit !== undefined ? P : null; }
  function giveFruit(id) { var P = gameP(); if (!P) { giveSkill(id, true); return; }
    if (P.fruit && P.fruit.id === id) P.fruit = { id: id, stars: Math.min(5, (P.fruit.stars | 0) + 1) }; else P.fruit = { id: id, stars: 1 };
    P.loadout = P.loadout || {}; P.loadout.fruit = id; MYFRUIT_ID = id; MYFRUIT = FRUIT_NAMES[id] || MYFRUIT; fruitLines(); try { P.changed('fruit'); } catch (e) { } }
  function giveSkill(id, equip) { var P = window.PLAYER; if (!P) return; P.skills = P.skills || {}; P.skills.own = P.skills.own || {}; var o = P.skills.own; o[id] = o[id] === undefined ? 0 : Math.min(5, o[id] + 1); if (equip) { P.loadout = P.loadout || {}; P.loadout.fruit = id; MYFRUIT_ID = id; MYFRUIT = FRUIT_NAMES[id] || MYFRUIT; fruitLines(); } }
  function payGems(n) { var P = window.PLAYER; if (!P) return true; if ((+P.gems || 0) < n) return false; P.gems -= n; try { P.changed('gems'); } catch (e) { } return true; }
  function gainGems(n) { var P = window.PLAYER; if (!P || !n) return; if (shellOn && window.SHELL && SHELL.coins) { try { SHELL.coins(640, 300, n, 'gems', fast ? { n: 1 } : { n: 12 }); return; } catch (e) { } } P.gems = (+P.gems || 0) + n; try { P.changed('gems'); } catch (e) { } }
  function buy(it, opt) { opt = opt || 0; if (blocked(it)) return; if (it.kind === 'sub') { say('DEMO: ROBLOX WOULD OPEN ITS OWN WINDOW HERE.'); return; }
    if (it.kind === 'shelf' ? S.owned[it.id + ':' + opt] : isOwned(it)) { say(it.kind === 'shelf' ? 'YOU OWN THIS LOOK.' : 'YOU OWN THIS.'); return; }
    var robux = curOf(it, opt) !== 'G', price = it.price[opt] !== undefined ? it.price[opt] : it.price[0], key = keyOf(it, opt), word;
    if (!robux && !payGems(price)) { say('NOT ENOUGH GEMS: GEM PACKS ARE ON THE GEMS TAB'); return; }
    if (it.kind === 'gems') { var first = !(+bag()[key]), n = it.gems * (first ? 2 : 1); grant(key, 1); gainGems(n); if (window.PLAYER && typeof PLAYER.gemsBought === 'number') PLAYER.gemsBought += n;   /* the BOUGHT bucket (state.js) */
      word = '+' + fmt(n) + ' GEMS' + (first ? ' (FIRST TIME x2)' : ''); }
    else if (it.kind === 'fruit') { word = it.fruit === MYFRUIT_ID ? it.name + ': +1 STAR' : !MYFRUIT_ID ? it.name + ' IS YOUR FRUIT' : it.name + ' REPLACES ' + MYFRUIT; grant(key, 1); giveFruit(it.fruit); }
    else if (it.kind === 'product') { grant(key, it.qty ? it.qty[opt] : 1); word = 'ADDED: ' + it.name + (it.qty ? ' x' + it.qty[opt] : it.opt && !Array.isArray(it.cur) ? ' ' + it.opt[opt] : ''); }
    else if (it.kind === 'shelf') { grant(key, 1); word = it.opt[opt] + ' UNLOCKED'; }
    else { grant(key, 1); var gv = GIVES[it.id]; if (gv) { for (var k in gv.items) grant(k, gv.items[k]); if (gv.fruit) giveSkill(gv.fruit, false); gainGems(gv.gems); if (gv.gems && window.PLAYER && typeof PLAYER.gemsBought === 'number') PLAYER.gemsBought += gv.gems; }
      if (it.id === 'pass' && window.PLAYER && PLAYER.pass) PLAYER.pass.premium = true; word = it.name + ' UNLOCKED'; }
    save(); say(robux ? word + '. DEMO: NO ROBUX CHARGED.' : word + '.'); }
  function say(s) { V.toast = { s: s, t0: V.t }; }
  function toast() { var T = V.toast; if (!T) return; var e = V.t - T.t0; if (e > 2600) { V.toast = null; return; } var w = tw(T.s, 24) + 44; g.globalAlpha = e > 2200 ? (2600 - e) / 400 : 1; plate(640 - w / 2, 532, w, 44, '#101836', '#7CFFB2'); txt(T.s, 640, 562, 24, '#7CFFB2', 'center', { ow: 0 }); g.globalAlpha = 1; }
  function save() { sync(); if (window.PLAYER) { try { PLAYER.changed && PLAYER.changed('items'); } catch (e) { } } }

  function frame(now) { var dt = V.last ? Math.min(64, now - V.last) : 16; V.last = now; V.t += dt; V.hits = []; try { grid(V.t); tabs(V.t); panel(V.t); toast(); } catch (e) { if (ERR.length < 20) ERR.push('frame ' + e.message); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; } requestAnimationFrame(frame); }
  function pos(ev) { var b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  function find(p) { for (var i = V.hits.length - 1; i >= 0; i--) { var h = V.hits[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
  /* open(stage, { cat, feat, item, odds, owned, region, noshell }): the store opens on any tab or straight on one product, from any page (the gem counter's "+" will open cat 'gems'). */
  function open(st, opts) { opts = opts || {};
    if (window.SHELL && SHELL.mount && !opts.noshell) { try { SHELL.routes.premium = SHELL.routes.premium || '../treasury/index.html'; SHELL.mount({ page: 'premium', stage: st, fit: true, body: true, title: 'STORE', persist: !opts.fresh }); host = SHELL.body; shellOn = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; st.appendChild(host); }
    cv = mk(W, H); cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated;touch-action:none'; host.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (opts.cat && CATS.some(function (c) { return c[0] === opts.cat; })) S.cat = opts.cat; if (opts.feat) V.feat = +opts.feat % FEAT.length; if (opts.gems !== undefined && opts.gems !== null && opts.gems !== '' && window.PLAYER) { PLAYER.gems = +opts.gems; PLAYER.changed('gems'); }
    var P0 = window.PLAYER || {}, mf = (P0.loadout && P0.loadout.fruit) || (P0.skills && P0.skills.loadout && P0.skills.loadout.FRUIT); if (gameP()) mf = P0.fruit ? P0.fruit.id : null;   /* 310-C: in the game YOUR fruit is PLAYER.fruit */
    if (mf && FRUIT_NAMES[mf]) { MYFRUIT_ID = mf; MYFRUIT = FRUIT_NAMES[mf]; fruitLines(); } else if (gameP()) { MYFRUIT_ID = null; MYFRUIT = 'NO FRUIT'; fruitLines(); }
    if (opts.owned) opts.owned.split(',').forEach(function (k) { var it = byId(k.split(':')[0]); if (it) grant(keyOf(it, +k.split(':')[1] || 0), 1); }); sync(); S.region = !!opts.region; bake(); bake2();
    cv.addEventListener('pointermove', function (ev) { var h = find(pos(ev)); V.hover = h ? h.id : null; cv.style.cursor = h && h.id !== 'shade' && h.id !== 'pbody' ? 'pointer' : 'default'; });
    cv.addEventListener('pointerleave', function () { V.hover = null; });
    cv.addEventListener('pointerup', function (ev) { var h = find(pos(ev)); if (h) { try { h.fn(); } catch (e) { ERR.push('click ' + h.id + ' ' + e.message); } } });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') V.panel = null; });
    if (opts.item) { var it = byId(opts.item); if (it) { S.cat = it.cat; V.panel = { it: it, t0: 0, opt: +opts.opt || 0, odds: !!opts.odds && !!it.random }; } }
    requestAnimationFrame(frame); }
  window.PAGE_TREASURY = { open: open, ITEMS: ITEMS, ODDS: ODDS, CATS: CATS, test: {
    state: function () { return { cat: S.cat, feat: FEAT[V.feat], tiles: items().map(function (i) { return i.id; }), owned: Object.keys(S.owned), count: S.count, region: !!S.region, panel: V.panel ? V.panel.it.id : null, odds: V.panel ? V.panel.odds : false, opt: V.panel ? V.panel.opt : 0, toast: V.toast ? V.toast.s : null, errors: ERR.concat(window.PEOPLE ? PEOPLE.errors : []) }; },
    rects: function () { var o = {}; V.hits.forEach(function (h) { o[h.id] = [h.x + h.w / 2, h.y + h.h / 2 + 60, h.w, h.h]; }); return o; },
    oddsSums: function () { var o = {}; for (var k in ODDS) { o[k] = ODDS[k].head.slice(1).map(function (h, i) { return Math.round(ODDS[k].rows.reduce(function (s, rw) { return s + rw[i + 1]; }, 0) * 1e4) / 1e4; }); } return o; },
    randomItems: function () { return ITEMS.filter(function (i) { return i.random; }).map(function (i) { return [i.id, i.random, !!ODDS[i.random]]; }); },
    get fast() { return fast; }, set fast(v) { fast = !!v; } } };
})();
