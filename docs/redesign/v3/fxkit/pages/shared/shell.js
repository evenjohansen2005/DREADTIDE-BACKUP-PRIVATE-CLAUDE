/* THE SHELL: the frame every page lives in (docs/pages/ORDER.md "1. Step zero"; understanding test U6).
   SHELL v2 (brief 281, ONE GAME, 2026-12-17): the same API as v1 (backup: shell.js.bak-281). What changed is listed in SHELL-NOTES.md section 0.
   Top strip (60 px): who you are, which page this is, the three counters; the "+" on the gems goes to the STORE.
   Bottom dock (76 px): FIGHT ARMORY SKILLS ROLLS FISHING and MORE. MORE opens the map of the six real pages that are not in the dock, plus SETTINGS.
   The page keeps the middle 1280 x 584. How to use it: SHELL-NOTES.md (two minutes).
   No libraries, no network: the pixel font is the file jersey25.woff2 beside this script. Everything here is a flat picture, a nine-slice frame or a
   stepped move, so Roblox can do all of it (ImageLabel + ScaleType Slice + ResampleMode Pixelated, tweens). */
(function () {
  'use strict';
  var W = 1280, H = 720, TOP = 60, BOT = 76, TABH = 84;      /* TABH: a tab's touch box. It stands 8 px above the dock so a 844 x 390 phone still gets 45 css px. */
  var me = document.currentScript, HERE = me && me.src ? me.src.replace(/[^\/]*$/, '') : new URL('.', location.href).href;
  if (!window.PLAYER) { (function () { var L = []; window.PLAYER = { name: 'PIRATE', level: 1, beli: 0, gems: 0, pearls: 0, on: function (f) { L.push(f); }, changed: function (w) { L.forEach(function (f) { try { f(w); } catch (e) { } }); } }; })(); }
  var P = window.PLAYER;

  /* ---------------------------------------------------------------- THE PAGES (one list: the dock, the drawer and the routes all read it) */
  /* tab: in the dock (in this order). more: a tile in the MORE map. old: a v1 page that is NOT in the game (no tab, no tile); it stays in the list
     so a lab page that mounts it, badges it or goes to it keeps working. Ids are the v1 ids on purpose (pages mount with them and look tabs up by them):
     'rerolls' is the ROLLS tab, 'premium' is the STORE, 'battlepass' the BATTLE PASS, 'leaderboard' the LEADERBOARDS. Friendlier names are in ALIAS. */
  var PAGES = [
    { id: 'fight', name: 'FIGHT', line: 'Beat the waves and the boss', tab: 1 },
    { id: 'armory', name: 'ARMORY', line: 'Your weapons', tab: 1 },
    { id: 'skills', name: 'SKILLS', line: 'Pick the moves for your fights', tab: 1 },
    { id: 'rerolls', name: 'ROLLS', line: 'Roll a new fruit', tab: 1 },
    { id: 'fishing', name: 'FISHING', line: 'Catch fish for doubloons and pearls', tab: 1 },
    { id: 'crew', name: 'CREW', line: 'Your mates on deck', more: 1 },
    { id: 'daily', name: 'DAILY', line: 'A gift every day', more: 1 },
    { id: 'battlepass', name: 'BATTLE PASS', line: 'Season prizes, tier by tier', more: 1 },
    { id: 'premium', name: 'STORE', line: 'Passes, boosts and looks', more: 1 },
    { id: 'leaderboard', name: 'LEADERBOARDS', line: 'See the top pirates', more: 1 },
    { id: 'guild', name: 'GUILD', line: 'Your guild and its boss', more: 1 },
    { id: 'settings', name: 'SETTINGS', line: 'Sound, music, codes, new game', popup: 1 },
    /* not in the game (owner 281: no home, jobs, train or rebirth). Kept for the lab pages only. */
    { id: 'train', name: 'TRAIN', line: '', old: 1 }, { id: 'upgrades', name: 'UPGRADES', line: '', old: 1 },
    { id: 'dungeon', name: 'DUNGEON', line: '', old: 1 }, { id: 'rebirth', name: 'REBIRTH', line: '', old: 1 },
    /* aside: the LAB plate in the map's header row. Shown only with ?dev=1 (brief 281: no lab in the game). */
    { id: 'lab', name: 'LAB', line: 'Toys to try. Not the game', aside: 1, old: 1 }
  ], BY = {}; PAGES.forEach(function (p) { BY[p.id] = p; });
  /* other names for the same page: the words on the screen, the folder names, and v1 ids whose place another page took (JOBS -> FISHING, HOME -> FIGHT, GEAR -> ARMORY) */
  var ALIAS = { rolls: 'rerolls', store: 'premium', treasury: 'premium', pass: 'battlepass', tidepass: 'battlepass', ranks: 'leaderboard', leaderboards: 'leaderboard', rankings: 'leaderboard',
    jobs: 'fishing', home: 'fight', gear: 'armory', weapons: 'armory', shop: 'premium' };   /* shop: the armory sends a player without gems to 'shop' and means the STORE */
  function canon(id) { return id && !BY[id] && ALIAS[id] ? ALIAS[id] : id; }

  /* ---------------------------------------------------------------- HAND-PIXELLED ICONS (16 x 16 maps; a dark line is added round each: 18 x 18, shown x3 = 54 px) */
  var PAL = { k: '#1A0E08', w: '#FFFFFF', c: '#FFF0C8', C: '#DDB878', y: '#FFD23A', Y: '#FFF4B0', o: '#E8901A', n: '#B06C30', N: '#6A3C18', r: '#FF3C50', R: '#B81A38', g: '#4BE07A', G: '#18A84C', h: '#C8FFD8',
    b: '#4CB4FF', B: '#1C64D8', a: '#A8F0FF', p: '#C878FF', P: '#7A30C8', s: '#E4ECF8', S: '#96A6C4', d: '#56627E', t: '#FFC89A', T: '#E09868', m: '#FF7CB4', M: '#D83C88' }, INK = '#140A06';
  var ICON = {
    home: ['................', '.......rr.......', '......rrrr......', '.....rrrrrr.....', '....rrrrrrrr....', '...rrrrrrrrrr...', '..rrRRRRRRRRrr..', '.rrRRRRRRRRRRrr.', '...cccccccccc...', '...cbbbccnnnc...', '...cbabccnnnc...', '...cbbbccnnnc...', '...ccccccnnyc...', '...ccccccnnnc...', '...CCCCCCnnnC...', '................'],
    fight: ['.s............s.', 'sss..........sss', '.sss........sSs.', '..sSs......sSs..', '...sSs....sSs...', '....sSs..sSs....', '.....sSssSs.....', '......sSSs......', '......sSSs......', '.....sSssSs.....', '.y..sSs..sSs..y.', '.yysSs....sSsyy.', '..yyy......yyy..', '..nyyy....yyyn..', '.nn..y....y..nn.', '.n............n.'],
    armory: ['.......ss.......', '.yyyyy.sS.yyyyy.', '.ybbbb.sS.bbbby.', '.ybbbb.sS.bbbby.', '.ybbbb.sS.bbbby.', '.ybbbb.sS.bbbby.', '.ybbBb.sS.bBbby.', '.yBByyyyyyyyBBy.', '.yBBBB.nn.BBBBy.', '..yBBB.nn.BBBy..', '..yBBB.yy.BBBy..', '...yBBBBBBBBy...', '....yBBBBBBy....', '.....yBBBBy.....', '......yyyy......', '................'],
    guild: ['................', '..nn............', '..nNrrrrrrr.....', '..nNrrrrrrrrrr..', '..nNrrwwwrrrrrr.', '..nNrwkwkwrrrrr.', '..nNrwwwwwrrrr..', '..nNrrwkwrrrrrr.', '..nNrrrrrrrrrr..', '..nNRRRRRRR.....', '..nN............', '..nN............', '..nN............', '..nN............', '.nnNN...........', '................'],
    jobs: ['................', '....ssssss......', '..ssssssssss....', '.sSSSSSssssss...', '.S.....SSnsss...', '........nnNSss..', '.......nnN.Sss..', '......nnN...Ss..', '.....nnN....Ss..', '....nnN......s..', '...nnN..........', '..nnN...........', '.nnN............', '.nN.............', '................', '................'],
    rerolls: ['................', '..wwwwwwwwwwww..', '.wwwwwwwwwwwwww.', '.wwrrwwwwwwrrww.', '.wwrrwwwwwwrrww.', '.wwwwwwwwwwwwww.', '.wwwwwwwwwwwwww.', '.wwwwwwrrwwwwww.', '.wwwwwwrrwwwwww.', '.wwwwwwwwwwwwww.', '.wwwwwwwwwwwwww.', '.wwrrwwwwwwrrww.', '.wwrrwwwwwwrrww.', '.sssssssssssssS.', '..SSSSSSSSSSSS..', '................'],
    train: ['................', '................', '..bb........bb..', '.babb......babb.', '.babb......babb.', '.bbbb......bbbb.', 'sbbbbssssssbbbbs', 'SbbbbSSSSSSbbbbS', '.bbbb......bbbb.', '.bBBb......bBBb.', '.BBBB......BBBB.', '..BB........BB..', '................', '................', '................', '................'],
    more: ['................', '.CC..........CC.', '.cccccccccccccc.', '.ccccccccccrcrc.', '.cNcNcccccccrcc.', '.cccccNccccrcrc.', '.ccccccNccccccc.', '.ccggcccNcNcccc.', '.cggggccccccNcc.', '.cgGGgccbbbcccc.', '.ccggccbbbbbccc.', '.cccccccbbbcccc.', '.cccccccccccccc.', '.CC..........CC.', '................', '................'],
    fishing: ['................', '................', '................', '......bbbb......', '....bbbbbbbb..b.', '..bbbbbbbbbbb.bb', '.bbwkbbbbbbbbbbb', '.bbkkbbBbbbbbbb.', '.bbbbbbBbbbbbbbb', '..aaaaaaaaaab.bb', '....aaaaaaaa..b.', '......aaa.......', '................', '................', '................', '................'],
    upgrades: ['.......gg.......', '......ghgg......', '.....ghgggg.....', '....ghgggggg....', '...ghgggggggg...', '..ghgggggggggg..', '.gggggggggggggg.', '.GGGGghggggGGGG.', '.....ghgggg.....', '.....ghgggg.....', '.....ghgggg.....', '.....GGGGGG.....', '................', '.....gggggg.....', '.....GGGGGG.....', '................'],
    daily: ['................', '...s......s.....', '..rSrrrrrrSrrr..', '.rrSrrrrrrSrrrr.', '.rrrrrrrrrrrrrr.', '.wwwwwwwwwwwwww.', '.wwwwwwyywwwwww.', '.wwwwwwyywwwwww.', '.wwyyyyyyyyyyww.', '.wwwyyyyyyyywww.', '.wwwwyyyyyywwww.', '.wwwwyyyyyywwww.', '.wwwyyywwyyywww.', '.wwwwwwwwwwwwww.', '.ssssssssssssss.', '................'],
    gear: ['................', '................', '.....yyyyyy.....', '....yYYyyyyy....', '...yYyyyyyyyy...', '...yyyyyyyyyy...', '...yyyyyyyyyy...', '...rrrrrrrrrr...', '...RRRRRRRRRR...', 'yyyyyyyyyyyyyyyy', 'oyyYYYyyyyyyyyyo', '.oooooooooooooo.', '................', '................', '................', '................'],
    skills: ['................', '..CCCCCCCCCCCC..', '.CccccccccccccC.', '.CCCCCCCCCCCCCC.', '..cccccccpccc...', '..ccccccppccc...', '..cccccpppccc...', '..ccccppppppc...', '..cccppppppcc...', '..ccccccpppcc...', '..cccccppcccc...', '..ccccppccccc...', '.CCCCCCCCCCCCCC.', '.CccccccccccccC.', '..CCCCCCCCCCCC..', '................'],
    crew: ['................', '..rrrrr.........', '.rrrrrrr..bbbbb.', '.rrwrrwr.bbbbbbb', '.rrrrrrr.bbwbbwb', 'rrttttt..bbbbbbb', 'r.tktkt..ttttt.b', '..ttttt..tktkt.b', '..tTTTt..ttttt..', '...ttt...tTTTt..', '.ggggggg..ttt...', 'ggggggggyyyyyyy.', 'gggggggyyyyyyyyy', 'gggggggyyyyyyyyy', '................', '................'],
    shop: ['................', '.rrwwrrwwrrwwrr.', '.rrwwrrwwrrwwrr.', '.rrwwrrwwrrwwrr.', '.RRssRRssRRssRR.', '..R..s..R..s.R..', '..n..........n..', '..n.yy..gg...n..', '..n.yy.gggg..n..', '..nnnnnnnnnnnn..', '..nNNNNNNNNNNn..', '..nnnnnnnnnnnn..', '..nNNNNNNNNNNn..', '..nnnnnnnnnnnn..', '................', '................'],
    dungeon: ['................', '....wwwwwwww....', '...wwwwwwwwww...', '..wwwwwwwwwwww..', '..wwwwwwwwwwww..', '..wkkkwwwwkkkw..', '..wkrkwwwwkrkw..', '..wwkkwwwwkkww..', '..wwwwwkkwwwww..', '...wwwwkkwwww...', '....wwwwwwww....', '....wkwkwkws....', '....wkwkwkws....', '.....ssssss.....', '................', '................'],
    rebirth: ['................', '.....aaaaaa..a..', '...aaaaaaaaaaa..', '..aaa.....aaaa..', '.aaa.....aaaaa..', '.aa......aaaaa..', '.aa.............', '.aa..........mm.', '.mm..........mm.', '.............mm.', '..mmmmm......mm.', '..mmmmm.....mmm.', '..mmmm.....mmm..', '..mmmmmmmmmmm...', '..m..mmmmmm.....', '................'],
    leaderboard: ['................', '..yyyyyyyyyyyy..', '.y.yYyyyyyyoy.y.', '.y.yYyyyyyyoy.y.', '.y.yYyyyyyyoy.y.', '..yyYyyyyyyoyy..', '...yYyyyyyyoy...', '....yYyyyyoy....', '.....yyyyyy.....', '.......yo.......', '.......yo.......', '.....yyyyoo.....', '....nnnnnnnn....', '....nNNNNNNn....', '................', '................'],
    battlepass: ['................', '................', '.pppppppppppppp.', '.ppppppyypppppP.', '.ppppppyypppppP.', '..ppyyyyyyyypP..', '..pppyyyyyyppP..', '.pppppyyyypppPP.', '.ppppyyyyyyppPP.', '..pppyyppyyppP..', '..ppppppppppPP..', '.PPPPPPPPPPPPPP.', '................', '................', '................', '................'],
    premium: ['................', '...nnnnnnnnnn...', '..nnnnnnnnnnnn..', '.nnyNNNNNNNNynn.', '.nnyNNNNNNNNynn.', '.yyyyyyyyyyyyyy.', '.nnnnnnsssnnnnn.', '.nnnnnnsdsnnnnn.', '.nnnnnnsssnnnnn.', '.nnynnnnnnnnynn.', '.nnynnnnnnnnynn.', '.NNyNNNNNNNNyNN.', '.NNNNNNNNNNNNNN.', '................', '................', '................'],
    settings: ['................', '......ssss......', '..ss..ssss..ss..', '.ssss.ssss.ssss.', '.ssssssssssssss.', '..ssssSSSSssss..', '...ssSSddSSss...', '.sssSSd..dSSsss.', '.sssSSd..dSSsss.', '...ssSSddSSss...', '..ssssSSSSssss..', '.SsssssssssssSS.', '.SSSs.SSSS.sSSS.', '..SS..SSSS..SS..', '......SSSS......', '................'],
    coin: ['...yyyyyy...', '..yYYYYyyo..', '.yYyyyyyyoo.', '.yYyyooyyyo.', '.yYyoyyyyyo.', '.yYyoyyyyyo.', '.yYyyooyyyo.', '.yyyyyyyyoo.', '..yyyyyyoo..', '...oooooo...'],
    gem: ['...mmmmmm...', '..mwwmmmMM..', '.mwwmmmmmMM.', '.mmmmmmmMMM.', '..mmmmmmMM..', '..mmmmmMMM..', '...mmmmMM...', '....mmMM....', '.....mM.....', '............'],
    pearl: ['....ssss....', '...swwsss...', '..swwsssaS..', '..swssssaS..', '..ssssssaS..', '..sssssaaS..', '..ssssaaSS..', '...saaaSS...', '....SSSS....', '............'],
    lab: ['................', '.....kkkkkk.....', '.....cssssc.....', '......s..s......', '......s..s......', '......s..s......', '.....s....s.....', '....s..w...s....', '...s.......ss...', '..sggggggggggs..', '.sggwgggggGggGs.', '.sggggghgggggGs.', '.sgggggggggGgGs.', '.sGgggGggggGGGs.', '..ssssssssssss..', '................'],
    lock: ['....ssss....', '...ss..ss...', '...s....s...', '...s....s...', '..yyyyyyyy..', '..yYyyyyyy..', '..yyykkyyy..', '..yyykkyyy..', '..yyyyyyyo..', '..oooooooo..']
  };
  var warn = [], icCache = {};
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function icon(name, grey) {
    var key = name + (grey ? '~' : ''); if (icCache[key]) return icCache[key];
    var m = ICON[name] || ICON.more, h = m.length, w = m[0].length, c = cv(w + 2, h + 2), x = c.getContext('2d'), X, Y;
    function at(a, b) { if (b < 0 || b >= h || a < 0 || a >= w) return '.'; return m[b].charAt(a) || '.'; }
    m.forEach(function (r, i) { if (r.length !== w) warn.push(name + ' row ' + i + ' is ' + r.length); });
    for (Y = -1; Y <= h; Y++) for (X = -1; X <= w; X++) { var ch = at(X, Y);
      if (ch !== '.') { var col = PAL[ch] || '#F0F'; if (grey) { var n = parseInt(col.slice(1), 16), l = Math.round((((n >> 16) & 255) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .55 + 38); col = 'rgb(' + Math.round(l * .86) + ',' + Math.round(l * .92) + ',' + Math.round(l * 1.12) + ')'; } x.fillStyle = col; x.fillRect(X + 1, Y + 1, 1, 1); }
      else if (at(X - 1, Y) !== '.' || at(X + 1, Y) !== '.' || at(X, Y - 1) !== '.' || at(X, Y + 1) !== '.') { x.fillStyle = INK; x.fillRect(X + 1, Y + 1, 1, 1); } }
    return (icCache[key] = c);
  }
  function iconEl(name, k, grey) { var s = icon(name, grey), c = cv(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); c.className = 'sh-ic'; c.style.width = s.width * k + 'px'; c.style.height = s.height * k + 'px'; return c; }

  /* ---------------------------------------------------------------- FRAMES AND WOOD (the same recipe as sea/ui.js, so plates match the fishing page) */
  function frame(o) {
    var n = 16, c = cv(n, n), x = c.getContext('2d'), ring = [], X, Y, i, lip = o.lip === undefined ? 2 : o.lip;
    function inside(a, b) { return a >= 0 && b >= 0 && a < n && b < n && Math.min(a, n - 1 - a) + Math.min(b, n - 1 - b) >= 2; }
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) ring[Y * n + X] = inside(X, Y) ? 99 : -1;
    for (i = 0; i < 3; i++) for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) if (ring[Y * n + X] === 99 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var a = X + d[0], b = Y + d[1]; return !inside(a, b) ? i === 0 : ring[b * n + a] === i - 1; })) ring[Y * n + X] = i;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var r = ring[Y * n + X]; if (r < 0) continue; var t = o.trim ? 2 : 1;
      x.fillStyle = r === 0 ? o.line : (o.trim && r === 1) ? o.trim : (Y === t) ? o.hi : (Y >= n - t - lip) ? o.lo : o.face; x.fillRect(X, Y, 1, 1); }
    return 'url(' + c.toDataURL() + ')';
  }
  function hsh(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  /* planks seen from the front. hArt art pixels tall (x4 on the stage). edge: 'rope' | 'brass' | 'plain', on the side that meets the page (top of the dock, bottom of the strip). */
  function wood(hArt, o) {
    var w = 320, c = cv(w, hArt), x = c.getContext('2d'), X, p, e = o.edge === 'plain' ? 1 : 3, n = o.planks, ph = (hArt - e) / n, cols = o.dark ? ['#5E3C22', '#54341C', '#5A3920', '#4E3019'] : ['#8A5A30', '#7C4F29', '#86562E', '#744A26'];
    var hi = o.dark ? '#76502C' : '#A8733E', lo = o.dark ? '#2C1A0C' : '#4A2C14', grain = o.dark ? '#46290F' : '#6A4222', nail = o.dark ? '#180C04' : '#2A1808';
    for (p = 0; p < n; p++) { var y0 = Math.round((o.flip ? 0 : e) + p * ph), y1 = Math.round((o.flip ? 0 : e) + (p + 1) * ph), hh = y1 - y0;
      x.fillStyle = cols[(p + (o.seed || 0)) % 4]; x.fillRect(0, y0, w, hh); x.fillStyle = hi; x.fillRect(0, y0, w, 1); x.fillStyle = lo; x.fillRect(0, y1 - 1, w, 1);
      for (X = 0; X < w; X++) if (hsh(X, p + 31) > .9) { x.fillStyle = grain; x.fillRect(X, y0 + 2 + Math.floor(hsh(X, p + 9) * (hh - 4)), 3 + Math.floor(hsh(X, p + 5) * 9), 1); }
      for (X = Math.floor(hsh(p, 77) * 60); X < w; X += 70 + Math.floor(hsh(X, p + 3) * 30)) { x.fillStyle = lo; x.fillRect(X, y0, 1, hh); x.fillStyle = nail; x.fillRect(X + 3, y0 + 2, 2, 2); x.fillRect(X - 4, y0 + 2, 2, 2); } }
    var ey = o.flip ? hArt - e : 0;
    if (o.edge === 'rope') for (X = 0; X < w; X++) { x.fillStyle = (X % 4 < 2) ? '#E8D2A0' : '#B89860'; x.fillRect(X, ey, 1, 2); if (X % 4 === 0) { x.fillStyle = '#8A7040'; x.fillRect(X, ey, 1, 1); } x.fillStyle = '#4A3414'; x.fillRect(X, ey + 2, 1, 1); }
    else if (o.edge === 'brass') { x.fillStyle = '#FFE27A'; x.fillRect(0, ey, w, 1); x.fillStyle = '#E8A020'; x.fillRect(0, ey + 1, w, 1); x.fillStyle = '#5A3404'; x.fillRect(0, ey + 2, w, 1); for (X = 12; X < w; X += 40) { x.fillStyle = '#FFF4B0'; x.fillRect(X, ey, 2, 1); x.fillStyle = '#8A5A0A'; x.fillRect(X, ey + 1, 2, 1); } }
    else { x.fillStyle = lo; x.fillRect(0, o.flip ? hArt - 1 : 0, w, 1); }
    return 'url(' + c.toDataURL() + ')';
  }
  function coinFrames() { var out = [], i, X, Y, TAU = Math.PI * 2; for (i = 0; i < 16; i++) { var c = cv(13, 13), x = c.getContext('2d'), a = i / 16 * TAU, hw = Math.max(1, Math.round(Math.abs(Math.cos(a)) * 5)), side = Math.cos(a) < 0;
      for (Y = -5; Y <= 5; Y++) { var half = Math.max(hw > 1 ? 1 : 0, Math.round(hw * Math.sqrt(1 - Y * Y / 30.25))); for (X = -half - 1; X <= half + 1; X++) { var edge = Math.abs(X) > half, rim = Math.abs(X) === half || Math.abs(Y) === 5;
          x.fillStyle = edge ? '#5A3404' : rim ? '#C8821A' : (X < 0 && Y < -1) ? '#FFF0A8' : (hw >= 4 && Math.abs(X) <= 1 && Math.abs(Y) <= 2) ? (side ? '#E09A1E' : '#C8821A') : '#FFC83A'; x.fillRect(X + 6, Y + 6, 1, 1); } }
      var q = Math.max(1, Math.round(hw * .5)); x.fillStyle = '#5A3404'; x.fillRect(6 - q, 0, q * 2 + 1, 1); x.fillRect(6 - q, 12, q * 2 + 1, 1); out.push(c); } return out; }
  function wipeArt() { var w = 368, h = 180, c = cv(w, h), x = c.getContext('2d'), Y, s = icon('dungeon');
    for (Y = 0; Y < h; Y++) { var z = Math.abs(((Y + 6) % 24) - 12), j = Math.round(z * 1.1) + (hsh(Y >> 2, 5) > .7 ? 2 : 0); x.fillStyle = '#05070F'; x.fillRect(j, Y, w - 2 * j, 1); x.fillStyle = '#FFC440'; x.fillRect(j, Y, 2, 1); x.fillRect(w - j - 2, Y, 2, 1); }
    x.imageSmoothingEnabled = false; x.drawImage(s, w / 2 - 27, h / 2 - 30, 54, 54); return c; }

  /* ---------------------------------------------------------------- STYLE */
  var OUT = function (c, n) { n = n || 3; return [n + 'px 0 ' + c, '-' + n + 'px 0 ' + c, '0 ' + n + 'px ' + c, '0 -' + n + 'px ' + c, n + 'px ' + n + 'px ' + c, '-' + n + 'px ' + n + 'px ' + c, n + 'px -' + n + 'px ' + c, '-' + n + 'px -' + n + 'px ' + c].join(','); };
  var CSS = [
    "@font-face{font-family:'Jersey 25';font-style:normal;font-weight:400;font-display:block;src:url('" + HERE + "jersey25.woff2') format('woff2')}",
    ".sh{position:absolute;left:0;top:0;width:1280px;height:720px;z-index:9000;pointer-events:none;overflow:hidden;font:400 28px/1 'Jersey 25',sans-serif;letter-spacing:1px;color:#F4F8FF;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}",
    ".sh *{box-sizing:border-box}.sh canvas{image-rendering:pixelated;display:block;flex:none}",
    ".sh-fit canvas,.sh-fit img{image-rendering:pixelated}",
    ".sh-body{position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden}",
    ".sh-pl{border:3px solid transparent;border-image:var(--sh-plate) 6 fill / 18px;image-rendering:pixelated}",
    /* top strip */
    ".sh-top{position:absolute;left:0;top:0;width:1280px;height:60px;pointer-events:auto;background:var(--sh-wood-top) 0 0 / 1280px 60px;image-rendering:pixelated}",
    ".sh-clear .sh-top{background:none;pointer-events:none}.sh-clear .sh-c{pointer-events:auto}.sh-tapc .sh-c{cursor:pointer}",   /* v2: the gem + still takes the tap on a page with a clear top */
    ".sh-notop .sh-top{display:none}", ".sh-nowho .sh-who{display:none}",   /* P2: mount({ who:false }): no name plate (fishing: the captain sits exactly there) */ /* top:'none': a page that keeps its own top plates (fishing) gets only the bottom bar */
    ".sh-who{position:absolute;left:10px;top:5px;height:44px;padding:0 6px 3px 14px;display:flex;align-items:center;gap:10px;white-space:nowrap}",
    ".sh-who i{font-style:normal;height:28px;padding:0 8px;background:#FFC440;color:#3A1A02;font-size:24px;line-height:26px}",
    ".sh-title{position:absolute;left:340px;width:600px;top:2px;height:50px;text-align:center;font-size:44px;line-height:50px;letter-spacing:3px;color:#FFE27A;text-shadow:" + OUT('#2A1206', 4) + ";white-space:nowrap}",
    ".sh-cnt{position:absolute;right:10px;top:5px;display:flex;gap:8px}",
    ".sh-c{height:44px;min-width:112px;padding:0 12px 3px 4px;display:flex;align-items:center;gap:4px;transform-origin:50% 50%}",
    ".sh-c span{flex:1;text-align:right;font-size:30px;line-height:30px}.sh-c[data-k=beli]{min-width:150px}.sh-c[data-k=gems]{min-width:150px;padding-right:5px;cursor:pointer}",
    /* v2: the "+" on the gems = the way to the STORE (the usual Roblox place). The whole gem plate takes the tap. */
    ".sh-plus{flex:none;width:30px;height:30px;margin-left:4px;border:3px solid transparent;border-image:var(--sh-buy) 6 fill / 12px;image-rendering:pixelated;color:#06381A;font-size:34px;line-height:20px;text-align:center;letter-spacing:0}.sh-c[data-k=gems]:active .sh-plus{transform:translateY(2px)}",
    ".sh-c[data-k=beli] span{color:#FFE27A}.sh-c[data-k=gems] span{color:#FFB0D8}.sh-c[data-k=pearls] span{color:#CFF4FF}",
    ".sh-c.sh-bump{animation:shbump .2s steps(4)}@keyframes shbump{0%{transform:scale(1.18)}100%{transform:scale(1)}}",
    /* dock */
    ".sh-dock{position:absolute;left:0;top:644px;width:1280px;height:76px;pointer-events:auto;background:var(--sh-wood-dock) 0 0 / 1280px 76px;image-rendering:pixelated}",
    ".sh-tabs{position:absolute;left:8px;top:-8px;width:1264px;height:84px;display:flex;gap:8px}",
    ".sh-tab{position:relative;width:204px;height:84px;cursor:pointer}",
    ".sh-tf{position:absolute;left:0;right:0;bottom:4px;height:64px;display:flex;align-items:center;justify-content:center;gap:8px;transition:transform .08s steps(2)}",
    ".sh-tab:active .sh-tf{transform:translateY(3px)}",
    ".sh-tf span{white-space:nowrap}",
    ".sh-bdg{position:absolute;right:2px;top:6px;min-width:30px;height:30px;padding:0 6px;background:#FF3C6E;color:#fff;border:3px solid #1A0612;font:400 26px/22px 'Jersey 25',sans-serif;text-align:center;transform:scale(0);transition:transform .16s steps(4);z-index:3;letter-spacing:0}",
    ".sh-bdg.on{transform:scale(1)}",
    /* look B (chosen): navy plates like the fishing buttons, icon beside a big label, dark wood, rope. Lit = gold plate that stands up. */
    ".sh-vB .sh-tf{border:3px solid transparent;border-image:var(--sh-plate) 6 fill / 18px;padding-bottom:3px}.sh-vB .sh-tf span{font-size:30px;color:#D8E2F8}",
    ".sh-vB .sh-tab.lit .sh-tf{height:78px;border-image-source:var(--sh-cast);padding-bottom:6px}.sh-vB .sh-tab.lit .sh-tf span{color:#3A1A02;font-size:32px}",
    /* look A: icon over a small label straight on light wood. Lit = gold plate. */
    ".sh-vA .sh-tf{flex-direction:column;gap:0;height:80px;bottom:0;padding-top:0}.sh-vA .sh-tf span{font-size:22px;line-height:20px;color:#FFE6B8;text-shadow:" + OUT('#2A1206', 2) + "}",
    ".sh-vA .sh-tab.lit .sh-tf{border:3px solid transparent;border-image:var(--sh-cast) 6 fill / 18px}.sh-vA .sh-tab.lit .sh-tf span{color:#3A1A02;text-shadow:none}.sh-vA .sh-tab.lit .sh-ic{margin-top:-8px}",
    /* look C: carved into dark wood under a brass rail, posts between the tabs. Lit = a lighter wooden sign with a gold bar. */
    ".sh-vC .sh-tf span{font-size:30px;color:#E8CFA0;text-shadow:" + OUT('#1E0E04', 3) + "}.sh-vC .sh-tab:before{content:'';position:absolute;left:-6px;top:20px;width:4px;height:64px;background:#2C1A0C;border-left:1px solid #76502C}.sh-vC .sh-tab:first-child:before{display:none}",
    ".sh-vC .sh-tab.lit .sh-tf{height:76px;border:3px solid transparent;border-image:var(--sh-sign) 6 fill / 18px;padding-bottom:6px}.sh-vC .sh-tab.lit .sh-tf span{color:#FFE27A;font-size:32px}.sh-vC .sh-tab.lit .sh-tf:after{content:'';position:absolute;left:18px;right:18px;bottom:-1px;height:6px;background:#FFC440;border:2px solid #3A1A02;border-width:2px 2px 0}",
    /* the drawer: the map of all pages */
    ".sh-drawer{position:absolute;left:0;top:60px;width:1280px;height:584px;pointer-events:auto;background:#0A0F24;transform:translateY(600px);visibility:hidden;transition:transform .2s steps(5),visibility 0s .2s}",
    ".sh-drawer.on{transform:none;visibility:visible;transition:transform .2s steps(5)}",
    ".sh-dh{position:absolute;left:28px;top:6px;height:44px;font-size:36px;line-height:44px;color:#FFE27A;letter-spacing:2px}.sh-dh small{font-size:24px;color:#A9BBDB;margin-left:16px;letter-spacing:1px}",
    ".sh-x{position:absolute;right:26px;top:4px;width:48px;height:48px;border:3px solid transparent;border-image:var(--sh-red) 6 fill / 18px;font-size:34px;line-height:36px;text-align:center;cursor:pointer;color:#fff;image-rendering:pixelated}",
    /* v2: six real pages, three by two, big enough to read from the sofa. Icon x6 beside the name, the one line under both. */
    ".sh-grid{position:absolute;left:28px;top:62px;width:1224px;display:grid;grid-template-columns:repeat(3,396px);gap:16px 18px}",
    ".sh-tile{position:relative;height:244px;padding:22px 16px 0 22px;cursor:pointer;border:3px solid transparent;border-image:var(--sh-plate) 6 fill / 18px;image-rendering:pixelated}",
    ".sh-tile:active{transform:translateY(3px)}",
    ".sh-tile .sh-ic{position:absolute;left:22px;top:44px}.sh-tile b{display:block;position:absolute;left:146px;right:8px;top:74px;font-weight:400;font-size:44px;line-height:48px;color:#FFE27A;white-space:nowrap;letter-spacing:1px}.sh-tile em{display:block;position:absolute;left:24px;right:16px;top:176px;font-style:normal;font-size:28px;line-height:30px;color:#C9D6F0;letter-spacing:.5px;white-space:nowrap}",
    ".sh-tag{position:absolute;right:10px;top:10px;font-size:24px;line-height:24px;text-align:center;letter-spacing:1px;white-space:nowrap}",
    ".sh-tag u{text-decoration:none;display:inline-block;padding:1px 8px 3px}",
    ".sh-tile.here{border-image-source:var(--sh-cast)}.sh-tile.here b{color:#3A1A02}.sh-tile.here em{color:#5A3404}.sh-tile.here .sh-tag u{background:#3A1A02;color:#FFE27A}",
    ".sh-tile.coming,.sh-tile.locked{border-image-source:var(--sh-off)}.sh-tile.coming b,.sh-tile.locked b{color:#B4C0DC}.sh-tile.coming em,.sh-tile.locked em{color:#8E9CBC}",
    ".sh-tile.coming .sh-tag u{border:3px solid transparent;border-image:var(--sh-sign) 6 fill / 12px;color:#FFE6B8;transform:rotate(-4deg);padding:0 6px 2px}",
    ".sh-tile.locked .sh-tag{color:#FFD9A0;display:flex;flex-direction:column;align-items:center}.sh-tile.locked .sh-tag .sh-ic{margin:0 0 1px}",
    ".sh-tile.open .sh-tag u{color:#7CF29A}",
    ".sh-tile.next:after{content:'';position:absolute;left:-7px;top:-7px;right:-7px;bottom:-7px;border:4px solid #FFE27A;animation:shnext .8s steps(2) infinite;pointer-events:none}@keyframes shnext{50%{border-color:#FF9A1F;left:-10px;top:-10px;right:-10px;bottom:-10px}}",
    ".sh-tile.next .sh-tag u{background:#FFC440;color:#3A1A02;border:3px solid #3A1A02;font-size:26px;line-height:22px;padding:0 8px 3px}",
    ".sh-tile .sh-bdg{right:-8px;top:-10px;left:auto}",
    /* the LAB plate in the map's header row: green bottle, a dashed rope edge so it reads 'not one of the game pages' */
    ".sh-aside{position:absolute;right:86px;top:2px;height:50px;padding:0 14px 3px 6px;display:flex;align-items:center;gap:8px;cursor:pointer;border:3px solid transparent;border-image:var(--sh-sign) 6 fill / 18px;image-rendering:pixelated;white-space:nowrap}",
    ".sh-aside b{font-weight:400;font-size:30px;line-height:30px;color:#B6FFC8}.sh-aside em{font-style:normal;font-size:22px;line-height:22px;color:#FFE6B8}",
    ".sh-aside.sh-gear{border-image-source:var(--sh-plate)}.sh-aside.sh-gear b{color:#D8E2F8}.sh-aside.sh-lab{right:300px}.sh-aside.here{border-image-source:var(--sh-cast)}.sh-aside.here b{color:#3A1A02}.sh-aside.here em{color:#5A3404}.sh-aside:active{transform:translateY(3px)}",
    /* signs, settings, wipe, coins */
    ".sh-sign{position:absolute;left:50%;top:572px;transform:translate(-50%,40px);opacity:0;padding:4px 22px 8px;border:3px solid transparent;border-image:var(--sh-sign) 6 fill / 18px;font-size:30px;line-height:32px;color:#FFF0C8;white-space:nowrap;text-shadow:0 3px #2A1206;transition:transform .14s steps(3),opacity .14s steps(3);image-rendering:pixelated;z-index:6}",
    ".sh-sign.on{transform:translate(-50%,0);opacity:1}.sh-sign:before,.sh-sign:after{content:'';position:absolute;top:-22px;width:4px;height:14px;background:#E8D2A0;border:solid #4A3414;border-width:0 2px}.sh-sign:before{left:28px}.sh-sign:after{right:28px}",
    ".sh-scrim{position:absolute;left:0;top:0;width:1280px;height:720px;background:rgba(5,7,15,.72);pointer-events:auto;display:none;z-index:7}.sh-scrim.on{display:block}",
    ".sh-set{position:absolute;left:330px;top:128px;width:620px;height:456px;padding:8px 26px;border:3px solid transparent;border-image:var(--sh-plate) 6 fill / 24px;image-rendering:pixelated}",
    ".sh-set h3{margin:0 0 8px;font-weight:400;font-size:44px;line-height:48px;color:#FFE27A;letter-spacing:2px}",
    ".sh-row{display:flex;align-items:center;height:68px;font-size:32px;gap:12px}.sh-row span{flex:1}",
    ".sh-btn{min-width:150px;height:54px;padding:0 14px 5px;display:flex;align-items:center;justify-content:center;border:3px solid transparent;border-image:var(--sh-buy) 6 fill / 18px;cursor:pointer;font-size:32px;color:#06381A;white-space:nowrap}.sh-btn.off{border-image-source:var(--sh-off);color:#A9BBDB}.sh-btn.gold{border-image-source:var(--sh-cast);color:#3A1A02}.sh-btn.red{border-image-source:var(--sh-red);color:#fff;min-width:190px}",
    ".sh-set input{flex:1;min-width:0;height:54px;background:#060B1C;border:3px solid #46527E;color:#fff;font:400 32px 'Jersey 25',sans-serif;letter-spacing:2px;padding:0 12px 4px;outline:none;text-transform:uppercase;border-radius:0}",
    ".sh-msg{height:30px;font-size:26px;color:#FF8AA4}",
    ".sh-wipe{position:absolute;left:-1480px;top:0;width:1472px;height:720px;z-index:20}.sh-fx{position:absolute;left:0;top:0;width:1280px;height:720px;z-index:15}.sh-fx canvas{position:absolute;left:0;top:0;will-change:transform}"
  ].join('\n');

  /* ---------------------------------------------------------------- STATE */
  var SHELL = window.SHELL = { safe: { top: TOP, bottom: BOT, left: 0, right: 0, width: W, height: H - TOP - BOT }, pages: PAGES, icons: ICON };
  /* ONE route table: EVERY page of the game. Each is read relative to SHELL.base (default: the folder of this script, pages/shared/).
     To bundle: change SHELL.base or the entries. upgrades and lab are v1 pages outside the game (reachable from lab pages only). */
  SHELL.routes = { fight: '../fight/lab/slice2/index.html?chest=2', armory: '../armory/index.html', skills: '../skills/index.html', rerolls: '../rolls/index.html', fishing: '../../sea/out/index.html?full=1',
    crew: '../crew/index.html', daily: '../daily/index.html', battlepass: '../pass/index.html', premium: '../treasury/index.html', leaderboard: '../ranks/index.html', guild: '../guild/index.html',
    upgrades: '../upgrades/index.html', lab: '../lab/index.html' };
  /* A page whose index.html is not on disk yet (2026-12-17: other helpers are building them). Its tab is there and answers with a sign instead of a 404.
     DELETE the entry the day the page lands (the P1 robot fails when this list and the disk disagree). */
  SHELL.soon = {};   /* e.g. { rerolls: 'ROLLS IS BEING BUILT' }. Empty since 2026-12-17 03:40 UTC: armory/ and rolls/ both landed. */
  /* two address flags, both sticky for the tab (sessionStorage) and switched off again with =0:
     ?dev=1  -> SHELL.dev: pages show their test buttons only when this is true (also: class sh-dev on <html>, so CSS can do it: html:not(.sh-dev) .my-test{display:none});
     ?game=1 -> SHELL.game: THE GAME. Every page carries the one save (persist is forced on, whatever the page passed to mount). A bundle may set window.SHELL_GAME = true instead. */
  function flag(name) { var m = new RegExp('[?&]' + name + '=([01])(&|$)').exec(location.search), v = null; try { if (m) sessionStorage.setItem('shell_' + name, m[1]); v = sessionStorage.getItem('shell_' + name); } catch (e) { } return m ? m[1] === '1' : v === '1'; }
  SHELL.dev = flag('dev'); SHELL.game = flag('game') || window.SHELL_GAME === true; SHELL.version = 2; SHELL.alias = ALIAS;
  try { document.documentElement.classList.toggle('sh-dev', SHELL.dev); document.documentElement.classList.toggle('sh-game', SHELL.game); } catch (e) { }
  SHELL.base = HERE;
  /* brief 312-A: POINTERS, the one rule table that badges the dock from PLAYER (a free roll, a new weapon, an affordable upgrade, today's gift). Only in THE GAME. */
  if (!window.POINTERS) { try { var ptr = document.createElement('script'); ptr.src = HERE + 'pointers.js'; (document.head || document.documentElement).appendChild(ptr); } catch (e) { } }
  /* A page that is not open yet returns {text, have, need}. INVENTED placeholders (the real game has no page locks in its data): change them here. */
  SHELL.locks = {
    dungeon: function (p) { return (p.bossesBeaten || 0) >= 6 ? null : { text: 'BEAT 6 BOSSES', have: p.bossesBeaten || 0, need: 6 }; },
    rebirth: function (p) { return (p.level || 0) >= 30 ? null : { text: 'REACH LEVEL 30', have: p.level || 0, need: 30 }; }
  };
  SHELL.sfx = { tap: HERE + '../../../sfx/final/ui_tap.webm', coin: HERE + '../../../sfx/final/ding.webm' };
  var root = null, stage = null, cur = null, look = 'B', nextRule = null, badges = {}, el = {}, shown = {}, pend = { beli: 0, gems: 0, pearls: 0 }, KINDS = ['beli', 'gems', 'pearls'], KICON = { beli: 'coin', gems: 'gem', pearls: 'pearl' };
  var T = { noNav: false, navs: [], fast: false, lastSign: '', signs: 0 }, fly = [], raf = 0, signT = 0, hooked = false, coinF = null, opts = {}, persistOn = false, noSave = false;
  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function fmt(n) { n = Math.floor(+n || 0); var neg = n < 0 ? '-' : ''; n = Math.abs(n); if (n < 10000) return neg + n; var u = ['K', 'M', 'B', 'T', 'Qa', 'Qi'], i = -1; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; } return neg + (n >= 100 ? Math.floor(n) : n >= 10 ? Math.floor(n * 10) / 10 : Math.floor(n * 100) / 100) + u[i]; }
  SHELL.fmt = fmt;
  function snd(k, vol) { try { if (P.settings && P.settings.sound === false) return; var a = new Audio(SHELL.sfx[k]); a.volume = vol || .5; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } }
  function lockOf(p) { var f = SHELL.locks[p.id]; try { return f ? f(P) : null; } catch (e) { return null; } }
  function statusOf(p) { if (p.id === cur) return 'here'; if (lockOf(p)) return 'locked'; if (p.popup || (SHELL.routes[p.id] && !SHELL.soon[p.id])) return 'open'; return 'coming'; }
  /* the page this address IS, by the route table (so a page that mounts with another page's id, or a v1 id, still lights its own tile) */
  function whereAmI() { var hit = null, here = location.pathname.replace(/\/$/, '/index.html'); Object.keys(SHELL.routes).forEach(function (k) { try { if (BY[k] && new URL(SHELL.routes[k], new URL(SHELL.base, location.href)).pathname === here) hit = k; } catch (e) { } }); return hit; }
  function nextId() { var id = null; try { id = canon(nextRule ? nextRule(P, SHELL) : null); } catch (e) { } return id && BY[id] && id !== cur && !lockOf(BY[id]) ? id : null; }

  /* ---------------------------------------------------------------- MOUNT */
  SHELL.mount = function (o) {
    o = opts = o || {}; if (root) root.remove(); if (el.body) { el.body.remove(); }
    stage = o.stage || document.getElementById('stage');
    if (!stage) { stage = mk('div', '', document.body); stage.id = 'stage'; stage.style.cssText = 'position:absolute;left:50%;top:50%;width:1280px;height:720px;overflow:hidden'; if (o.fit === undefined) o.fit = true; document.documentElement.style.height = document.body.style.height = '100%'; document.body.style.margin = '0'; document.body.style.overflow = 'hidden'; if (!document.body.style.background) document.body.style.background = '#05070F'; }
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    if (!document.getElementById('sh-css')) { var st = mk('style', '', document.head); st.id = 'sh-css'; st.textContent = CSS; }
    look = o.look || (/[?&]shell=([ABC])/.exec(location.search) || [])[1] || 'B'; if (o.next !== undefined) nextRule = o.next; if (o.base) SHELL.base = o.base; if (o.routes) Object.keys(o.routes).forEach(function (k) { SHELL.routes[canon(k)] = o.routes[k]; });
    cur = whereAmI() || canon(o.page) || null;
    P.settings = P.settings || { music: true, sound: true, askRebirth: true, rollAway: 'OFF' };
    persistOn = !!o.persist || SHELL.game; if (persistOn) load();
    el = {};
    if (o.body) { el.body = mk('div', 'sh-body'); stage.insertBefore(el.body, stage.firstChild); } SHELL.body = el.body || null;
    root = mk('div', 'sh sh-v' + look + (o.top === 'clear' ? ' sh-clear' : o.top === 'none' ? ' sh-notop' : '') + (o.who === false ? ' sh-nowho' : ''), stage); SHELL.el = root;
    var v = root.style, dark = look !== 'A', edge = look === 'C' ? 'brass' : 'rope';
    v.setProperty('--sh-plate', frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
    v.setProperty('--sh-cast', frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
    v.setProperty('--sh-off', frame({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 2 }));
    v.setProperty('--sh-sign', frame({ line: '#2A1808', trim: '#C08A4C', hi: '#A8733E', face: '#7C4F29', lo: '#5A3618' }));
    v.setProperty('--sh-buy', frame({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }));
    v.setProperty('--sh-red', frame({ line: '#3A0612', trim: '#FFFFFF', hi: '#FF8AA4', face: '#FF3C6E', lo: '#B81A44', lip: 3 }));
    v.setProperty('--sh-wood-dock', wood(19, { planks: 2, dark: dark, edge: edge }));
    v.setProperty('--sh-wood-top', wood(15, { planks: 2, dark: dark, edge: edge, flip: 1, seed: 2 }));
    /* top strip */
    el.top = mk('div', 'sh-top', root);
    el.who = mk('div', 'sh-who sh-pl', el.top); el.name = mk('span', '', el.who); el.lv = mk('i', '', el.who);
    el.title = mk('div', 'sh-title', el.top);
    el.cnt = mk('div', 'sh-cnt', el.top); el.c = {}; el.n = {};
    KINDS.forEach(function (k) { var c = mk('div', 'sh-c sh-pl', el.cnt); c.setAttribute('data-k', k); c.title = k === 'beli' ? 'DOUBLOONS' : k.toUpperCase(); c.appendChild(iconEl(KICON[k], 3)); el.n[k] = mk('span', '', c); el.c[k] = c; shown[k] = (+P[k] || 0) - pend[k]; });
    el.plus = mk('div', 'sh-plus', el.c.gems, '+'); el.plus.setAttribute('data-p', 'store-plus'); /* P2: a page may take a tap on a counter: mount({ onCounter: function (kind) { ...; return true; } }) (fishing: the pearls open the pearl shop). Unhandled gems = STORE. */
    KINDS.forEach(function (k) { el.c[k].addEventListener('click', function () { var done = false; if (opts.onCounter) { try { done = !!opts.onCounter(k); } catch (e) { } } if (!done && k === 'gems') SHELL.go('premium'); }); }); if (o.onCounter) root.classList.add('sh-tapc');   /* v2: gems "+" = STORE */
    /* dock */
    el.dock = mk('div', 'sh-dock', root); el.tabs = mk('div', 'sh-tabs', el.dock); el.tab = {};
    PAGES.filter(function (p) { return p.tab; }).concat([{ id: 'more', name: 'MORE' }]).forEach(function (p) {
      var t = mk('div', 'sh-tab', el.tabs), f = mk('div', 'sh-tf', t); t.setAttribute('data-p', p.id); f.appendChild(iconEl(p.id, 3)); mk('span', '', f, p.name); t._b = mk('b', 'sh-bdg', t);
      t.addEventListener('click', function () { if (p.id === 'more') SHELL.more(); else SHELL.go(p.id); }); el.tab[p.id] = t; });
    /* drawer */
    el.drawer = mk('div', 'sh-drawer', root); mk('div', 'sh-dh', el.drawer, 'WHERE TO, CAPTAIN?');
    mk('div', 'sh-x', el.drawer, 'X').addEventListener('click', function () { SHELL.more(false); }); el.grid = mk('div', 'sh-grid', el.drawer);
    el.sign = mk('div', 'sh-sign', root);
    el.scrim = mk('div', 'sh-scrim', root); el.scrim.addEventListener('click', function (e) { if (e.target === el.scrim) SHELL.settings(false); });
    el.fx = mk('div', 'sh-fx', root);
    el.wipe = wipeArt(); el.wipe.className = 'sh-wipe'; root.appendChild(el.wipe);
    if (!hooked) { hooked = true; P.on(function () { if (root) refresh(); if (persistOn) save(); });
      window.addEventListener('pagehide', function () { if (persistOn) save(); });   /* v2: a page that changed the player without PLAYER.changed() still keeps it */
      window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root) { if (el.scrim.classList.contains('on')) SHELL.settings(false); else SHELL.more(false); } });
      window.addEventListener('pageshow', function (e) { if (e.persisted && root) wipeSet(-1480, 0); });
      window.addEventListener('resize', function () { if (opts.fit) fit(); }); }
    if (o.fit) fit();
    refresh(true); arrive();
    if (window.POINTERS) { try { POINTERS.run(); } catch (e) { } }   /* brief 312-A: the dock badges from PLAYER (pointers.js) */
    return SHELL;
  };
  /* the stage is scaled by whole numbers when it fits (art pixels stay square), else by the largest fit */
  /* owner 293: EVERY page fills the window as the fight and fishing do (the scale may be a fraction; it used to snap down to a whole number, which left 1x pages in a big
     window). The art stays sharp: canvases and pictures inside a fitted stage are scaled without smoothing (.sh-fit). */
  function fit() { var s = Math.min(innerWidth / W, innerHeight / H), k = s; if (stage.classList) stage.classList.add('sh-fit'); stage.style.left = '50%'; stage.style.top = '50%'; stage.style.transformOrigin = '50% 50%'; stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; SHELL.scale = k; }
  SHELL.fit = function (st) { if (st) stage = st; opts.fit = true; fit(); };

  /* ---------------------------------------------------------------- DRAW */
  function refresh(hard) {
    if (!root) return;
    el.name.textContent = String(P.name || 'PIRATE').toUpperCase(); el.lv.textContent = 'LV ' + (P.level || 1);
    el.title.textContent = opts.title || (BY[cur] ? BY[cur].name : '');
    KINDS.forEach(function (k) { var tg = (+P[k] || 0) - pend[k]; if (hard || T.fast) shown[k] = tg; if (shown[k] !== tg) kick(); el.n[k].textContent = fmt(shown[k]); });
    var litTab = el.drawer.classList.contains('on') ? 'more' : BY[cur] && BY[cur].tab ? cur : BY[cur] ? 'more' : null, moreN = 0;   /* one tab is lit: MORE while its map is open or when the page lives inside it */
    Object.keys(el.tab).forEach(function (id) { el.tab[id].classList.toggle('lit', id === litTab); });
    Object.keys(badges).forEach(function (id) { if (!(BY[id] && BY[id].tab) && id !== cur) moreN += badges[id]; });
    Object.keys(el.tab).forEach(function (id) { var n = id === 'more' ? moreN : (id === cur ? 0 : badges[id] || 0), b = el.tab[id]._b; if (n) b.textContent = n > 99 ? '99' : n; b.classList.toggle('on', !!n); });
    drawGrid();
  }
  SHELL.refresh = function () { refresh(); };
  function drawGrid() {
    var nx = nextId(); el.grid.textContent = ''; el.tile = {};
    (el.asides || []).forEach(function (a) { a.remove(); }); el.asides = []; el.aside = null;
    /* the header row, beside the X: SETTINGS (a pop-up, so a small plate, not a page tile) and, with ?dev=1 only, the LAB */
    PAGES.forEach(function (p) {
      if (!(p.popup || (p.aside && SHELL.dev))) return;
      var a = mk('div', 'sh-aside ' + (p.popup ? 'sh-gear ' : 'sh-lab ') + statusOf(p), el.drawer); a.setAttribute('data-p', p.id); a.appendChild(iconEl(p.id, 2)); mk('b', '', a, p.name); if (!p.popup) mk('em', '', a, p.line);
      a.addEventListener('click', function () { SHELL.go(p.id); }); el.tile[p.id] = a; el.asides.push(a); if (p.aside) el.aside = a; });
    PAGES.forEach(function (p) {
      if (!p.more) return;
      var s = statusOf(p), l = s === 'locked' ? lockOf(p) : null, t = mk('div', 'sh-tile ' + s + (p.id === nx ? ' next' : ''), el.grid), tag; t.setAttribute('data-p', p.id);
      t.appendChild(iconEl(p.id, 6, s === 'coming' || s === 'locked')); tag = mk('div', 'sh-tag', t);
      if (p.id === nx) mk('u', '', tag, 'NEXT');
      else if (s === 'here') mk('u', '', tag, 'YOU ARE HERE');
      else if (s === 'coming') mk('u', '', tag, 'COMING');
      else if (s === 'locked') { tag.appendChild(iconEl('lock', 3)); mk('span', '', tag, l.have + ' / ' + l.need); }
      mk('b', '', t, p.name); mk('em', '', t, s === 'locked' ? 'Opens when you ' + l.text.toLowerCase() : p.line);
      var b = mk('b', 'sh-bdg', t), n = p.id === cur ? 0 : badges[p.id] || 0; b.style.cssText = 'display:block;margin:0;color:#fff;font-size:26px;line-height:22px;width:auto;height:30px;top:-10px;right:-8px;left:auto;position:absolute'; if (n) { b.textContent = n; b.classList.add('on'); }
      t.addEventListener('click', function () { SHELL.go(p.id); }); el.tile[p.id] = t;
      var nm = t.querySelector('b'), fs = 44; while (fs > 34 && nm.scrollWidth > nm.clientWidth) { fs -= 2; nm.style.fontSize = fs + 'px'; } });   /* a long name (LEADERBOARDS) steps down until it is whole */
  }

  /* ---------------------------------------------------------------- THE API */
  SHELL.setPage = function (id, title) { cur = canon(id); opts.title = title; refresh(); };
  SHELL.next = function (fn) { nextRule = fn || null; refresh(); };
  SHELL.page = function () { return cur; };   /* brief 312-A: pointers.js asks which page is open (it is SEEN while he is on it) */
  SHELL.badge = function (page, n) { page = canon(page); n = Math.max(0, Math.floor(+n || 0)); if (n) badges[page] = n; else delete badges[page]; refresh(); return SHELL; };
  SHELL.more = function (on) { if (!root) return; var now = el.drawer.classList.contains('on'); if (on === undefined) on = !now; if (on === now) return; snd('tap', .4); if (on) drawGrid(); el.drawer.classList.toggle('on', !!on); refresh(); overlay(); };
  SHELL.sign = function (text, ms) { if (!root) return; T.lastSign = text; T.signs++; el.sign.textContent = text; el.sign.classList.add('on'); clearTimeout(signT); signT = setTimeout(function () { el.sign.classList.remove('on'); }, ms || 1700); };
  SHELL.url = function (id) { var r = SHELL.routes[canon(id)]; return r ? new URL(r, new URL(SHELL.base, location.href)).href : null; };
  /* the address a navigation really uses: the sticky flags ride along, so they survive where sessionStorage is not allowed */
  function carry(u) { ['game', 'dev'].forEach(function (k) { if (SHELL[k] && !new RegExp('[?&]' + k + '=').test(u)) { var h = u.split('#'); h[0] += (h[0].indexOf('?') < 0 ? '?' : '&') + k + '=1'; u = h.join('#'); } }); return u; }
  function leave(u) { if (persistOn) save(); try { sessionStorage.setItem('shellWipe', String(Date.now())); } catch (e) { } location.href = u; }
  SHELL.go = function (id) {
    id = canon(id); var p = BY[id]; if (!p || !root) return 'unknown'; snd('tap', .5);
    if (p.popup) { SHELL.more(false); SHELL.settings(true); return 'popup'; }
    if (id === cur) { SHELL.more(false); return 'here'; }
    var l = lockOf(p); if (l) { SHELL.sign(p.name + ' OPENS WHEN YOU ' + l.text + '  (' + l.have + ' OF ' + l.need + ')', 2400); return 'locked'; }
    if (SHELL.soon[id]) { SHELL.more(false); SHELL.sign(SHELL.soon[id] === true ? p.name + ' IS BEING BUILT' : SHELL.soon[id]); return 'coming'; }
    var u = SHELL.url(id); if (!u) { SHELL.sign(p.name + ' IS COMING SOON'); return 'coming'; }
    u = carry(u); T.navs.push(u); if (opts.onLeave) { try { opts.onLeave(id); } catch (e) { } }
    wipe(function () { if (T.noNav) { SHELL.more(false); arrive(true); return; } leave(u); });
    return 'go';
  };
  /* SHELL.goTo(url): the same wipe to an address that is not a page id (a LAB toy). url is read relative to the calling page. */
  SHELL.goTo = function (url) { if (!root) return 'unknown'; snd('tap', .5); var u = new URL(url, location.href).href; T.navs.push(u);
    wipe(function () { if (T.noNav) { SHELL.more(false); arrive(true); return; } leave(u); }); return 'go'; };
  /* the pirate wipe: a torn black flag with the skull crosses the stage in 7 steps (Roblox: one ImageLabel, a stepped position tween) */
  function wipeSet(x, ms) { el.wipe.style.transition = ms ? 'left ' + ms + 'ms steps(7)' : 'none'; if (!ms) { void el.wipe.offsetWidth; } el.wipe.style.left = x + 'px'; }
  function wipe(then) { var ms = T.fast ? 1 : 260; wipeSet(-1480, 0); void el.wipe.offsetWidth; wipeSet(-96, ms); setTimeout(then, ms + 60); }
  function arrive(force) { var t = 0; try { t = +sessionStorage.getItem('shellWipe') || 0; sessionStorage.removeItem('shellWipe'); } catch (e) { } if (!force && !(t && Date.now() - t < 4000)) return; wipeSet(-96, 0); void el.wipe.offsetWidth; setTimeout(function () { wipeSet(1290, T.fast ? 1 : 300); }, 30); }

  /* SETTINGS is a pop-up, never a page (owner, 2026-12-11): music, sound, the roll-away rarity, a code box, and NEW GAME (v2; two taps, the second within 3 s) */
  SHELL.settings = function (on) {
    if (!root) return; if (!on) { el.scrim.classList.remove('on'); el.scrim.textContent = ''; overlay(); return; }
    var S = P.settings, box = mk('div', 'sh-set'), RA = ['OFF', 'COMMON', 'UNCOMMON', 'RARE']; el.scrim.textContent = ''; el.scrim.appendChild(box); mk('h3', '', box, 'SETTINGS');
    mk('div', 'sh-x', box, 'X').addEventListener('click', function () { SHELL.settings(false); });
    function tog(label, key) { var r = mk('div', 'sh-row', box); mk('span', '', r, label); var b = mk('div', 'sh-btn', r); b.setAttribute('data-s', key); function d() { b.textContent = S[key] ? 'ON' : 'OFF'; b.classList.toggle('off', !S[key]); } d(); b.addEventListener('click', function () { S[key] = !S[key]; d(); snd('tap', .5); P.changed('settings'); }); }
    tog('MUSIC', 'music'); tog('SOUND', 'sound');
    var r = mk('div', 'sh-row', box); mk('span', '', r, 'ROLL AWAY RARITY'); var rb = mk('div', 'sh-btn gold', r, S.rollAway); rb.setAttribute('data-s', 'rollAway'); rb.addEventListener('click', function () { S.rollAway = RA[(RA.indexOf(S.rollAway) + 1) % RA.length]; rb.textContent = S.rollAway; snd('tap', .5); P.changed('settings'); });
    var c = mk('div', 'sh-row', box), inp = mk('input', '', c), go = mk('div', 'sh-btn gold', c, 'USE CODE'), msg = mk('div', 'sh-msg', box); go.setAttribute('data-s', 'code'); inp.placeholder = 'CODE'; inp.maxLength = 16; ['keydown', 'keyup', 'keypress'].forEach(function (n) { inp.addEventListener(n, function (e) { if (e.key !== 'Escape') e.stopPropagation(); }); });   /* P2: typing a code never reaches the page's own keys (the fight has many) */
    go.addEventListener('click', function () { var code = inp.value.trim().toUpperCase(); if (opts.onCode) { msg.textContent = opts.onCode(code) || ''; } else msg.textContent = code ? 'NO SUCH CODE: ' + code : 'TYPE A CODE FIRST'; });
    var ng = mk('div', 'sh-row', box), ngT = 0, armed = false; mk('span', '', ng, 'START OVER'); var nb = mk('div', 'sh-btn red', ng, 'NEW GAME'); nb.setAttribute('data-s', 'newgame');
    nb.addEventListener('click', function () { snd('tap', .5); if (!armed) { armed = true; nb.textContent = 'SURE? TAP AGAIN'; clearTimeout(ngT); ngT = setTimeout(function () { armed = false; nb.textContent = 'NEW GAME'; }, 3000); return; } clearTimeout(ngT); SHELL.newGame(); });
    el.scrim.classList.add('on'); overlay();
  };
  /* P2: mount({ onOverlay: function (open) {} }) is told when the MORE map or Settings opens or closes (the fight pauses under them and lifts the shell above its HUD) */
  var ovWas = false; function overlay() { var on = !!(root && (el.drawer.classList.contains('on') || el.scrim.classList.contains('on'))); if (on === ovWas) return; ovWas = on; if (opts.onOverlay) { try { opts.onOverlay(on); } catch (e) { } } }
  /* NEW GAME: the save is dropped (both stores) and the page loads again, so state.js hands out the fresh player. In THE GAME you land on the fight. */
  SHELL.newGame = function () { SHELL.forget(); noSave = true; var u = (SHELL.game && SHELL.url('fight') && !SHELL.soon.fight) ? carry(SHELL.url('fight')) : location.href; T.navs.push(u); T.newGames = (T.newGames || 0) + 1;
    if (T.noNav) { SHELL.settings(false); noSave = false; return 'new'; } if (u === location.href) location.reload(); else location.href = u; return 'new'; };

  /* SHELL.coins(fromX, fromY, amount, kind, opt): coins fly from a stage point to the counter, which counts up as they land.
     kind: 'beli' (default) | 'gems' | 'pearls'. It ADDS the amount to PLAYER[kind] at once (so nothing is lost if the page closes mid-flight) and
     calls PLAYER.changed(kind); pass opt {add:false} when the page has added it already. Returns a Promise for the last landing. */
  SHELL.coins = function (fx, fy, amount, kind, o) {
    kind = KINDS.indexOf(kind) >= 0 ? kind : 'beli'; o = o || {}; amount = +amount || 0;   /* 'beli' = the DOUBLOONS (PLAYER.beli is PLAYER.doubloons under its old name; 'doubloons' lands here too) */
    if (!root) { if (o.add !== false) { P[kind] = (+P[kind] || 0) + amount; P.changed(kind); } return Promise.resolve(); }
    var n = o.n || Math.max(3, Math.min(14, Math.round(4 + Math.log(Math.max(1, Math.abs(amount))) * 1.1))), per = amount / n, k;
    if (o.add !== false) { pend[kind] += amount; P[kind] = (+P[kind] || 0) + amount; P.changed(kind); } else per = 0;
    if (T.fast) { pend[kind] -= per * n; refresh(); return Promise.resolve(); }
    if (!coinF) coinF = coinFrames();
    var tr = el.c[kind], to = [tr.offsetLeft + el.cnt.offsetLeft + 24, el.cnt.offsetTop + 22], now = performance.now();
    return new Promise(function (res) { var left = n;
      for (k = 0; k < n; k++) { var a = Math.random() * 6.283, d = (.35 + Math.random() * .65) * (o.spread || 110), c = cv(13, 13), p1 = [fx + Math.cos(a) * d, fy + Math.sin(a) * d * .8 - 30];
        c.style.width = c.style.height = '39px'; if (kind !== 'beli') c.getContext('2d').drawImage(icon(KICON[kind]), 0, 0); el.fx.appendChild(c);
        fly.push({ c: c, kind: kind, per: per, t0: now + k * 24, out: 300, ms: 560 * (.85 + Math.random() * .35) + Math.random() * 160, p0: [fx, fy], p1: p1, p2: [(p1[0] + to[0]) / 2 + (Math.random() * 180 - 90), Math.min(p1[1], to[1]) - 40 - Math.random() * 120], p3: to, f0: Math.floor(Math.random() * 16), fps: 22 + Math.random() * 12, last: -1,
          done: function () { if (--left === 0) res(); } }); }
      kick(); });
  };
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0; var busy = false, i;
    for (i = fly.length - 1; i >= 0; i--) { var q = fly[i], t = now - q.t0, x, y, s = 1;
      if (t < 0) { q.c.style.opacity = 0; busy = true; continue; } q.c.style.opacity = 1;
      if (t < q.out) { var e = 1 - Math.pow(1 - t / q.out, 5); x = q.p0[0] + (q.p1[0] - q.p0[0]) * e; y = q.p0[1] + (q.p1[1] - q.p0[1]) * e; s = .5 + .6 * e; }
      else { var e2 = Math.min(1, (t - q.out) / q.ms); e2 = e2 * e2; var u = 1 - e2; x = u * u * q.p1[0] + 2 * u * e2 * q.p2[0] + e2 * e2 * q.p3[0]; y = u * u * q.p1[1] + 2 * u * e2 * q.p2[1] + e2 * e2 * q.p3[1]; s = 1.1 - .45 * e2;
        if (e2 >= 1) { q.c.remove(); fly.splice(i, 1); pend[q.kind] -= q.per; if (Math.abs(pend[q.kind]) < 1e-6) pend[q.kind] = 0; shown[q.kind] = (+P[q.kind] || 0) - pend[q.kind]; el.n[q.kind].textContent = fmt(shown[q.kind]); var c = el.c[q.kind]; c.classList.remove('sh-bump'); void c.offsetWidth; c.classList.add('sh-bump'); if (!q.per || Math.random() < .5) snd('coin', .18); q.done(); continue; } }
      if (q.kind === 'beli') { var f = (q.f0 + Math.floor(t / 1000 * q.fps)) % 16; if (f !== q.last) { q.last = f; var g = q.c.getContext('2d'); g.clearRect(0, 0, 13, 13); g.drawImage(coinF[f], 0, 0); } }
      q.c.style.transform = 'translate(' + (Math.round(x) - 19) + 'px,' + (Math.round(y) - 19) + 'px) scale(' + s.toFixed(2) + ')'; busy = true; }
    KINDS.forEach(function (k) { if (fly.some(function (q) { return q.kind === k; })) return; var tg = (+P[k] || 0) - pend[k], d = tg - shown[k]; if (!d) return; var st = d * .22; if (Math.abs(d) < 1) st = d; else if (Math.abs(st) < 1) st = d > 0 ? 1 : -1; shown[k] = Math.abs(d) <= 1 ? tg : shown[k] + st; if (Math.abs(tg - shown[k]) < .5) shown[k] = tg; el.n[k].textContent = fmt(shown[k]); busy = true; });
    if (busy) raf = requestAnimationFrame(tick);
  }

  /* ONE SAVE (v2). On when mount({persist:true}) or in THE GAME (SHELL.game). It is written to sessionStorage (this tab) AND localStorage (so a reload, a closed
     tab or tomorrow keeps it); where neither is allowed (a sandboxed frame) it rides in window.name, which survives a navigation inside the same frame.
     The newest of the three wins on load. A save written for another PLAYER.saveVersion (state.js) is dropped, not half-loaded. SHELL.forget() / NEW GAME clears all three. */
  var KEY = 'shellPlayer', NAMEKEY = 'shellPlayer:';
  function store(n) { try { return window[n]; } catch (e) { return null; } }
  function save() { if (noSave) return; try { var o = {}, ok = 0, s; Object.keys(P).forEach(function (k) { if (typeof P[k] !== 'function') o[k] = P[k]; }); o._t = Date.now(); s = JSON.stringify(o);
      ['sessionStorage', 'localStorage'].forEach(function (n) { try { store(n).setItem(KEY, s); ok++; } catch (e) { } });
      if (!ok) window.name = NAMEKEY + s; T.saves = (T.saves || 0) + 1; } catch (e) { } }
  function readSave() { var best = null, from = '';
    function take(o, n) { if (o && typeof o === 'object' && (o.saveVersion || 0) === (P.saveVersion || 0) && (!best || (o._t || 0) > (best._t || 0))) { best = o; from = n; } }
    ['sessionStorage', 'localStorage'].forEach(function (n) { try { take(JSON.parse(store(n).getItem(KEY) || 'null'), n); } catch (e) { } });
    try { if (String(window.name).indexOf(NAMEKEY) === 0) take(JSON.parse(window.name.slice(NAMEKEY.length)), 'window.name'); } catch (e) { }
    T.loadedFrom = from; return best; }
  function load() { var o = readSave(); if (o) Object.keys(o).forEach(function (k) { if (k !== '_t') P[k] = o[k]; }); }
  SHELL.forget = function () { ['sessionStorage', 'localStorage'].forEach(function (n) { try { store(n).removeItem(KEY); } catch (e) { } }); try { if (String(window.name).indexOf(NAMEKEY) === 0) window.name = ''; } catch (e) { } };
  SHELL.save = function () { save(); };   /* a page may ask for a save now (it is also saved on every PLAYER.changed(), on leaving through the shell and on pagehide) */

  /* ---------------------------------------------------------------- TEST HOOKS (for check.js robots) */
  T.state = function () { var r = function (e) { var b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
    return { page: cur, look: look, version: 2, dev: SHELL.dev, game: SHELL.game, persist: persistOn, loadedFrom: T.loadedFrom || '', saves: T.saves || 0, more: PAGES.filter(function (p) { return p.more; }).map(function (p) { return p.id; }), dockTabs: Object.keys(el.tab), plus: !!(el.plus && el.plus.isConnected), drawer: el.drawer.classList.contains('on'), settings: el.scrim.classList.contains('on'), lit: Object.keys(el.tab).filter(function (k) { return el.tab[k].classList.contains('lit'); }),
      shown: { beli: shown.beli, gems: shown.gems, pearls: shown.pearls }, text: { beli: el.n.beli.textContent, gems: el.n.gems.textContent, pearls: el.n.pearls.textContent, name: el.name.textContent, lv: el.lv.textContent, title: el.title.textContent },
      flying: fly.length, badges: JSON.parse(JSON.stringify(badges)), next: nextId(), sign: el.sign.classList.contains('on') ? el.sign.textContent : '', lastSign: T.lastSign, navs: T.navs.slice(),
      tiles: PAGES.map(function (p) { return p.id + ':' + statusOf(p); }), tabs: Object.keys(el.tab).map(function (k) { var b = r(el.tab[k]); b.id = k; b.badge = el.tab[k]._b.classList.contains('on') ? el.tab[k]._b.textContent : ''; return b; }), dock: r(el.dock), top: r(el.top), iconWarnings: warn.slice() }; };
  T.status = function (id) { id = canon(id); return BY[id] ? statusOf(BY[id]) : null; };
  T.tab = function (id) { return el.tab[canon(id)]; }; T.tile = function (id) { return el.tile[canon(id)]; };
  T.icon = icon; T.frame = frame; T.wood = wood;
  SHELL.test = T;
})();
