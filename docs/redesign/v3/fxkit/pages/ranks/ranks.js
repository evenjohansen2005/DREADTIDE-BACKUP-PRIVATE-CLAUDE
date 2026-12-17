/* RANKS: the leaderboard page (pages/ranks, brief 271 JOB A, 2026-12-17, Fable helper).
   One canvas, 1280 x 584 (the shell's body box). A dusk sea runs behind everything; on the left THE PODIUM: the top three as full in-game
   captains (shared/people.js, varied looks + gear, each holding a rare weapon) on three stacks of cargo; on the right the list (rank 4 to 100)
   with a face in a brass porthole per row; YOUR ROW is pinned at the bottom, always ("#100+" outside the top 100, with the honest gap).
   ALL DATA IS MOCK (made-up Roblox-style names, seeded numbers): see NOTES.md.
   window.PAGE_RANKS = { open(stage, opts), BOARDS, test: { state(), rects(), set(o), fast, errors } } */
(function () {
  'use strict';
  var W = 1280, H = 584, R = Math.round, INK = '#0A1226', CREAM = '#FFF4D0', GOLD = '#FFD23C', NAVY = '#141C3A', NAVY2 = '#1C2850', BRASS = '#E0A040', BRASS_D = '#8A5A1E', MUTE = '#9FB0D8';
  var RN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL'], RK = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical'];
  var RC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63'];
  var MEDAL = [['#FFD23C', '#FFF2A0', '#A86A10'], ['#D4DEEA', '#FFFFFF', '#66728A'], ['#E08A4A', '#FFC08A', '#7A3E1A']];
  var TABH = 56, SY = 56, LX = 512, LW = 756, LY = 104, LB = 500, RH = 66, PY = 514, PH = 66;

  /* ---------------- the boards. mean = what the number means (shown on the sign under the podium). KNOBS: every number is mock. ---------------- */
  var BOARDS = [
    { id: 'deep', name: 'DEEPEST', mean: 'THE DEEPEST STAGE REACHED IN THE DEEP (ENDLESS)', unit: 'STAGE', more: 'STAGES', pre: 1, all: [1840, 410, 312], week: [960, 205, 141], acc: '#19D3C5' },
    { id: 'drop', name: 'RAREST DROP', mean: 'THE RAREST WEAPON PULLED FROM A CHEST: MORE LUCK = RARER', unit: 'LUCK', all: [4800000, 52000, 3100], week: [610000, 9400, 3100], acc: '#FF2E63' },
    { id: 'hit', name: 'BIGGEST HIT', mean: 'THE DAMAGE OF ONE SINGLE HIT, THE BIGGEST EVER LANDED', unit: 'DAMAGE', more: 'DAMAGE', all: [48213900, 2104000, 861400], week: [31870000, 1420000, 861400], acc: '#FF8A2A' },
    { id: 'bounty', name: 'BOUNTY', mean: 'TOTAL POWER: WEAPON + SKILLS + CREW', unit: 'POWER', more: 'POWER', all: [9642000, 1180000, 412800], week: [1210000, 96000, 38200], acc: '#FFD23C' },
    { id: 'boss', name: 'BOSS HUNTER', mean: 'BOSSES BEATEN', unit: 'BOSSES', more: 'BOSSES', all: [38900, 5120, 612], week: [1412, 236, 41], acc: '#FF5A4A' },
    { id: 'catch', name: 'BIGGEST CATCH', mean: 'THE HEAVIEST FISH EVER LANDED', unit: 'KG', more: 'KG', post: 1, all: [2480, 612, 0], week: [1960, 388, 214], acc: '#4AA0FF', youAll: 37 },
    { id: 'crew', name: 'TOP GUILDS', mean: 'GUILDS, BY THE BOUNTY OF ALL THEIR MEMBERS TOGETHER', unit: 'BOUNTY', more: 'BOUNTY', all: [412600000, 18400000, 2460000], week: [38200000, 1310000, 214000], acc: '#7CFFB2' }
  ];
  var SCOPES = [['server', 'SERVER'], ['friends', 'FRIENDS'], ['global', 'GLOBAL']], PERIODS = [['week', 'THIS WEEK'], ['all', 'ALL TIME']];
  var TITLES = [['BILGE RAT', 0], ['DECKHAND', 0], ['POWDER MONKEY', 0], ['SEA DOG', 1], ['REEF RUNNER', 1], ['FIRST MATE', 2], ['STORM RIDER', 2], ['LANTERN KEEPER', 2], ['TIDECALLER', 3], ['MAW HUNTER', 3], ['GHOST ADMIRAL', 4], ['DREAD CAPTAIN', 4], ['KRAKEN SLAYER', 5]];
  var NA = ['brine', 'salty', 'storm', 'rusty', 'kraken', 'tide', 'reef', 'gull', 'barnacle', 'cannon', 'coral', 'ghost', 'plank', 'anchor', 'squid', 'shark', 'mango', 'noodle', 'biscuit', 'pickle', 'captn', 'deck', 'foggy', 'lucky', 'tiny', 'mega', 'sneaky', 'soggy'];
  var NB = ['beard', 'fang', 'kid', 'boi', 'lord', 'queen', 'wolf', 'hook', 'crab', 'bones', 'toes', 'pants', 'king', 'duck', 'cat', 'sock', 'wave', 'gal', 'pirate', 'eel'];
  var CA = ['SALT', 'GULL', 'NIGHT', 'IRON', 'CORAL', 'STORM', 'RUST', 'GHOST', 'BRINE', 'LANTERN', 'REEF', 'TIDE', 'DEEP', 'BLACK', 'RED', 'LUCKY'], CB = ['DOGS', 'GANG', 'TIDE', 'HOOKS', 'FLEET', 'RAIDERS', 'CRABS', 'SAILS', 'FANGS', 'WATCH', 'COVE', 'KINGS', 'SHARKS', 'LANTERNS'];
  var WPN = [['rusty', 'pipe'], ['brasscut', 'pistol'], ['longblade', 'twin', 'trident', 'gauntlets'], ['cannon', 'heavy'], ['sunfang', 'kingsbane'], ['emberfang', 'fang']];
  var HATS = [null, 'bandana', 'straw', 'kepi', 'tricorn', 'lure', 'cloud', 'sunhat', 'kraken', 'krakencrown'], COATS = ['salvager', 'vest', 'cuirass', 'peacoat', 'privateer', 'coral', 'tide', 'furnace', 'flags'];
  var BOOTS = ['deckboots', 'sandals', 'waders', 'hobnails', 'skimmers', 'crampons', 'chain', 'wake'], AURAS = [null, null, 'emberwake', 'rimeveil', 'stormlash', 'gloomtide', 'cinder', 'kindle'];
  var GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

  /* ---------------- helpers ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function back(u) { u = clamp(u, 0, 1); var s = 1.70158; u -= 1; return u * u * ((s + 1) * u + s) + 1; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function comma(n) { return ('' + Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function big(n) { if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B'; if (n >= 1e7) return (n / 1e6).toFixed(1) + 'M'; if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M'; return comma(n); }
  function hash(a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function str(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h; }
  function pick(a, u) { return a[Math.min(a.length - 1, Math.floor(u * a.length))]; }
  function r(g, x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(g, x, y, rad, c) { if (c) g.fillStyle = c; var ri = Math.ceil(rad); for (var dy = -ri; dy <= ri; dy++) { var q = rad * rad - dy * dy; if (q < 0) continue; var w = Math.floor(Math.sqrt(q) + 0.3); g.fillRect(R(x) - w, R(y) + dy, w * 2 + 1, 1); } }
  function poly(g, pts, c) { if (c) g.fillStyle = c; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } }
  function line(g, x0, y0, x1, y1, w, c) { if (c) g.fillStyle = c; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor(w / 2); for (var i = 0; i <= n; i++) g.fillRect(R(lerp(x0, x1, i / n)) - o, R(lerp(y0, y1, i / n)) - o, w, w); }
  /* a 1-art-px dark outline around every solid pixel (the game's outline rule) */
  function outline(c, ink) { var w = c.width, h = c.height, o = mk(w + 2, h + 2), og = o.getContext('2d'), src = c.getContext('2d').getImageData(0, 0, w, h).data, x, y; og.fillStyle = ink || INK;
    function a(xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3] > 100; }
    for (y = -1; y <= h; y++) for (x = -1; x <= w; x++) { if (a(x, y)) continue; if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) og.fillRect(x + 1, y + 1, 1, 1); }
    og.drawImage(c, 1, 1); return o; }

  var cv, g, host, stage, shellOn = false, fast = false, ERR = [];
  var S = { board: 'deep', scope: 'global', period: 'week', f2p: false };
  var V = { t: 0, last: 0, scroll: 0, target: 0, hits: [], hover: null, openT: 0, parts: [], card: null, pulse: -1e9, drag: null, max: 0 };
  function font(px) { return px + 'px "Jersey 25", monospace'; }
  function tw(s, px) { g.font = font(px); return g.measureText(s).width; }
  function txt(s, x, y, px, col, al, o) { o = o || {}; g.font = font(px); g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; x = R(x); y = R(y);
    var ow = o.ow === undefined ? (px >= 28 ? 6 : 4) : o.ow; if (ow) { g.strokeStyle = o.oc || INK; g.lineWidth = ow; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
  function fit(s, x, y, px, maxW, col, al, o) { var p = px; while (p > 16 && tw(s, p) > maxW) p -= 2; txt(s, x, y, p, col, al, o); return p; }
  function plate(x, y, w, h, fill, edge, o) { o = o || {}; x = R(x / 2) * 2; y = R(y / 2) * 2; w = R(w / 2) * 2; h = R(h / 2) * 2; g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
    g.fillStyle = edge; g.fillRect(x + 4, y + 2, w - 8, h - 4); g.fillRect(x + 2, y + 4, w - 4, h - 8); g.fillStyle = fill; g.fillRect(x + 6, y + 4, w - 12, h - 8); g.fillRect(x + 4, y + 6, w - 8, h - 12);
    if (o.hi) { g.fillStyle = o.hi; g.fillRect(x + 6, y + 4, w - 12, 2); } if (o.lo) { g.fillStyle = o.lo; g.fillRect(x + 6, y + h - 6, w - 12, 2); } }
  function hit(id, x, y, w, h, fn) { V.hits.push({ id: id, x: x, y: y, w: w, h: h, fn: fn }); }

  /* ---------------- art: icons, crowns, portholes, weapons, flags (art px, shown at whole multiples) ---------------- */
  var ICON = {}, CROWN = [], ART = {};
  function bakeIcons() {
    function ic(fn) { var c = mk(16, 16), q = c.getContext('2d'); fn(q); return outline(c); }
    ICON.deep = ic(function (q) { r(q, 7, 3, 2, 11, '#D4DEEA'); disc(q, 8, 2, 2, '#D4DEEA'); r(q, 7, 1, 2, 2, '#3A4A6A'); r(q, 4, 5, 8, 2, '#D4DEEA'); line(q, 2, 9, 4, 13, 2, '#D4DEEA'); line(q, 13, 9, 11, 13, 2, '#D4DEEA'); r(q, 4, 13, 8, 2, '#9AA8BE'); r(q, 1, 8, 2, 2, '#FFFFFF'); r(q, 13, 8, 2, 2, '#FFFFFF'); });
    ICON.drop = ic(function (q) { poly(q, [[3, 1], [13, 1], [16, 6], [8, 15], [0, 6]], '#FF2E63'); poly(q, [[4, 2], [12, 2], [14, 6], [2, 6]], '#FF7A9A'); poly(q, [[6, 6], [10, 6], [8, 13]], '#FFB0C4'); r(q, 5, 3, 3, 1, '#FFFFFF'); });
    ICON.hit = ic(function (q) { var p = []; for (var i = 0; i < 16; i++) { var a = i / 16 * 6.2832, rr = i % 2 ? 4 : 8; p.push([8 + Math.cos(a) * rr, 8 + Math.sin(a) * rr]); } poly(q, p, '#FF8A2A'); disc(q, 8, 8, 3.4, '#FFD23C'); disc(q, 8, 8, 1.6, '#FFFFFF'); });
    ICON.bounty = ic(function (q) { disc(q, 8, 8, 7, '#FFD23C'); disc(q, 8, 8, 5.4, '#E0A040'); disc(q, 8, 7, 3.2, '#FFF4D0'); r(q, 6, 9, 5, 3, '#FFF4D0'); r(q, 6, 6, 2, 2, INK); r(q, 9, 6, 2, 2, INK); r(q, 7, 11, 1, 1, INK); r(q, 9, 11, 1, 1, INK); r(q, 3, 3, 2, 1, '#FFF2A0'); });
    ICON.boss = ic(function (q) { poly(q, [[0, 0], [3, 2], [5, 6], [2, 6]], '#FFF4D0'); poly(q, [[16, 0], [13, 2], [11, 6], [14, 6]], '#FFF4D0'); disc(q, 8, 8, 5, '#FF5A4A'); r(q, 5, 11, 7, 4, '#FF5A4A'); r(q, 5, 7, 2, 3, INK); r(q, 9, 7, 2, 3, INK); r(q, 6, 8, 1, 1, '#FFD23C'); r(q, 10, 8, 1, 1, '#FFD23C'); r(q, 6, 13, 1, 2, INK); r(q, 8, 13, 1, 2, INK); r(q, 10, 13, 1, 2, INK); r(q, 5, 4, 3, 1, '#FF9A8A'); });
    ICON.catch = ic(function (q) { poly(q, [[0, 8], [4, 4], [10, 4], [13, 8], [10, 12], [4, 12]], '#4AA0FF'); poly(q, [[12, 8], [16, 3], [16, 13]], '#2A6ACC'); poly(q, [[5, 4], [8, 1], [10, 4]], '#2A6ACC'); r(q, 3, 10, 7, 2, '#BFE4FF'); r(q, 3, 6, 2, 2, '#FFFFFF'); r(q, 3, 7, 1, 1, INK); r(q, 5, 5, 4, 1, '#8ACBFF'); });
    ICON.crew = ic(function (q) { r(q, 2, 1, 2, 15, '#B07A3A'); poly(q, [[4, 2], [15, 3], [13, 6], [15, 10], [4, 10]], '#7CFFB2'); r(q, 4, 2, 10, 2, '#C8FFE0'); disc(q, 8, 6, 2, INK); r(q, 7, 5, 1, 1, '#7CFFB2'); r(q, 9, 5, 1, 1, '#7CFFB2'); disc(q, 3, 1, 1.4, '#FFD23C'); });
    /* 316-P2: the #1 crown is baked at 30 x 20 art px (more art pixels, drawn at 2), not the 15 x 10 crown at 4 px */
    (function () { var c = mk(30, 20), q = c.getContext('2d'), M = MEDAL[0];
      poly(q, [[0, 4], [6, 10], [14, 0], [16, 0], [24, 10], [30, 4], [28, 20], [2, 20]], M[0]); r(q, 2, 16, 26, 4, M[2]); r(q, 3, 14, 24, 2, M[1]); r(q, 14, 2, 2, 7, M[1]); r(q, 2, 6, 2, 4, M[1]); r(q, 26, 6, 2, 3, M[2]);
      r(q, 4, 17, 2, 2, M[1]); r(q, 9, 17, 2, 2, M[1]); r(q, 19, 17, 2, 2, M[1]); r(q, 24, 17, 2, 2, M[1]);
      r(q, 13, 9, 4, 4, '#FF2E63'); r(q, 13, 9, 2, 1, '#FF9AB0'); r(q, 6, 11, 3, 3, '#19D3C5'); r(q, 6, 11, 1, 1, '#B0FFF4'); r(q, 21, 11, 3, 3, '#19D3C5'); r(q, 21, 11, 1, 1, '#B0FFF4');
      disc(q, 1.5, 3.5, 1.5, M[1]); disc(q, 15, 1, 1.4, M[1]); disc(q, 28.5, 3.5, 1.5, M[1]); CROWN[0] = outline(c); })();
    for (var m = 0; m < 3; m++) { var c = mk(15, 10), q = c.getContext('2d'), M = MEDAL[m];
      poly(q, [[0, 2], [3, 5], [7, 0], [8, 0], [12, 5], [15, 2], [14, 10], [1, 10]], M[0]); r(q, 1, 8, 13, 2, M[2]); r(q, 2, 7, 11, 1, M[1]); r(q, 7, 1, 1, 3, M[1]); r(q, 1, 3, 1, 2, M[1]);
      if (m === 0) continue; CROWN[m] = outline(c); }
    /* brass porthole ring, 32 x 32 art px, with a hole of radius 12.5 */
    var p = mk(32, 32), pq = p.getContext('2d'); disc(pq, 16, 16, 15, BRASS_D); disc(pq, 16, 16, 14, BRASS); disc(pq, 16, 15, 13.4, '#FFD98A'); disc(pq, 16, 16, 13, BRASS); disc(pq, 16, 16, 12, '#2A4E8A');
    [[16, 2], [16, 30], [2, 16], [30, 16]].forEach(function (b) { r(pq, b[0] - 1, b[1] - 1, 2, 2, BRASS_D); }); ART.port = p;
    var pg = mk(32, 32), gq = pg.getContext('2d'); disc(gq, 16, 16, 15, '#A86A10'); disc(gq, 16, 16, 14, GOLD); disc(gq, 16, 15, 13.4, '#FFF2A0'); disc(gq, 16, 16, 13, GOLD); disc(gq, 16, 16, 12, '#2A4E8A'); ART.portYou = pg;
  }
  var faceC = {}, figC = {}, wpnC = {}, flagC = {};
  function lookOf(seed) { return window.RIG.randomLook(seed); }
  function gearOf(e) {   /* gear grows rarer toward the top of a board; the podium always holds a rare+ weapon (owner 273) */
    var u = function (k) { return hash(e.seed, k); }, top = e.rank <= 3 ? 1 : e.rank <= 20 ? 0.75 : e.rank <= 60 ? 0.5 : 0.3, gq = function (arr, k) { return arr[Math.min(arr.length - 1, Math.floor(Math.pow(u(k), 1.3 - top) * arr.length * (0.45 + top * 0.55)))]; };
    return { hat: e.rank <= 3 || u(21) < 0.45 ? null : gq(HATS, 11), coat: e.rank <= 3 ? pick(['privateer', 'coral', 'tide', 'furnace', 'flags'], u(12)) : gq(COATS, 12), boots: gq(BOOTS, 13),
      aura: e.rank <= 3 ? pick(['stormlash', 'gloomtide', 'cinder', 'kindle', 'rimeveil', 'emberwake'], u(14)) : null, weapon: e.item ? e.item.id : e.rank <= 3 ? pick(['kingsbane', 'fang', 'sunfang', 'emberfang', 'heavy', 'trident'], u(15)) : gq(['rusty', 'brasscut', 'longblade', 'twin', 'heavy', 'sunfang'], 15) }; }
  function handle(e) { var k = e.you ? 'you' : e.seed + ':' + (e.item ? e.item.id : '') + (e.rank <= 3 ? 'p' : ''); if (figC[k]) return figC[k]; var h;
    try { if (e.you) { var gy = {}, src = (window.PLAYER && PLAYER.gear) || {}; for (var a in src) gy[a] = src[a]; if (e.item) gy.weapon = e.item.id; h = PEOPLE.avatar(null, gy); } else h = PEOPLE.avatar(lookOf(e.seed), gearOf(e)); } catch (x) { ERR.push('fig ' + x.message); h = PEOPLE.random(e.seed); }
    return (figC[k] = h); }
  function face(e) { var k = e.you ? 'you' : e.seed; if (faceC[k]) return faceC[k]; var b = mk(28, 28), c = mk(32, 32), q = c.getContext('2d');
    PEOPLE.draw(b.getContext('2d'), handle(e), 0, 0, { size: 'bust' }); var d = b.getContext('2d').getImageData(0, 0, 28, 28);
    for (var y = 0; y < 28; y++) for (var x = 0; x < 28; x++) { var dx = x + 2 - 15.5, dy = y + 3 - 15.5; if (dx * dx + dy * dy > 12.2 * 12.2) d.data[(y * 28 + x) * 4 + 3] = 0; }
    b.getContext('2d').putImageData(d, 0, 0); q.drawImage(e.you ? ART.portYou : ART.port, 0, 0); q.drawImage(b, 2, 3); return (faceC[k] = c); }
  /* a weapon alone: the hero drawn with and without it; what differs is the weapon (people.js has no icon call). Trimmed + outlined. */
  function weapon(id) { if (wpnC[id]) return wpnC[id]; var a = mk(112, 92), b = mk(112, 92), h = PEOPLE.avatar({ hair: 'crop', skin: 'skin2' }, { weapon: id }), A, B, p, x0 = 999, y0 = 999, x1 = 0, y1 = 0;
    PEOPLE.draw(a.getContext('2d'), h, 40, 88, { anim: 'idle', tick: 0, noAura: true }); PEOPLE.draw(b.getContext('2d'), h, 40, 88, { anim: 'idle', tick: 0, noWeapon: true, noAura: true });
    A = a.getContext('2d').getImageData(0, 0, 112, 92); B = b.getContext('2d').getImageData(0, 0, 112, 92);
    for (p = 0; p < A.data.length; p += 4) { if (A.data[p] === B.data[p] && A.data[p + 1] === B.data[p + 1] && A.data[p + 2] === B.data[p + 2] && A.data[p + 3] === B.data[p + 3]) A.data[p + 3] = 0; else if (A.data[p + 3] > 100) { var x = (p / 4) % 112, y = Math.floor(p / 4 / 112); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } else A.data[p + 3] = 0; }
    a.getContext('2d').putImageData(A, 0, 0); if (x1 < x0) { x0 = y0 = 0; x1 = y1 = 4; } var c = mk(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').drawImage(a, -x0, -y0); return (wpnC[id] = outline(c)); }
  function flag(seed) { if (flagC[seed]) return flagC[seed]; var c = mk(24, 16), q = c.getContext('2d'), cols = ['#C8323C', '#2A6ACC', '#1E8A5A', '#8A3AB0', '#E0A040', '#1A1A2A', '#D4DEEA', '#19A0A0'], a = pick(cols, hash(seed, 1)), b = pick(cols, hash(seed, 2)), k = Math.floor(hash(seed, 3) * 4), em = Math.floor(hash(seed, 4) * 4);
    if (a === b) b = '#FFF4D0'; r(q, 0, 0, 24, 16, a); if (k === 0) r(q, 0, 10, 24, 6, b); else if (k === 1) r(q, 0, 0, 8, 16, b); else if (k === 2) { r(q, 0, 6, 24, 4, b); } else poly(q, [[0, 0], [12, 8], [0, 16]], b);
    var e1 = (a === '#D4DEEA' || a === '#E0A040') ? INK : '#FFF4D0'; if (em === 0) { disc(q, 14, 7, 3.4, e1); r(q, 12, 10, 5, 2, e1); r(q, 13, 6, 1, 2, a); r(q, 15, 6, 1, 2, a); } else if (em === 1) { r(q, 13, 3, 2, 10, e1); r(q, 10, 5, 8, 2, e1); r(q, 10, 11, 8, 2, e1); } else if (em === 2) { poly(q, [[14, 2], [16, 6], [20, 7], [17, 10], [18, 14], [14, 12], [10, 14], [11, 10], [8, 7], [12, 6]], e1); } else { disc(q, 14, 8, 4, e1); disc(q, 16, 7, 3.4, a); }
    return (flagC[seed] = outline(c)); }

  /* ---------------- MOCK DATA: seeded, so every visit shows the same made-up table ---------------- */
  function nameOf(seed) { var u = function (k) { return hash(seed, 100 + k); }, a = pick(NA, u(1)), b = pick(NB, u(2)), f = Math.floor(u(3) * 7), n = Math.floor(u(4) * 90) + 7, yr = 2008 + Math.floor(u(5) * 9);
    return f === 0 ? a + b + '_' + yr : f === 1 ? a + '_' + b + n : f === 2 ? 'xX' + a + b + 'Xx' : f === 3 ? a.charAt(0).toUpperCase() + a.slice(1) + b.charAt(0).toUpperCase() + b.slice(1) : f === 4 ? 'ii' + a + b + 'ii' : f === 5 ? 'not_a_' + b + n : a + b + n; }
  function crewName(seed) { return 'THE ' + pick(CA, hash(Math.floor(hash(seed, 201) * 1e9), 5)) + ' ' + pick(CB, hash(Math.floor(hash(seed, 202) * 1e9), 6)); }
  function itemOf(luck, seed) { var ri = luck < 50 ? 0 : luck < 500 ? 1 : luck < 5000 ? 2 : luck < 100000 ? 3 : luck < 1500000 ? 4 : 5, id = pick(WPN[ri], hash(seed, 301)), gi = clamp(Math.floor(hash(seed, 302) * 4) + (luck > 100000 ? 3 : luck > 5000 ? 2 : 1), 0, 6);
    return { odds: Math.round(luck * (2.1 + hash(seed, 303) * 3)), id: id, name: (PEOPLE.ITEMS[id].name || id).toUpperCase(), r: ri, grade: GRADES[gi], luck: luck }; }
  var DC = {};
  /* 310-C (his item): IN THE GAME (state.js PLAYER_GAME) YOUR row is never invented. A board with a real record of yours ranks it among the listed captains: DEEPEST =
     PLAYER.fight.best (the best wave the fight saved; sea = 5 waves each), BOSS HUNTER = bosses beaten. The other boards have no record yet, so you are NOT RANKED YET and the
     row says what puts you on it. No made-up guild, weapon or stats on your row or your card. The OTHER captains stay mock (the page's ALL DATA IS MOCK). */
  var GM = window.PLAYER_GAME === true;
  if (GM) { BOARDS[0].unit = 'WAVE'; BOARDS[0].more = 'WAVES'; BOARDS[0].mean = 'THE BEST WAVE REACHED IN THE FIGHT (5 WAVES A SEA)'; }   /* the fight counts WAVES */
  function myGuild() { var gd = window.PLAYER && PLAYER.guild; return gd && gd.name ? gd.name : null; }
  function bestWave() { var P = window.PLAYER || {}; return Math.max(0, (P.fight && P.fight.best) | 0); }
  function seaOf(w) { return Math.max(1, Math.floor((Math.max(1, w) - 1) / 5) + 1); }
  function realVal(b) { var P = window.PLAYER || {}; if (b.id === 'deep') return bestWave(); if (b.id === 'boss') return Math.max(P.bossesBeaten | 0, (P.hook && P.hook.boss) | 0); return 0; }
  function needText(b, d) { var n = d.last + 1, y = d.you.val;
    if (b.id === 'deep') return (y ? 'YOUR BEST: WAVE ' + y + ', SEA ' + seaOf(y) + '. ' : '') + 'NOT RANKED YET: CLEAR WAVE ' + comma(n);
    if (b.id === 'boss') return 'NOT RANKED YET: BEAT ' + comma(n) + ' BOSSES' + (y ? ' (YOU: ' + y + ')' : '');
    if (b.id === 'crew') return myGuild() ? 'NOT RANKED YET: YOUR GUILD HAS NO BOUNTY ON THIS BOARD' : 'JOIN A GUILD ON THE GUILD PAGE TO BE ON THIS BOARD';
    if (b.id === 'drop') return 'NOT RANKED YET: PULL A WEAPON FROM A BOSS CHEST';
    if (b.id === 'catch') return 'NOT RANKED YET: LAND A FISH ON THE FISHING PAGE';
    return 'NOT RANKED YET: NO ' + b.name + ' RECORDED FOR YOU'; }
  function data() { var key = [S.board, S.scope, S.period, S.f2p ? 1 : 0].join('|'); if (DC[key]) return DC[key];
    var b = board(), k = b[S.period], sd = str(key), rows = [], i, n, you = { you: true, seed: 0, name: (window.PLAYER && PLAYER.name) || 'K0RSAIR', title: 'SEA DOG', tr: 1, chg: 0 }, yv = k[2];
    if (S.scope === 'global') { n = 100; var top = k[0] * (S.f2p ? 0.62 : 1), low = k[1] * (S.f2p ? 0.45 : 1), prev = Infinity;
      for (i = 0; i < n; i++) { var v = Math.round(top * Math.pow(low / top, Math.pow(i / 99, 0.62)) * (1 + (hash(sd, i) - 0.5) * 0.02)); if (v >= prev) v = prev - 1; prev = v; rows.push({ val: v, seed: 1000 + Math.floor(hash(sd, i + 500) * 90000) }); }
      var want = GM ? 0 : b.id === 'catch' && S.period === 'all' ? b.youAll : (S.f2p && b.id === 'deep') ? 61 : 0;
      if (GM) { var rv0 = realVal(b); if (rv0 > rows[n - 1].val) { rows.pop(); rows.push(you); } }   /* 310-C: you enter the top 100 only by beating #100 */
      if (want) { yv = rows[want - 2].val - Math.max(1, Math.round((rows[want - 2].val - rows[want - 1].val) * 0.4)); rows.splice(want - 1, 0, you); rows.pop(); } }
    else { n = S.scope === 'server' ? 13 : 8; var hi = S.scope === 'server' ? 4.2 : 2.6; if (b.id === 'catch' && S.period === 'all') yv = 706;
      for (i = 0; i < n; i++) rows.push({ val: Math.max(1, Math.round(yv * Math.pow(hi, 1 - 2 * hash(sd, i + 40)) * (0.9 + hash(sd, i + 80) * 0.2))), seed: 1000 + Math.floor(hash(sd, i + 500) * 90000) });
      if (!GM || realVal(b) > 0) rows.push(you); }
    you.val = GM ? realVal(b) : yv; rows.sort(function (p, q) { return q.val - p.val; });
    var used = {}; rows.forEach(function (e, j) { e.rank = j + 1; if (!e.you) { var nm = b.id === 'crew' ? crewName(e.seed) : nameOf(e.seed), t = 0; while (used[nm]) { e.seed += 7; nm = b.id === 'crew' ? crewName(e.seed) : nameOf(e.seed); if (++t > 20) break; } used[nm] = 1; e.name = nm;
        var ti = clamp(Math.floor((1 - j / rows.length) * 5 + hash(e.seed, 7) * 9), 0, TITLES.length - 1); e.title = TITLES[ti][0]; e.tr = TITLES[ti][1];
        var c = hash(e.seed, sd); e.chg = c < 0.5 ? 0 : c < 0.72 ? 1 + Math.floor(hash(e.seed, 9) * 5) : c < 0.94 ? -(1 + Math.floor(hash(e.seed, 9) * 4)) : (S.period === 'week' ? 'NEW' : 0); }
      if (b.id === 'drop') e.item = itemOf(e.val, e.you ? 77 : e.seed);
      if (b.id === 'crew') { e.members = e.you ? 12 : 8 + Math.floor(hash(e.seed, 5) * 23); if (e.you) { e.name = 'THE GALE GUILD'; e.title = ''; } } });
    if (GM) delete you.item;   /* 310-C: no invented weapon on your row */
    you.chg = S.period === 'week' && !GM ? 2 : 0;
    var d = { rows: rows, you: you, inside: rows.indexOf(you) >= 0, n: rows.length, last: rows[rows.length - 1].val, key: key };
    if (!d.inside) { you.rank = 0; if (b.id === 'drop' && !GM) you.item = itemOf(yv, 77); if (b.id === 'crew') { you.name = GM ? (myGuild() || 'NO GUILD YET') : 'THE GALE GUILD'; you.members = GM ? 0 : 12; you.title = ''; } }
    d.gap = gapText(d); return (DC[key] = d); }
  function gapText(d) { var b = board(), y = d.you, lim = S.scope === 'global' ? 'THE TOP 100' : null;
    if (GM && !d.inside) return needText(b, d);
    if (!d.inside) { if (b.id === 'drop') return 'TOP 100: LUCK x' + comma(d.last) + '+'; return big(d.last - y.val + 1) + ' MORE ' + b.more + ' TO ENTER ' + lim; }
    if (y.rank === 1) return d.n > 1 ? 'YOU LEAD BY ' + big(y.val - d.rows[1].val) + (b.more ? ' ' + b.more : ' LUCK') : 'YOU LEAD';
    var up = d.rows[y.rank - 2]; if (b.id === 'drop') return 'NEXT RANK: LUCK x' + comma(up.val) + '+';
    return big(up.val - y.val + 1) + ' MORE ' + b.more + ' TO PASS ' + up.name; }
  function board() { for (var i = 0; i < BOARDS.length; i++) if (BOARDS[i].id === S.board) return BOARDS[i]; return BOARDS[0]; }
  function valParts(b, v, short) { var n = short ? big(v) : (v >= 1e7 ? big(v) : comma(v)); if (b.id === 'drop') return ['LUCK x', short ? big(v) : comma(v), '']; if (b.pre) return [b.unit + ' ', n, '']; return ['', n, ' ' + b.unit]; }
  function meanOf(b) { if (b.id === 'boss') return S.period === 'week' ? 'BOSSES BEATEN THIS WEEK' : 'BOSSES BEATEN, EVER'; if (b.id === 'bounty' && S.period === 'week') return 'POWER GAINED THIS WEEK'; return b.mean; }

  /* ---------------- the place: a dusk sea behind everything, the cargo podium on the left ---------------- */
  var BG, POD = [{ x: 87, w: 76, top: 140, k: 2 },   /* 316-P2: #1 on the page's 2-px grid like #2/#3 (was 3 = a mixel); he stands highest on the tallest stack, with the big crown and the rays */
      { x: 7, w: 76, top: 168, k: 2 }, { x: 167, w: 76, top: 182, k: 2 }], BASE = 236, SUN = { x: 125, y: 96 };
  function bakeBg() { var c = mk(640, 264), q = c.getContext('2d'), i, x, y;
    var sky = ['#2A1E5A', '#3A2468', '#552C78', '#7A3A80', '#A84A7A', '#D8686A', '#F08A5A', '#FFB05A', '#FFD27A'], bh = 160 / sky.length; for (i = 0; i < sky.length; i++) r(q, 0, i * bh, 640, bh + 1, sky[i]);
    for (i = 0; i < 46; i++) { x = hash(i, 1) * 640; y = hash(i, 2) * 60; r(q, x, y, 1, 1, i % 5 ? '#C8B0E8' : '#FFFFFF'); }
    [[40, 34, 60], [300, 22, 90], [470, 50, 70], [560, 18, 50], [200, 62, 46]].forEach(function (cl) { r(q, cl[0], cl[1], cl[2], 4, '#6A3A86'); r(q, cl[0] + 8, cl[1] - 3, cl[2] - 22, 3, '#6A3A86'); r(q, cl[0] + 4, cl[1] + 4, cl[2] - 10, 2, '#8A4A8A'); });
    disc(q, SUN.x, SUN.y, 50, '#FFE08A'); disc(q, SUN.x, SUN.y, 44, '#FFF0B0'); disc(q, SUN.x, SUN.y, 36, '#FFFAD8');
    /* far ships (flat silhouettes) */
    function ship(sx, sy, s, col) { r(q, sx - 10 * s, sy - 3 * s, 20 * s, 3 * s, col); poly(q, [[sx - 12 * s, sy - 3 * s], [sx + 13 * s, sy - 3 * s], [sx + 9 * s, sy], [sx - 9 * s, sy]], col); r(q, sx - 1, sy - 16 * s, 1 * s, 13 * s, col); r(q, sx - 6 * s, sy - 14 * s, 11 * s, 4 * s, col); r(q, sx - 5 * s, sy - 9 * s, 9 * s, 4 * s, col); r(q, sx + 5 * s, sy - 11 * s, 1 * s, 8 * s, col); }
    ship(330, 160, 2, '#5A2E6A'); ship(560, 160, 1, '#6A3A76'); ship(452, 161, 1, '#6A3A76');
    var sea = ['#F0A060', '#C8707A', '#8A4A8A', '#5A3A88', '#3A2E78', '#2A2466', '#1E1C54']; for (i = 0; i < sea.length; i++) r(q, 0, 160 + i * 11, 640, 12, sea[i]);
    for (i = 0; i < 90; i++) { x = hash(i, 5) * 640; y = 162 + hash(i, 6) * 70; var wv = 4 + hash(i, 7) * 12; r(q, x, y, wv, 1, y < 176 ? '#FFD27A' : y < 200 ? '#B878A8' : '#5A4A9A'); }
    for (y = 160; y < 236; y += 2) { var ww = 46 - (y - 160) * 0.3 + hash(y, 9) * 14; r(q, SUN.x - ww / 2, y, ww, 1, y < 180 ? '#FFF0B0' : '#FFC878'); }
    /* the quay deck: planks across the bottom */
    r(q, 0, BASE, 640, 28, '#6A4226'); r(q, 0, BASE, 640, 2, '#B07A3A'); r(q, 0, BASE + 2, 640, 1, '#3A2212'); for (x = 0; x < 640; x += 38) r(q, x + (hash(x, 3) * 8 | 0), BASE + 3, 1, 25, '#4A2C16'); r(q, 0, BASE + 14, 640, 1, '#553218');
    /* the cargo stacks */
    POD.forEach(function (p, m) { var M = MEDAL[m], h = BASE - p.top, wood = ['#8A5A2E', '#75491F', '#5E3A1A'][m], dk = '#3A2212';
      r(q, p.x - 1, p.top - 1, p.w + 2, h + 1, INK); r(q, p.x, p.top, p.w, h, wood); r(q, p.x, p.top, p.w, 3, '#B8884A'); for (y = p.top + 12; y < BASE - 4; y += 12) r(q, p.x, y, p.w, 1, dk);
      r(q, p.x, p.top, 3, h, M[2]); r(q, p.x + p.w - 3, p.top, 3, h, M[2]); r(q, p.x, p.top, p.w, 2, M[0]); r(q, p.x + 1, p.top, 1, h, M[0]); r(q, p.x + p.w - 2, p.top, 1, h, M[0]);
      [[p.x + 1, p.top + 4], [p.x + p.w - 2, p.top + 4], [p.x + 1, BASE - 4], [p.x + p.w - 2, BASE - 4]].forEach(function (b) { r(q, b[0], b[1], 1, 1, M[1]); });
      r(q, p.x + 4, p.top + 4, p.w - 8, h - 6, '#141C3A'); r(q, p.x + 4, p.top + 4, p.w - 8, 1, '#0A1226'); r(q, p.x + 5, BASE - 3, p.w - 10, 1, '#2A3870'); });
    /* small cargo around the stacks so it reads as a quay, not three boxes */
    function barrel(bx, by) { r(q, bx - 1, by - 1, 12, 15, INK); r(q, bx, by, 10, 13, '#8A5A2E'); r(q, bx, by + 2, 10, 2, '#4A4A5A'); r(q, bx, by + 9, 10, 2, '#4A4A5A'); r(q, bx + 1, by, 2, 13, '#B07A3A'); }
    /* the list side: a darker veil so plates sit on it, sea still showing */
    q.fillStyle = 'rgba(10,14,40,0.62)'; q.fillRect(252, 0, 388, 264); r(q, 250, 0, 2, 264, '#0A1226');
    BG = c; }

  /* ---------------- drawing ---------------- */
  function tabs(t) { var n = BOARDS.length, w = 178, gp = 4, x0 = (W - (n * w + (n - 1) * gp)) / 2; g.fillStyle = '#0E1430'; g.fillRect(0, 0, W, TABH - 2); g.fillStyle = BRASS_D; g.fillRect(0, TABH - 4, W, 2); g.fillStyle = INK; g.fillRect(0, TABH - 2, W, 2);
    BOARDS.forEach(function (b, i) { var x = x0 + i * (w + gp), on = b.id === S.board, hv = V.hover === 'tab_' + b.id, y = on ? 4 : 8;
      plate(x, y, w, on ? 50 : 42, on ? GOLD : hv ? '#2A3A78' : NAVY2, on ? '#A86A10' : BRASS, { hi: on ? '#FFF2A0' : '#3A4C8A' });
      var lw = tw(b.name, 22), ix = x + (w - (32 + 6 + Math.min(lw, w - 54))) / 2; g.drawImage(ICON[b.id], 0, 0, 18, 18, R(ix / 2) * 2, y + (on ? 7 : 3), 36, 36);
      fit(b.name, ix + 40, y + (on ? 33 : 29), 22, w - 54, on ? INK : CREAM, 'left', { ow: on ? 0 : 4 });
      hit('tab_' + b.id, x, 0, w, TABH, function () { setState({ board: b.id }); }); }); }
  function seg(id, x, y, w, items, cur, fn) { var each = w / items.length; plate(x, y, w, 38, '#0E1430', BRASS_D);
    items.forEach(function (it, i) { var on = it[0] === cur, xx = x + i * each; if (on) plate(xx + 2, y + 2, each - 4, 34, GOLD, '#A86A10', { hi: '#FFF2A0' }); else if (V.hover === id + '_' + it[0]) { g.fillStyle = '#2A3A78'; g.fillRect(xx + 6, y + 6, each - 12, 26); }
      txt(it[1], xx + each / 2, y + 27, 22, on ? INK : CREAM, 'center', { ow: on ? 0 : 4 }); hit(id + '_' + it[0], xx, y, each, 38, function () { fn(it[0]); }); }); }
  function toggles() { seg('scope', LX, 62, 306, SCOPES, S.scope, function (v) { setState({ scope: v }); }); seg('period', LX + 316, 62, 230, PERIODS, S.period, function (v) { setState({ period: v }); });
    var x = LX + 556, w = LW - 556, on = S.f2p; plate(x, 62, w, 38, on ? '#1E5A3A' : '#0E1430', on ? '#5CE06A' : BRASS_D); g.fillStyle = INK; g.fillRect(x + 12, 72, 20, 20); g.fillStyle = on ? '#5CE06A' : '#2A3870'; g.fillRect(x + 14, 74, 16, 16);
    if (on) { g.fillStyle = INK; g.fillRect(x + 16, 80, 4, 4); g.fillRect(x + 20, 84, 4, 4); g.fillRect(x + 24, 78, 4, 6); }
    fit('FREE TO PLAY ONLY', x + 40, 89, 22, w - 50, CREAM, 'left'); hit('f2p', x, 62, w, 38, function () { setState({ f2p: !S.f2p }); }); }

  function chg(e, x, y) { if (!e.chg) { g.fillStyle = '#4A5A8A'; g.fillRect(x - 6, y - 2, 12, 4); return; } if (e.chg === 'NEW') { txt('NEW', x, y + 6, 18, '#7CFFB2', 'center'); return; }
    var up = e.chg > 0, c = up ? '#5CE06A' : '#FF5A4A', i; g.fillStyle = INK; for (i = 0; i < 6; i++) { var w = (up ? i : 5 - i) * 2 + 2 + 4; g.fillRect(x - w / 2, y - 12 + i * 2 - 2, w, 4); }
    g.fillStyle = c; for (i = 0; i < 6; i++) { var w2 = (up ? i : 5 - i) * 2 + 2; g.fillRect(x - w2 / 2, y - 12 + i * 2, w2, 2); } txt('' + Math.abs(e.chg), x, y + 18, 18, c, 'center'); }
  function valueRight(e, x, y, px, col) { var b = board(), p = valParts(b, e.val), w2 = tw(p[1], px), w3 = p[2] ? tw(p[2], 20) : 0; if (p[2]) txt(p[2], x, y, 20, MUTE, 'right'); txt(p[1], x - w3, y, px, col, 'right'); if (p[0]) txt(p[0], x - w3 - w2, y, 20, MUTE, 'right'); }
  function itemTile(it, x, y, w, h, k) { var c = RC[it.r]; g.fillStyle = INK; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#2A3870'; g.fillRect(x + 4, y + 4, w - 8, h - 8); g.fillStyle = hexA(c, 0.25); g.fillRect(x + 4, y + 4, w - 8, h - 8);
    var wp = weapon(it.id), kk = k; while (kk > 1 && (wp.width * kk > w - 8 || wp.height * kk > h - 8)) kk--; g.drawImage(wp, R((x + w / 2 - wp.width * kk / 2) / 2) * 2, R((y + h / 2 - wp.height * kk / 2) / 2) * 2, wp.width * kk, wp.height * kk); }
  function row(e, x, y, w, h, o) { o = o || {}; var b = board(), you = e.you, top10 = e.rank && e.rank <= 10, hv = V.hover === o.id, pulse = you && !o.pin ? clamp(1 - (V.t - V.pulse) / 1400, 0, 1) : 0;
    plate(x, y, w, h, you ? '#3A2E0E' : hv ? '#26346A' : (e.rank % 2 ? NAVY : NAVY2), you ? GOLD : hv ? BRASS : '#2E3C74', { hi: you ? '#FFF2A0' : null });
    if (pulse > 0) { g.fillStyle = hexA(GOLD, 0.35 * pulse * (0.6 + 0.4 * Math.sin(V.t / 70))); g.fillRect(x + 6, y + 6, w - 12, h - 12); }
    var cy = y + h / 2, rk = e.rank ? '' + e.rank : '100+';
    if (!e.rank && GM) txt('--', x + 46, cy + 13, 38, GOLD, 'center');   /* 310-C: not ranked is not "#100+" */
    else if (!e.rank) { txt('#', x + 14, cy + 11, 24, GOLD, 'left'); txt('100+', x + 28, cy + 13, 36, GOLD, 'left'); } else txt(rk, x + 46, cy + 13, rk.length > 2 ? 32 : 38, you ? GOLD : top10 ? '#FFE08A' : CREAM, 'center');
    chg(e, x + (e.rank ? 92 : 112), cy);
    var fx = x + (e.rank ? 114 : 132); if (b.id === 'crew' && GM && you && !e.rank) { } else if (b.id === 'crew') { var fl = flag(you ? 4242 : e.seed); g.drawImage(fl, fx + 2, R((cy - 26) / 2) * 2, 52, 36); g.fillStyle = '#B07A3A'; g.fillRect(fx - 2, cy - 28, 4, 54); g.fillStyle = INK; g.fillRect(fx - 4, cy - 28, 2, 54); } else g.drawImage(face(e), fx - 2, R((cy - 30) / 2) * 2, 64, 64);
    var nx = fx + 70, nameW = (b.id === 'drop' ? 232 : 330) - (e.rank ? 0 : 18);
    if (o.gap) { fit(e.name + (you && b.id !== 'crew' ? '  (YOU)' : ''), nx, y + 28, 28, nameW, you ? GOLD : CREAM); fit(o.gap, nx, y + 52, 20, w - (nx - x) - (b.id === 'drop' ? 330 : 220), '#FFE08A'); }
    else { fit(e.name + (you && b.id !== 'crew' ? '  (YOU)' : ''), nx, cy + 2, 28, nameW, you ? GOLD : CREAM); if (b.id === 'crew') txt(e.members + ' / 30 MEMBERS', nx, cy + 23, 20, MUTE); else txt(e.title, nx, cy + 23, 20, RC[e.tr]); }
    if (b.id === 'drop' && e.item) { var it = e.item, tx = x + w - 318; itemTile(it, tx, y + 6, 76, h - 12, 2); fit(it.name, tx + 84, y + 27, 22, 222, RC[it.r]);
      txt('GRADE ' + it.grade, tx + 84, y + 51, 20, it.grade === 'S' ? GOLD : CREAM); txt('LUCK x' + comma(it.luck), x + w - 14, y + 51, 22, RC[it.r], 'right'); }
    else if (!(GM && you && !e.rank && !e.val)) valueRight(e, x + w - 16, cy + 12, 36, you ? GOLD : top10 ? '#FFE08A' : CREAM); }   /* 310-C: no "0" on a row that is not ranked */

  function list(t) { var d = data(), rows = d.rows.slice(3), i, vis = LB - LY, total = rows.length * RH; V.max = Math.max(0, total - vis); V.target = clamp(V.target, 0, V.max); V.scroll = clamp(V.scroll, 0, V.max);
    g.save(); g.beginPath(); g.rect(LX - 4, LY, LW + 8, vis); g.clip();
    for (i = 0; i < rows.length; i++) { var y = LY + i * RH - R(V.scroll); if (y > LB || y + RH < LY) continue; var e = rows[i], age = (t - V.openT - 120 - Math.min(i, 8) * 55) / 340, u = fast ? 1 : eo(age); if (u <= 0) continue;
      g.globalAlpha = clamp(u * 1.4, 0, 1); row(e, LX + R((1 - u) * 90), y, LW - 14, RH - 4, { id: 'row' + e.rank }); g.globalAlpha = 1;
      (function (ee) { hit('row' + ee.rank, LX, Math.max(y, LY), LW - 14, Math.min(RH - 4, LB - y), function () { openCard(ee); }); })(e); }
    g.restore();
    if (V.max > 0) { var bh = Math.max(40, vis * vis / total), by = LY + (vis - bh) * (V.scroll / V.max); g.fillStyle = '#0E1430'; g.fillRect(LX + LW - 8, LY, 8, vis); g.fillStyle = BRASS; g.fillRect(LX + LW - 8, R(by), 8, R(bh)); g.fillStyle = '#FFD98A'; g.fillRect(LX + LW - 8, R(by), 2, R(bh)); }
    if (rows.length === 0) txt('ONLY THE PODIUM SO FAR', LX + LW / 2, 300, 28, MUTE, 'center');
    /* fades at the list edges are not used: a hard clip is the pixel look */
    /* YOUR ROW, pinned, always */
    var yo = d.you, onPod = d.inside && yo.rank <= 3, gapS = d.gap;
    g.fillStyle = INK; g.fillRect(LX - 4, PY - 6, LW + 8, 2); g.fillStyle = BRASS_D; g.fillRect(LX - 4, PY - 4, LW + 8, 2);
    row(yo, LX, PY, LW, PH, { pin: true, gap: gapS, id: 'me' });
    if (d.inside && !onPod) { var shown = youVisible(d); if (!shown) { var bx = LX + LW - (S.board === 'drop' ? 0 : 0); } }
    hit('me', LX, PY, LW, PH, function () { findMe(); }); }
  function youVisible(d) { if (!d.inside || d.you.rank <= 3) return false; var y = LY + (d.you.rank - 4) * RH - V.scroll; return y >= LY - 4 && y + RH <= LB + 4; }
  function findMe() { var d = data(); if (!d.inside) { say(d.gap); return; } if (d.you.rank <= 3) { V.pulse = V.t; burst(POD[d.you.rank - 1].x * 2 + 66, SY + POD[d.you.rank - 1].top * 2 - 60, GOLD, 18); return; }
    V.target = clamp((d.you.rank - 4 - 2) * RH, 0, V.max); if (fast) V.scroll = V.target; V.pulse = V.t + 250; }
  function say(s) { if (shellOn && window.SHELL && SHELL.sign) { try { SHELL.sign(s, 2200); } catch (e) { } } V.toast = { s: s, t0: V.t }; }

  /* the podium: 3rd lands first, then 2nd, then 1st; crowns drop on; #1 gets rays and a glint */
  var LAND = [760, 420, 120];
  function podium(t) { var d = data(), b = board(), i, tick = Math.floor(t / 100), e1 = d.rows[0], rc = b.id === 'drop' && e1 && e1.item ? RC[e1.item.r] : '#FFE9A0', a1 = fast ? 1e5 : t - V.openT - LAND[0];
    /* rays behind #1 (light may be smooth; filled wedges, never thin lines) */
    if (a1 > 0) { var cx = SUN.x * 2, cy = SY + SUN.y * 2, al = clamp(a1 / 500, 0, 1); g.save(); g.beginPath(); g.rect(0, SY, 500, BASE * 2 - 0); g.clip(); g.translate(cx, cy); g.rotate(t / 9000);
      for (i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = hexA(rc, (i % 2 ? 0.16 : 0.26) * al); g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -330); g.lineTo(30, -330); g.fill(); } g.restore();
      POD.forEach(function (p) { g.drawImage(BG, p.x - 1, p.top - 1, p.w + 2, BASE - p.top + 1, (p.x - 1) * 2, SY + (p.top - 1) * 2, (p.w + 2) * 2, (BASE - p.top + 1) * 2); }); }
    for (i = 2; i >= 0; i--) { var e = d.rows[i], p = POD[i]; if (!e) continue; var a = fast ? 1e5 : t - V.openT - LAND[i], fx = p.x * 2 + p.w, fy = SY + p.top * 2, M = MEDAL[i];
      if (a < 0) { g.fillStyle = M[2]; g.fillRect(p.x * 2 + p.w - 18, fy + 10, 36, 30); g.fillStyle = M[0]; g.fillRect(p.x * 2 + p.w - 16, fy + 12, 32, 26); txt('' + (i + 1), p.x * 2 + p.w, fy + 36, 30, INK, 'center', { ow: 0 }); continue; } var drop = a < 260 ? (1 - Math.pow(a / 260, 2)) * 300 : 0, h = handle(e), anim = a < 260 ? 'fall' : a < 660 ? 'land' : (((tick + i * 23) % 90) < PEOPLE.len(h, 'victory') && i === 0 ? 'victory' : 'idle'), tk = a < 260 ? 0 : a < 660 ? Math.floor((a - 260) / 100) : anim === 'victory' ? (tick + i * 23) % 90 : tick + i * 3;
      if (b.id === 'crew') { var fl = flag(e.you ? 4242 : e.seed), fk = i === 0 ? 4 : 3, wav = R(Math.sin(t / 300 + i) * 1) * 2; g.fillStyle = INK; g.fillRect(fx + (i === 0 ? 44 : 32) - 2, fy - 150 - drop - (i === 0 ? 40 : 0), 8, 150 + (i === 0 ? 40 : 0)); g.fillStyle = '#B07A3A'; g.fillRect(fx + (i === 0 ? 44 : 32), fy - 148 - drop - (i === 0 ? 40 : 0), 4, 148 + (i === 0 ? 40 : 0)); g.drawImage(fl, fx + (i === 0 ? 48 : 36), fy - 150 - drop - (i === 0 ? 40 : 0) + wav, fl.width * fk, fl.height * fk); }
      if (a > 260) { g.fillStyle = 'rgba(10,18,38,0.45)'; g.fillRect(fx - p.k * 11, fy - 2, p.k * 22, 4); }
      PEOPLE.draw(g, h, fx - (b.id === 'crew' ? 14 : 0), fy - R(drop / 2) * 2, { anim: anim, tick: tk, k: p.k });
      if (!e.landed && a >= 260) { e.landed = d.key + V.openT; }
      if (a >= 260 && a < 290 && !fast && V.lastLand !== i + ':' + V.openT) { V.lastLand = i + ':' + V.openT; burst(fx, fy, i === 0 ? GOLD : '#D8C8A0', i === 0 ? 26 : 10, true); if (i === 0) V.shake = V.t; }
      /* crown */
      var ca = a - 520; if (ca > 0) { var cu = fast ? 1 : back(ca / 320), cr = CROWN[i], ck = 2, headY = fy - 58 * p.k - (i === 0 ? 20 : 16), bob = R(Math.sin(t / 420 + i * 2) * 2) * 2; g.globalAlpha = clamp(ca / 120, 0, 1); g.drawImage(cr, R((fx - cr.width * ck / 2 - (b.id === 'crew' ? 14 : 0)) / 2) * 2, R((headY - (1 - cu) * 60 + bob) / 2) * 2, cr.width * ck, cr.height * ck); g.globalAlpha = 1; }
      /* the plate on the cargo front */
      var px = p.x * 2 + 8, pw = p.w * 2 - 16, py = fy + 8, ph = (BASE - p.top) * 2 - 12, mid = px + pw / 2, cnt = fast ? 1 : eo((a - 300) / 700), val = Math.round(e.val * cnt), vp = valParts(b, val, true);
      g.fillStyle = M[2]; g.fillRect(mid - 18, py + 2, 36, 30); g.fillStyle = M[0]; g.fillRect(mid - 16, py + 4, 32, 26); g.fillStyle = M[1]; g.fillRect(mid - 16, py + 4, 32, 2); txt('' + (i + 1), mid, py + 28, 30, INK, 'center', { ow: 0 });
      var ny = py + 56; fit(e.name + (e.you && b.id !== 'crew' ? ' (YOU)' : ''), mid, ny, 22, pw, e.you ? GOLD : CREAM, 'center');
      if (b.id === 'drop' && e.item) { if (i === 0) { fit(e.item.name, mid, ny + 28, 22, pw, RC[e.item.r], 'center'); txt('GRADE ' + e.item.grade, mid, ny + 52, 20, GOLD, 'center'); txt('LUCK', mid, ny + 76, 20, MUTE, 'center'); fit('x' + comma(val), mid, ny + 102, 30, pw, RC[e.item.r], 'center'); }
        else { fit(e.item.name, mid, ny + 20, 18, pw, RC[e.item.r], 'center'); fit('LUCK x' + big(val), mid, ny + 42, 22, pw, RC[e.item.r], 'center'); } }
      else if (i === 0) { txt(b.id === 'crew' ? e.members + ' / 30 MEMBERS' : e.title, mid, ny + 24, 18, b.id === 'crew' ? MUTE : RC[e.tr], 'center'); txt(vp[0].trim() || vp[2].trim(), mid, ny + 62, 20, MUTE, 'center'); fit(vp[1], mid, ny + 96, 40, pw, GOLD, 'center'); }
      else { fit(vp[1] + (b.post ? vp[2] : ''), mid, ny + (ph > 110 ? 32 : 26), ph > 110 ? 30 : 26, pw, i === 1 ? '#E8F0FF' : '#FFC08A', 'center'); }
      /* #1: a gold glint sweeps the plate (the one shimmer on the page; gold, never the Robux rainbow) */
      if (i === 0 && a > 900) { var gl = ((t / 2600) % 1) * 2.2 - 0.6, gx = px + gl * pw; g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); g.fillStyle = 'rgba(255,244,190,0.20)'; g.beginPath(); g.moveTo(gx, py); g.lineTo(gx + 22, py); g.lineTo(gx - 18, py + ph); g.lineTo(gx - 40, py + ph); g.fill(); g.restore(); }
      (function (ee, ii, pp) { hit('pod' + (ii + 1), pp.x * 2 - 10, SY + pp.top * 2 - 58 * pp.k, pp.w * 2 + 20, 58 * pp.k + (BASE - pp.top) * 2, function () { openCard(ee); }); })(e, i, p); }
    /* the sign under the podium: what the number means */
    var sm = meanOf(b), sw = 484; plate(8, SY + BASE * 2 + 8, sw, 40, '#3A2212', '#B07A3A', { hi: '#D8A860' }); g.drawImage(ICON[b.id], 0, 0, 18, 18, 18, SY + BASE * 2 + 10, 36, 36); fit(sm, 60, SY + BASE * 2 + 36, 22, sw - 70, CREAM, 'left'); }

  function burst(x, y, c, n, flat) { if (fast) return; for (var i = 0; i < n; i++) { var a = flat ? Math.PI + Math.random() * Math.PI : Math.random() * 6.2832, sp = 0.08 + Math.random() * 0.22; V.parts.push({ x: x, y: y, vx: Math.cos(a) * sp * (flat ? 1.4 : 1), vy: Math.sin(a) * sp * (flat ? 0.6 : 1), g: 0.0006, t0: V.t, life: 500 + Math.random() * 400, c: i % 3 ? c : '#FFFFFF', s: i % 2 ? 4 : 6 }); } }
  function parts() { V.parts = V.parts.filter(function (p) { var e = V.t - p.t0; if (e > p.life) return false; var x = p.x + p.vx * e, y = p.y + p.vy * e + 0.5 * p.g * e * e; g.globalAlpha = 1 - e / p.life; g.fillStyle = p.c; g.fillRect(R(x / 2) * 2, R(y / 2) * 2, p.s, p.s); g.globalAlpha = 1; return true; }); }
  function toast() { var T = V.toast; if (!T || shellOn) return; var e = V.t - T.t0; if (e > 2400) { V.toast = null; return; } var w = tw(T.s, 22) + 40; plate(640 - w / 2, 440, w, 40, NAVY, BRASS); txt(T.s, 640, 467, 22, CREAM, 'center', { ow: 0 }); }

  /* ---------------- the captain's card (tap any captain): a clean game card ---------------- */
  function openCard(e) { V.card = { e: e, t0: V.t }; }
  /* 310-C: YOUR card in the game shows only what the game knows about you */
  function youCard(e, x, y, cw, tx, tw2) { var P = window.PLAYER || {}, bw = bestWave(), fr = P.fruit && P.fruit.id ? String(P.fruit.id).toUpperCase() : 'NONE YET', eq = P.equipped && P.equipped.weapon, w = null;
    (P.weapons || []).forEach(function (q) { if (q && q.id === eq) w = q; });
    var stats = [['BEST WAVE', bw ? comma(bw) : 'NONE YET'], ['SEA REACHED', 'SEA ' + seaOf(bw || 1)], ['FRUIT', fr], ['BOSSES BEATEN', comma(Math.max(P.bossesBeaten | 0, (P.hook && P.hook.boss) | 0))]];
    stats.forEach(function (s, i) { var sx = tx + (i % 2) * (tw2 / 2 + 4), sy = y + 122 + Math.floor(i / 2) * 68; plate(sx, sy, tw2 / 2 - 4, 62, '#0E1430', '#2E3C74'); txt(s[0], sx + 12, sy + 24, 18, MUTE, 'left', { ow: 0 }); fit(s[1], sx + 12, sy + 52, 30, tw2 / 2 - 28, CREAM, 'left'); });
    var by = y + 262, rc = w ? (['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'][w.rarity | 0] || CREAM) : MUTE; plate(tx, by, tw2, 106, '#0E1430', rc); txt('IN YOUR HAND', tx + 12, by + 24, 18, MUTE, 'left', { ow: 0 });
    fit(w ? w.name : 'NO WEAPON', tx + 12, by + 58, 30, tw2 - 24, rc); if (w) txt('GRADE ' + w.grade + '   POWER ' + comma(w.power | 0), tx + 12, by + 90, 22, CREAM, 'left');
    plate(x + cw - 52, y + 8, 44, 44, '#8A1E2A', '#FF5A4A'); txt('X', x + cw - 30, y + 41, 30, CREAM, 'center'); hit('cardx', x + cw - 56, y + 4, 52, 52, function () { V.card = null; }); }
  function card(t) { var C = V.card; if (!C) return; var e = C.e, b = board(), u = fast ? 1 : back((t - C.t0) / 260), cw = 620, ch = 400, x = (W - cw) / 2, y = R((H - ch) / 2 + (1 - u) * 40), isCrew = b.id === 'crew';
    g.fillStyle = 'rgba(6,8,24,0.72)'; g.fillRect(0, 0, W, H); hit('shade', 0, 0, W, H, function () { V.card = null; });
    plate(x, y, cw, ch, NAVY, e.you ? GOLD : BRASS, { hi: '#3A4C8A' }); hit('cardbody', x, y, cw, ch, function () { });
    /* a patch of the same dusk + deck for the figure to stand on */
    g.drawImage(BG, 60, 60, 100, 176, x + 16, y + 16, 200, 352); g.fillStyle = '#6A4226'; g.fillRect(x + 16, y + 320, 200, 48); g.fillStyle = '#B07A3A'; g.fillRect(x + 16, y + 320, 200, 4); g.fillStyle = INK; g.fillRect(x + 216, y + 16, 2, 352);
    var h = handle(e), tick = Math.floor(t / 100); g.fillStyle = 'rgba(10,18,38,0.45)'; g.fillRect(x + 116 - 40, y + 318, 80, 6); PEOPLE.draw(g, h, x + 112, y + 320, { anim: 'idle', tick: tick, k: 4 });
    var sd = e.you ? 77 : e.seed, tx = x + 236, tw2 = cw - 236 - 20, rq = e.rank ? 1 - (e.rank - 1) / Math.max(1, data().n) : 0.2, st = function (k, lo, hi) { return Math.round(lo * Math.pow(hi / lo, clamp(rq * 0.75 + hash(sd, k) * 0.25, 0, 1))); };
    fit(isCrew ? (e.you ? 'K0RSAIR' : nameOf(e.seed)) : e.name, tx, y + 52, 44, tw2 - 50, e.you ? GOLD : CREAM); txt(isCrew ? 'CAPTAIN OF ' + e.name : (e.title || 'SEA DOG'), tx, y + 80, 22, isCrew ? MUTE : RC[e.tr || 1]);
    if (e.rank) txt('#' + e.rank + ' ' + b.name, tx, y + 106, 20, '#FFE08A'); else txt((GM ? 'NOT RANKED YET: ' : '#100+ ') + b.name, tx, y + 106, 20, '#FFE08A');
    if (GM && e.you) { youCard(e, x, y, cw, tx, tw2); return; }
    var it = e.item || itemOf(st(31, 200, 400000), sd), stats = [['DEEPEST STAGE', b.id === 'deep' ? comma(e.val) : comma(st(32, 40, 1500))], ['BIGGEST HIT', b.id === 'hit' ? big(e.val) : big(st(33, 20000, 30000000))], ['FRUIT', pick(['EMBER', 'TIDE', 'STORM', 'GLOOM', 'FROST', 'NONE YET'], hash(sd, 36))], ['SEA REACHED', 'SEA ' + (1 + Math.floor(hash(sd, 35) * 6))]];
    stats.forEach(function (s, i) { var sx = tx + (i % 2) * (tw2 / 2 + 4), sy = y + 122 + Math.floor(i / 2) * 68; plate(sx, sy, tw2 / 2 - 4, 62, '#0E1430', '#2E3C74'); txt(s[0], sx + 12, sy + 24, 18, MUTE, 'left', { ow: 0 }); txt(s[1], sx + 12, sy + 52, 30, CREAM, 'left'); });
    var by = y + 262; plate(tx, by, tw2, 106, '#0E1430', RC[it.r]); txt('RAREST DROP', tx + 12, by + 24, 18, MUTE, 'left', { ow: 0 }); itemTile(it, tx + 12, by + 32, 104, 62, 3);
    fit(it.name, tx + 126, by + 54, 26, tw2 - 138, RC[it.r]); txt(RN[it.r] + '  GRADE ' + it.grade, tx + 126, by + 76, 20, CREAM); txt('LUCK x' + comma(it.luck), tx + 126, by + 98, 22, RC[it.r]); txt('1 IN ' + comma(it.odds), tx + tw2 - 12, by + 24, 18, MUTE, 'right', { ow: 0 });
    /* X, same corner as every pop-up */
    plate(x + cw - 52, y + 8, 44, 44, '#8A1E2A', '#FF5A4A'); txt('X', x + cw - 30, y + 41, 30, CREAM, 'center'); hit('cardx', x + cw - 56, y + 4, 52, 52, function () { V.card = null; }); }

  /* ---------------- frame + input ---------------- */
  function frame(now) { var dt = V.last ? Math.min(64, now - V.last) : 16; V.last = now; V.t += dt; V.scroll += (V.target - V.scroll) * Math.min(1, dt / 110); if (Math.abs(V.target - V.scroll) < 0.5) V.scroll = V.target;
    if (!V.drag || !V.drag.moved) V.target = clamp(R(V.target / RH) * RH, 0, V.max); V.hits = []; var t = V.t;
    try { g.save(); if (V.shake && t - V.shake < 260) { var k = 1 - (t - V.shake) / 260; g.translate(0, R(Math.sin((t - V.shake) / 18) * 3 * k) * 2); }
      g.drawImage(BG, 0, 0, 640, 264, 0, SY, 1280, 528); podium(t); toggles(); list(t); parts(); g.restore(); tabs(t); toast(); card(t); } catch (e) { if (ERR.length < 20) ERR.push('frame ' + e.message); try { g.restore(); } catch (x) { } }
    requestAnimationFrame(frame); }
  function setState(o) { var ch = false, k; for (k in o) if (S[k] !== o[k]) { S[k] = o[k]; ch = true; } if (!ch) return; V.openT = V.t; V.scroll = V.target = 0; V.card = null; V.lastLand = null; V.parts = []; }
  function pos(ev) { var b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  function find(p) { for (var i = V.hits.length - 1; i >= 0; i--) { var h = V.hits[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
  function bind() {
    cv.addEventListener('pointerdown', function (ev) { var p = pos(ev); V.drag = { y: p.y, s: V.target, moved: false, inList: !V.card && p.x > LX && p.y > LY && p.y < LB }; });
    cv.addEventListener('pointermove', function (ev) { var p = pos(ev), h = find(p); V.hover = h ? h.id : null; cv.style.cursor = h && h.id !== 'shade' && h.id !== 'cardbody' ? 'pointer' : 'default';
      if (V.drag && V.drag.inList && Math.abs(p.y - V.drag.y) > 8) { V.drag.moved = true; V.target = V.scroll = clamp(V.drag.s - (p.y - V.drag.y), 0, V.max); } });
    cv.addEventListener('pointerup', function (ev) { var p = pos(ev), d = V.drag; V.drag = null; if (d && d.moved) return; var h = find(p); if (h) { try { h.fn(); } catch (e) { ERR.push('click ' + h.id + ' ' + e.message); } } });
    cv.addEventListener('pointerleave', function () { V.hover = null; V.drag = null; });
    cv.addEventListener('wheel', function (ev) { if (V.card) return; ev.preventDefault(); V.target = clamp(V.target + (ev.deltaY > 0 ? 1 : -1) * RH * Math.max(1, R(Math.abs(ev.deltaY) / 100)), 0, V.max); }, { passive: false });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') V.card = null; if (ev.key === 'ArrowDown') V.target = clamp(V.target + RH * 3, 0, V.max); if (ev.key === 'ArrowUp') V.target = clamp(V.target - RH * 3, 0, V.max); if (ev.key === 'Home') V.target = 0; if (ev.key === 'End') V.target = V.max; }); }

  function open(st, opts) { opts = opts || {}; stage = st;
    if (window.SHELL && SHELL.mount && !opts.noshell) { try { SHELL.routes.leaderboard = SHELL.routes.leaderboard || '../ranks/index.html'; SHELL.mount({ page: 'leaderboard', stage: st, fit: true, body: true, persist: !opts.fresh, title: 'LEADERBOARDS' }); host = SHELL.body; shellOn = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; st.appendChild(host); }
    cv = mk(W, H); cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated;touch-action:none'; host.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (opts.set) for (var k in opts.set) if (opts.set[k] !== undefined) S[k] = opts.set[k];
    bakeIcons(); bakeBg(); bind(); V.openT = 0; if (opts.me) setTimeout(findMe, fast ? 30 : 1500); requestAnimationFrame(frame); }

  window.PAGE_RANKS = { open: open, BOARDS: BOARDS, test: {
    state: function () { var d = data(); return { board: S.board, scope: S.scope, period: S.period, f2p: S.f2p, n: d.n, inside: d.inside, youRank: d.you.rank, youVal: d.you.val, gap: d.gap, pinned: d.inside ? '#' + d.you.rank : '#100+', top: d.rows.slice(0, 3).map(function (e) { return e.name + ' ' + e.val; }), last: d.last, scroll: Math.round(V.scroll), max: Math.round(V.max), youVisible: youVisible(d), card: V.card ? V.card.e.name : null, sorted: d.rows.every(function (e, i) { return !i || d.rows[i - 1].val >= e.val; }), unique: Object.keys(d.rows.reduce(function (o, e) { o[e.name] = 1; return o; }, {})).length === d.rows.length, errors: ERR.concat(window.PEOPLE ? PEOPLE.errors : []) }; },
    rects: function () { var o = {}; V.hits.forEach(function (h) { o[h.id] = [h.x + h.w / 2, h.y + h.h / 2 + 60, h.w, h.h]; }); return o; },
    set: setState, findMe: findMe, get fast() { return fast; }, set fast(v) { fast = !!v; } } };
})();
