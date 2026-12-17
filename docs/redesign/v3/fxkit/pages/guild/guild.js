/* GUILD page (pages/guild, brief 271 + owner 275 'Own page for guilds yes', 2026-12-17, Fable helper). ALL DATA IS MOCK.
   Your guild: flag, name, level, rank, members (faces from people.js) by this week's damage, THE WEEKLY GUILD BOSS that every member chips at, three guild chests
   along the week's damage, and a JOIN / MAKE YOUR OWN screen (?state=none). The top of this file is the RANKS page's helper block, copied (text, plates, portholes, flags).
   window.PAGE_GUILD = { open, test: { state(), rects(), fast } } */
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
    for (var m = 0; m < 3; m++) { var c = mk(15, 10), q = c.getContext('2d'), M = MEDAL[m];
      poly(q, [[0, 2], [3, 5], [7, 0], [8, 0], [12, 5], [15, 2], [14, 10], [1, 10]], M[0]); r(q, 1, 8, 13, 2, M[2]); r(q, 2, 7, 11, 1, M[1]); r(q, 7, 1, 1, 3, M[1]); r(q, 1, 3, 1, 2, M[1]);
      if (m === 0) { r(q, 7, 5, 2, 2, '#FF2E63'); r(q, 3, 6, 1, 1, '#19D3C5'); r(q, 11, 6, 1, 1, '#19D3C5'); } CROWN.push(outline(c)); }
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

  function burst(x, y, c, n, flat) { if (fast) return; for (var i = 0; i < n; i++) { var a = flat ? Math.PI + Math.random() * Math.PI : Math.random() * 6.2832, sp = 0.08 + Math.random() * 0.22; V.parts.push({ x: x, y: y, vx: Math.cos(a) * sp * (flat ? 1.4 : 1), vy: Math.sin(a) * sp * (flat ? 0.6 : 1), g: 0.0006, t0: V.t, life: 500 + Math.random() * 400, c: i % 3 ? c : '#FFFFFF', s: i % 2 ? 4 : 6 }); } }
  function parts() { V.parts = V.parts.filter(function (p) { var e = V.t - p.t0; if (e > p.life) return false; var x = p.x + p.vx * e, y = p.y + p.vy * e + 0.5 * p.g * e * e; g.globalAlpha = 1 - e / p.life; g.fillStyle = p.c; g.fillRect(R(x / 2) * 2, R(y / 2) * 2, p.s, p.s); g.globalAlpha = 1; return true; }); }
  function pos(ev) { var b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  function find(p) { for (var i = V.hits.length - 1; i >= 0; i--) { var h = V.hits[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
  /* ================= GUILD page code (the helpers above are the RANKS page's own: text, plates, portholes, faces, flags) ================= */
  var LIME = ['#7CEB3A', '#B4FF62', '#E8FFC0', '#3E9A1E'], HONEY = ['#FFC83A', '#FFE27A', '#FFF6C8', '#B87A10'], REDP = ['#E03A4A', '#FF7A8A', '#FFC0C8', '#8A1E2A'];
  var FCOL = ['#C8323C', '#2A6ACC', '#1E8A5A', '#8A3AB0', '#E0A040', '#1A1A2A', '#D4DEEA', '#19A0A0'], PATN = ['LOW BAND', 'SIDE BAND', 'STRIPE', 'WEDGE'], EMBN = ['SKULL', 'ANCHOR', 'STAR', 'MOON'];
  var BOSS_MAX = 10000000, CHESTS = [[0.25, 'REGULAR CHEST', '10 GEMS', 10], [0.6, 'GOLD CHEST', '25 GEMS', 25], [1, 'DEEP-SEA CHEST', '60 GEMS', 60]], CREATE_COST = 50000;
  var G = null, GV = { shown: 0, hitT: -1e9, floats: [], mscroll: 0, mtarget: 0, mmax: 0, mk: { a: 0, b: 0, c1: 0, c2: 6, p: 0, e: 0 }, bossH: null, mode: 'home' };
  function gname(seed) { return 'THE ' + pick(CA, hash(Math.floor(hash(seed, 201) * 1e9), 5)) + ' ' + pick(CB, hash(Math.floor(hash(seed, 202) * 1e9), 6)); }
  function uname(seed) { var u = function (k) { return hash(seed, 100 + k); }, a = pick(NA, u(1)), b = pick(NB, u(2)), f = Math.floor(u(3) * 7), n = Math.floor(u(4) * 90) + 7, yr = 2008 + Math.floor(u(5) * 9);
    return f === 0 ? a + b + '_' + yr : f === 1 ? a + '_' + b + n : f === 2 ? 'xX' + a + b + 'Xx' : f === 3 ? a.charAt(0).toUpperCase() + a.slice(1) + b.charAt(0).toUpperCase() + b.slice(1) : f === 4 ? 'ii' + a + b + 'ii' : f === 5 ? 'not_a_' + b + n : a + b + n; }
  /* A FLAG AT THE GAME'S PIXEL SIZE: drawn natively at w x h art px (shown at 2x like everything else), never a small flag blown up. */
  function flag2(c1, c2, k, em, w, h) { w = w || 96; h = h || 64; var key = 'f' + [c1, c2, k, em, w, h].join('_'); if (flagC[key]) return flagC[key]; var c = mk(w, h), q = c.getContext('2d'), a = FCOL[c1], b = FCOL[c2], u = h / 16; if (a === b) b = '#FFF4D0';
    function sh(col, d) { var n = parseInt(col.slice(1), 16), f = function (s2) { return clamp(((n >> s2) & 255) + d, 0, 255); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }
    r(q, 0, 0, w, h, a); if (k === 0) { r(q, 0, h * 0.62, w, h * 0.38, b); r(q, 0, h * 0.62, w, 1, sh(b, 40)); } else if (k === 1) { r(q, 0, 0, w / 3, h, b); r(q, w / 3 - 1, 0, 1, h, sh(b, -50)); } else if (k === 2) { r(q, 0, h * 0.38, w, h * 0.24, b); r(q, 0, h * 0.38, w, 1, sh(b, 40)); } else { poly(q, [[0, 0], [w / 2, h / 2], [0, h]], b); }
    r(q, 0, 0, w, 1, sh(a, 50)); r(q, 0, h - Math.max(1, R(u)), w, Math.max(1, R(u)), sh(a, -45)); for (var x = R(w * 0.3); x < w; x += R(w * 0.24)) r(q, x, 1, Math.max(1, R(u * 0.6)), h - 2, sh(a, -22));
    var e1 = (a === '#D4DEEA' || a === '#E0A040') ? '#1A1A2A' : '#FFF4D0', e2 = e1 === '#FFF4D0' ? '#C8B890' : '#3A3A5A', cx = w * 0.6, cy = h * 0.47, s2 = h / 16;
    /* the emblem is drawn on its own layer and gets a 1-art-px dark edge, so a light emblem still reads on a light stripe */
    var base = q, lay = mk(w, h); q = lay.getContext('2d');
    if (em === 0) { disc(q, cx, cy - s2, 4.4 * s2, e1); r(q, cx - 2.6 * s2, cy + 2 * s2, 5.4 * s2, 2.6 * s2, e1); r(q, cx - 2.4 * s2, cy - 1.6 * s2, 1.8 * s2, 2 * s2, a); r(q, cx + 0.8 * s2, cy - 1.6 * s2, 1.8 * s2, 2 * s2, a); r(q, cx - 0.4 * s2, cy + 1 * s2, 1 * s2, 1 * s2, a); for (var t2 = -2; t2 <= 2; t2 += 2) r(q, cx + t2 * s2 - 0.3 * s2, cy + 3.2 * s2, 0.7 * s2, 1.4 * s2, a); r(q, cx - 3.4 * s2, cy - 4.4 * s2, 3 * s2, 1 * s2, e2); }
    else if (em === 1) { r(q, cx - 0.8 * s2, cy - 4.6 * s2, 1.8 * s2, 9.6 * s2, e1); disc(q, cx, cy - 5 * s2, 1.6 * s2, e1); disc(q, cx, cy - 5 * s2, 0.7 * s2, a); r(q, cx - 3 * s2, cy - 2.6 * s2, 6.2 * s2, 1.4 * s2, e1); poly(q, [[cx - 4.6 * s2, cy + 1.4 * s2], [cx - 3 * s2, cy + 1.4 * s2], [cx, cy + 3.6 * s2], [cx + 3.2 * s2, cy + 1.4 * s2], [cx + 4.8 * s2, cy + 1.4 * s2], [cx + 0.2 * s2, cy + 5.6 * s2]], e1); r(q, cx - 5 * s2, cy + 0.2 * s2, 1.4 * s2, 1.6 * s2, e1); r(q, cx + 3.8 * s2, cy + 0.2 * s2, 1.4 * s2, 1.6 * s2, e1); }
    else if (em === 2) { var pts = []; for (var i2 = 0; i2 < 10; i2++) { var an = -Math.PI / 2 + i2 * Math.PI / 5, rr = (i2 % 2 ? 2.3 : 5.6) * s2; pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]); } poly(q, pts, e1); poly(q, [[cx, cy - 5.6 * s2], [cx + 1.3 * s2, cy - 1.8 * s2], [cx, cy], [cx - 1.3 * s2, cy - 1.8 * s2]], e2); }
    else { disc(q, cx - 0.6 * s2, cy, 5 * s2, e1); disc(q, cx + 1.6 * s2, cy - 1.2 * s2, 4.2 * s2, a); r(q, cx + 3.6 * s2, cy - 4.4 * s2, 1 * s2, 1 * s2, e1); r(q, cx + 5 * s2, cy + 1.4 * s2, 0.8 * s2, 0.8 * s2, e1); }
    var sil = mk(w, h), sq = sil.getContext('2d'); sq.drawImage(lay, 0, 0); sq.globalCompositeOperation = 'source-in'; sq.fillStyle = e1 === '#FFF4D0' ? '#0A1226' : '#FFF4D0'; sq.fillRect(0, 0, w, h); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (o) { base.drawImage(sil, o[0], o[1]); }); base.drawImage(lay, 0, 0);
    return (flagC[key] = c); }
  function flagOf(o, w, h) { return flag2(o.c1, o.c2, o.p, o.e, w, h); }
  function seedFlag(seed) { var hh = function (k) { return hash(Math.floor(hash(seed, k) * 1e9), k + 11); }; return { c1: Math.floor(hh(1) * 8), c2: Math.floor(hh(2) * 8), p: Math.floor(hh(3) * 4), e: Math.floor(hh(4) * 4) }; }
  function mockGuild(name, fl, solo) { var ms = [], i; if (!solo) for (i = 0; i < 23; i++) { var sd = 3000 + i * 97; ms.push({ seed: sd, rank: 50, name: uname(sd), role: i === 0 ? 'CAPTAIN' : i < 4 ? 'MATE' : 'MEMBER', dmg: Math.round(620000 * Math.pow(0.84, i) * (0.8 + hash(sd, 3) * 0.4)) + 900, on: hash(sd, 8) < 0.4 }); }
    ms.push({ you: true, seed: 0, rank: 50, name: (window.PLAYER && PLAYER.name) || 'K0RSAIR', role: solo ? 'CAPTAIN' : 'MEMBER', dmg: solo ? 0 : 212400, on: true });
    var g2 = { name: name, flag: fl, level: solo ? 1 : 7, rank: solo ? 0 : 212, members: ms, claimed: [solo ? false : true, false, false], cap: 30 }; g2.dealt = ms.reduce(function (s, m) { return s + m.dmg; }, 0); sortM(g2); return g2; }
  function sortM(g2) { g2.members.sort(function (a, b) { return b.dmg - a.dmg; }); }
  function pill(x, y, w, h, P, hv) { x = R(x / 2) * 2; y = R(y / 2) * 2 - (hv ? 2 : 0); w = R(w / 2) * 2; h = R(h / 2) * 2; g.fillStyle = INK; g.fillRect(x + 6, y, w - 12, h + 2); g.fillRect(x + 2, y + 2, w - 4, h - 2); g.fillRect(x, y + 6, w, h - 10);
    g.fillStyle = P[3]; g.fillRect(x + 6, y + 2, w - 12, h - 2); g.fillRect(x + 2, y + 6, w - 4, h - 10); g.fillStyle = P[0]; g.fillRect(x + 6, y + 2, w - 12, h - 8); g.fillRect(x + 2, y + 6, w - 4, h - 14);
    g.fillStyle = hv ? P[2] : P[1]; g.fillRect(x + 6, y + 4, w - 12, R(h * 0.36 / 2) * 2); g.fillStyle = P[2]; g.fillRect(x + 8, y + 4, w - 16, 2); return y; }
  function btn(id, s, x, y, w, h, P, px, fn) { var yy = pill(x, y, w, h, P, V.hover === id); txt(s, x + w / 2, yy + h / 2 + px * 0.32, px, '#FFFFFF', 'center'); hit(id, x, y, w, h, fn); }
  /* the flag flies: columns of 2 art px rise and fall by whole art px; a dark outline follows the cloth */
  function wavedFlag(fl, x, y, k, t) { var w = fl.width, h = fl.height, cx, dy; g.fillStyle = INK; for (cx = 0; cx < w; cx += 2) { dy = R(Math.sin(t / 300 - cx * 0.11) * (cx / w) * 4) * k; g.fillRect(x + cx * k, y + dy - k, 2 * k, h * k + 2 * k); } dy = R(Math.sin(t / 300 - w * 0.11) * 4) * k; g.fillRect(x + w * k, y + dy, k, h * k);
    for (cx = 0; cx < w; cx += 2) { dy = R(Math.sin(t / 300 - cx * 0.11) * (cx / w) * 4) * k; g.drawImage(fl, cx, 0, 2, h, x + cx * k, y + dy, 2 * k, h * k); if (Math.sin(t / 300 - cx * 0.11 + 1.2) > 0.75) { g.fillStyle = 'rgba(10,18,38,0.16)'; g.fillRect(x + cx * k, y + dy, 2 * k, h * k); g.fillStyle = INK; } } }
  var CHS = {};
  function chestSpr(type, open, rar) { var key = type + open + rar; if (CHS[key]) return CHS[key]; var c = mk(160, 150), q = c.getContext('2d'), x0 = 999, y0 = 999, x1 = 0, y1 = 0, p;
    try { window.CHEST4.draw(q, type, 80, 140, { open: open, rar: rar, heap: open ? 1 : -1 }); } catch (e) { if (ERR.length < 5) ERR.push('chest ' + e.message); r(q, 40, 90, 80, 50, '#8A5A2E'); }
    var d = q.getImageData(0, 0, 160, 150).data; for (p = 0; p < d.length; p += 4) if (d[p + 3] > 0) { var xx = (p / 4) % 160, yy = Math.floor(p / 4 / 160); x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); }
    var o = mk(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return (CHS[key] = o); }
  var GBG;
  function bakeG() { var c = mk(640, 292), q = c.getContext('2d'), i, sky = ['#2A1E5A', '#3A2468', '#552C78', '#7A3A80', '#A84A7A', '#D8686A', '#F08A5A', '#FFB05A'], bh = 150 / sky.length; for (i = 0; i < sky.length; i++) r(q, 0, i * bh, 640, bh + 1, sky[i]);
    for (i = 0; i < 40; i++) r(q, hash(i, 1) * 640, hash(i, 2) * 50, 1, 1, '#C8B0E8'); disc(q, 300, 120, 34, '#FFE9A0'); disc(q, 300, 120, 28, '#FFF6D0');
    var sea = ['#F0A060', '#C8707A', '#8A4A8A', '#5A3A88', '#3A2E78']; for (i = 0; i < sea.length; i++) r(q, 0, 150 + i * 9, 640, 10, sea[i]); for (i = 0; i < 60; i++) r(q, hash(i, 5) * 640, 152 + hash(i, 6) * 40, 4 + hash(i, 7) * 10, 1, '#FFD27A');
    r(q, 0, 192, 640, 100, '#6A4226'); r(q, 0, 192, 640, 2, '#B07A3A'); for (i = 0; i < 640; i += 38) r(q, i + 6, 195, 1, 97, '#4A2C16'); for (i = 206; i < 292; i += 14) r(q, 0, i, 640, 1, '#553218'); GBG = c; }
  function weekLeft() { var n = new Date(), d = (8 - n.getUTCDay()) % 7 || 7, end = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + d), ms = end - n.getTime(), dd = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5); return dd + ' D ' + hh + ' H'; }

  function home(t) { var i; g.drawImage(GBG, 0, 0, 640, 292, 0, 0, 1280, 584);
    /* LEFT: the flag on its mast, the name, the numbers */
    var fl = flagOf(G.flag, 132, 88); g.fillStyle = 'rgba(10,14,40,0.55)'; g.fillRect(0, 0, 334, H); g.fillStyle = INK; g.fillRect(334, 0, 2, H); g.fillStyle = INK; g.fillRect(34, 14, 12, 250); g.fillStyle = '#B07A3A'; g.fillRect(36, 16, 8, 246); g.fillStyle = '#D8A860'; g.fillRect(36, 16, 2, 246); g.fillStyle = INK; g.fillRect(30, 6, 20, 12); g.fillStyle = GOLD; g.fillRect(32, 8, 16, 8); wavedFlag(fl, 46, 30, 2, t);
    fit(G.name, 20, 306, 40, 300, GOLD); txt('GUILD LEVEL ' + G.level, 20, 336, 24, CREAM); txt(G.rank ? 'RANK #' + G.rank + ' OF ALL GUILDS' : 'NOT RANKED YET', 20, 364, 22, '#FFE08A'); txt(G.members.length + ' / ' + G.cap + ' MEMBERS', 20, 392, 22, MUTE);
    var on = G.members.filter(function (m) { return m.on; }).length; g.fillStyle = INK; g.fillRect(20, 406, 14, 14); g.fillStyle = '#5CE06A'; g.fillRect(22, 408, 10, 10); txt(on + ' ONLINE NOW', 42, 420, 22, '#5CE06A');
    btn('invite', 'INVITE A FRIEND', 16, 452, 302, 52, BLUE, 24, function () { say('DEMO: ROBLOX WOULD OPEN YOUR FRIEND LIST.'); }); btn('leave', 'LEAVE', 16, 516, 146, 48, REDP, 24, function () { GV.mode = 'join'; V.openT = V.t; keepG(null); say((GM ? 'YOU LEFT ' : 'DEMO: YOU LEFT ') + G.name + '.'); }); btn('ranks', 'GUILD RANKS', 172, 516, 146, 48, ['#3A4C9A', '#5A6CC0', '#9FB0E8', '#1C2850'], 22, function () { if (window.SHELL && SHELL.go) { try { SHELL.routes.leaderboard = '../ranks/index.html?board=crew'; SHELL.go('leaderboard'); } catch (e) { } } });
    /* MIDDLE: the weekly boss everyone chips at */
    var mx = 348, mw = 500; GV.shown += (G.dealt - GV.shown) * 0.12; if (Math.abs(G.dealt - GV.shown) < 50) GV.shown = G.dealt; var frac = clamp(GV.shown / BOSS_MAX, 0, 1), ht = t - GV.hitT, tick = Math.floor(t / 100);
    fit('GUILD BOSS: THE HARBOUR WARDEN', mx, 36, 30, mw - 130, CREAM); txt('NEW IN ' + weekLeft(), mx + mw, 36, 20, '#FFE08A', 'right');
    /* the bar: what is left of him, in red; every member's hits take it down */
    g.fillStyle = INK; g.fillRect(mx, 46, mw, 40); g.fillStyle = '#3A0E18'; g.fillRect(mx + 4, 50, mw - 8, 32); var lw = R((mw - 8) * (1 - frac) / 2) * 2; g.fillStyle = '#E03A4A'; g.fillRect(mx + 4, 50, lw, 32); g.fillStyle = '#FF7A8A'; g.fillRect(mx + 4, 50, lw, 6); g.fillStyle = '#8A1E2A'; g.fillRect(mx + 4, 76, lw, 6);
    if (ht < 500) { g.fillStyle = 'rgba(255,244,208,' + (0.8 * (1 - ht / 500)).toFixed(2) + ')'; g.fillRect(mx + 4 + lw, 50, 14, 32); } for (i = 1; i < 10; i++) { g.fillStyle = INK; g.fillRect(mx + 4 + R((mw - 8) * i / 10), 50, 2, 32); }
    txt(comma(BOSS_MAX - GV.shown) + ' LEFT', mx + mw / 2, 75, 26, '#FFFFFF', 'center'); txt('THE GUILD HAS DEALT', mx, 114, 20, MUTE); txt(comma(GV.shown), mx, 142, 30, GOLD);
    /* the scene: the Warden on the quay, members swinging at him */
    if (!GV.bossH) { try { GV.bossH = PEOPLE.boss('brasswick'); } catch (e) { ERR.push('boss ' + e.message); } }
    var bx = mx + 350, by = 472, shx = ht < 260 ? R(Math.sin(ht / 22) * 3) * 2 : 0; g.fillStyle = 'rgba(10,18,38,0.4)'; g.fillRect(bx - 150, by - 4, 300, 8); if (GV.bossH) PEOPLE.draw(g, GV.bossH, bx + shx, by, { anim: ht < 400 ? 'stagger' : 'idle', tick: tick, k: 2, flip: true });
    G.members.slice(0, 3).forEach(function (m, j) { var hx = mx + 196 + j * 30, hy = 458 + (j % 2) * 20; PEOPLE.draw(g, handle(m), hx, hy, { size: 'small', anim: 'train', tick: Math.floor(t / 200) + j, k: 2 }); });
    GV.floats = GV.floats.filter(function (f) { var e = t - f.t0; if (e > 900) return false; g.globalAlpha = 1 - Math.pow(e / 900, 3); txt(f.s, f.x, f.y - e * 0.08, 40, GOLD, 'center', { ow: 8 }); g.globalAlpha = 1; return true; });
    /* 316: the ONE gold NEXT in a guild: HIT THE WARDEN. In the game it opens the fight (the fight's damage feeding this bar is ROADMAP, not wired); ?dev=1 or outside the shell it is the test hit (289). */
    btn('hitboss', 'HIT THE WARDEN', mx, 498, 196, 66, HONEY, 28, function () { if (window.SHELL && SHELL.go && !SHELL.dev && shellOn) { try { SHELL.go('fight'); } catch (e) { hitBoss(); } } else hitBoss(); });
    /* the guild chests: the NEXT one stands on the quay as the game's own chest (CHEST4) at the game's pixel size; the track shows all three steps */
    var nx = 0; while (nx < 2 && G.claimed[nx]) nx++; var cdef = CHESTS[nx], cgot = frac >= cdef[0], ccl = G.claimed[nx], csp = chestSpr(['regular', 'gold', 'deepsea'][nx], ccl ? 1 : 0, [1, 4, 5][nx]), ccx = mx + 96, cby = 486, cbob = cgot && !ccl ? R(Math.sin(t / 220) * 2) * 2 : 0;
    g.fillStyle = 'rgba(10,18,38,0.4)'; g.fillRect(ccx - csp.width, cby - 4, csp.width * 2, 8); g.drawImage(csp, ccx - csp.width, cby - csp.height * 2 - cbob, csp.width * 2, csp.height * 2);
    txt(ccl ? 'ALL CLAIMED' : cgot ? 'CLAIM!' : 'NEXT CHEST AT ' + Math.round(cdef[0] * 100) + '%', ccx, cby - csp.height * 2 - 12 - cbob, cgot && !ccl ? 30 : 22, cgot && !ccl ? GOLD : CREAM, 'center');
    hit('chest', ccx - csp.width, cby - csp.height * 2 - 40, csp.width * 2, csp.height * 2 + 44, function () { claimChest(nx, ccx, cby - 60); });
    var cy0 = 548, tx0 = mx + 216, tw0 = mw - 226; plate(mx + 204, 496, mw - 200, 80, 'rgba(14,20,48,0.86)', '#4A5A9A'); txt('GUILD CHESTS THIS WEEK', tx0, 522, 20, MUTE, 'left', { ow: 0 }); g.fillStyle = INK; g.fillRect(tx0, cy0, tw0, 20); g.fillStyle = '#2A1A10'; g.fillRect(tx0 + 2, cy0 + 2, tw0 - 4, 16); g.fillStyle = GOLD; g.fillRect(tx0 + 2, cy0 + 2, R((tw0 - 4) * frac / 2) * 2, 16); g.fillStyle = '#FFF2A0'; g.fillRect(tx0 + 2, cy0 + 2, R((tw0 - 4) * frac / 2) * 2, 4);
    CHESTS.forEach(function (c, j2) { var px2 = tx0 + R((tw0 - 4) * c[0] / 2) * 2 - (j2 === 2 ? 4 : 0), got = frac >= c[0]; g.fillStyle = INK; g.fillRect(px2 - 2, cy0 - 6, 8, 32); g.fillStyle = G.claimed[j2] ? '#5CE06A' : got ? GOLD : '#9FB0D8'; g.fillRect(px2, cy0 - 4, 4, 28); txt(G.claimed[j2] ? 'GOT' : Math.round(c[0] * 100) + '%', px2 + (j2 === 2 ? 4 : 2), cy0 - 10, 18, G.claimed[j2] ? '#5CE06A' : got ? GOLD : MUTE, j2 === 2 ? 'right' : 'center', { ow: 0 }); });
    /* RIGHT: the members, by what they dealt this week */
    var rx = 862, rw2 = 406, top = 44, rh = 64, vis = 448; g.fillStyle = 'rgba(10,14,40,0.62)'; g.fillRect(rx - 8, 0, rw2 + 18, H); txt('MEMBERS', rx, 32, 26, GOLD); txt('DAMAGE THIS WEEK', rx + rw2 - 12, 32, 20, MUTE, 'right');
    GV.mmax = Math.max(0, G.members.length * rh - vis); GV.mtarget = clamp(R(GV.mtarget / rh) * rh, 0, Math.ceil(GV.mmax / rh) * rh); GV.mscroll += (GV.mtarget - GV.mscroll) * 0.2; if (Math.abs(GV.mtarget - GV.mscroll) < 0.5) GV.mscroll = GV.mtarget;
    g.save(); g.beginPath(); g.rect(rx - 4, top, rw2 + 8, vis); g.clip(); G.members.forEach(function (m, j) { var y = top + j * rh - R(GV.mscroll); if (y > H || y + rh < top) return; var u = fast ? 1 : eo((t - V.openT - 100 - Math.min(j, 8) * 50) / 320); if (u <= 0) return; g.globalAlpha = clamp(u * 1.4, 0, 1); var x = rx + R((1 - u) * 60), id = 'mem' + j;
      plate(x, y, rw2 - 14, rh - 4, m.you ? '#3A2E0E' : V.hover === id ? '#26346A' : (j % 2 ? NAVY : NAVY2), m.you ? GOLD : '#2E3C74'); txt('' + (j + 1), x + 24, y + 40, 26, j < 3 ? '#FFE08A' : MUTE, 'center'); g.drawImage(face(m), x + 40, y - 2, 64, 64);
      g.fillStyle = INK; g.fillRect(x + 90, y + 42, 14, 14); g.fillStyle = m.on ? '#5CE06A' : '#5A6478'; g.fillRect(x + 92, y + 44, 10, 10);
      fit(m.name + (m.you ? ' (YOU)' : ''), x + 110, y + 28, 24, 170, m.you ? GOLD : CREAM); txt(m.role, x + 110, y + 50, 18, m.role === 'CAPTAIN' ? GOLD : m.role === 'MATE' ? '#4AA0FF' : MUTE); txt(big(m.dmg), x + rw2 - 28, y + 40, 28, m.you ? GOLD : CREAM, 'right'); g.globalAlpha = 1;
      (function (mm) { hit(id, rx, Math.max(y, top), rw2 - 14, rh - 4, function () { say(mm.name + ': ' + comma(mm.dmg) + ' DAMAGE THIS WEEK.'); }); })(m); }); g.restore();
    /* 316: YOUR row, pinned under the list (always seen, as on ranks) */
    var yj = G.members.findIndex(function (m) { return m.you; }), ym = G.members[yj], py = top + vis + 8; g.fillStyle = GOLD; g.fillRect(rx, py - 6, rw2 - 14, 2);
    plate(rx, py, rw2 - 14, rh - 4, '#3A2E0E', GOLD); txt('' + (yj + 1), rx + 24, py + 40, 26, GOLD, 'center'); g.drawImage(face(ym), rx + 40, py - 2, 64, 64);
    fit(ym.name + ' (YOU)', rx + 110, py + 28, 24, 170, GOLD); txt('YOUR DAMAGE THIS WEEK', rx + 110, py + 50, 18, '#FFE08A'); txt(big(ym.dmg), rx + rw2 - 28, py + 40, 28, GOLD, 'right');
    if (GV.mmax > 0) { var sbh = Math.max(40, vis * vis / (G.members.length * rh)), sby = top + (vis - sbh) * (GV.mscroll / GV.mmax); g.fillStyle = '#0E1430'; g.fillRect(rx + rw2 - 8, top, 8, vis); g.fillStyle = BRASS; g.fillRect(rx + rw2 - 8, R(sby), 8, R(sbh)); } }
  function claimChest(j, x, y) { var c = CHESTS[j], fr = G.dealt / BOSS_MAX; if (G.claimed[j]) say('EVERY CHEST OF THIS WEEK IS CLAIMED.'); else if (fr < c[0]) say(c[1] + ' (' + c[2] + ') AT ' + comma(BOSS_MAX * c[0]) + ' DAMAGE.'); else { G.claimed[j] = true; burst(x, y, GOLD, 26); if (shellOn && window.SHELL && SHELL.coins) { try { SHELL.coins(x, y + 60, c[3], 'gems'); } catch (e) { } } say(c[1] + ': +' + c[2] + ' FOR EVERY MEMBER.'); } }
  function hitBoss() { var you = G.members.filter(function (m) { return m.you; })[0], d = Math.min(BOSS_MAX - G.dealt, 60000 + Math.floor(Math.random() * 340000)); if (d <= 0) { say('THE WARDEN IS DOWN. A NEW BOSS COMES IN ' + weekLeft() + '.'); return; } you.dmg += d; G.dealt += d; sortM(G); GV.hitT = V.t; GV.floats.push({ s: comma(d), x: 348 + 350 + (Math.random() - 0.5) * 80, y: 240, t0: V.t }); burst(348 + 330, 330, '#FFE08A', 18); }

  /* no guild yet: join one or make one. A name is built from two word wheels (no typing: nothing rude can be written). */
  var OPEN = [5101, 5202, 5303, 5404];
  /* 310-C (his item): IN THE GAME (state.js PLAYER_GAME) a new player is in NO guild: the page opens on NO GUILD YET + the guilds to join. Joining or making one is
     PLAYER.guild = { seed | null, name, flag, n, rank, solo } (kept by the shell's save); LEAVE sets it back to null. Your own damage starts at 0 (you have not hit their boss);
     the other members stay mock (ALL DATA IS MOCK). Outside the game the demo guild is as before. */
  var GM = window.PLAYER_GAME === true;
  function joinG(sd, n, rk) { G = mockGuild(gname(sd), seedFlag(sd)); G.members = G.members.filter(function (m, j) { return m.you || j < n - 1; }); if (GM) G.members.forEach(function (m) { if (m.you) m.dmg = 0; });
    sortM(G); G.dealt = G.members.reduce(function (s2, m) { return s2 + m.dmg; }, 0); G.rank = rk; G.claimed = [false, false, false]; }
  function keepG(o) { if (!GM || !window.PLAYER) return; PLAYER.guild = o; try { PLAYER.changed('guild'); } catch (e) { } try { if (window.SHELL && SHELL.save) SHELL.save(); } catch (e) { } }
  var BLUE = ['#3A4C9A', '#5A6CC0', '#9FB0E8', '#1C2850'];
  /* 316 (page gate): NO GUILD is a PLACE: the weekly guild boss stands on the quay, three pirates of a guild hit him, the chest they share beside them. */
  function joinScene(t) { g.drawImage(GBG, 0, 0, 640, 292, 0, 0, 1280, 584);
    if (!GV.bossH) { try { GV.bossH = PEOPLE.boss('brasswick'); } catch (e) { ERR.push('boss ' + e.message); } }
    if (!GV.jm) GV.jm = mockGuild('THE CREW', seedFlag(5101)).members.filter(function (m) { return !m.you; }).slice(0, 3);
    var bx = 404, by = 548, tick = Math.floor(t / 100); g.fillStyle = 'rgba(10,18,38,0.4)'; g.fillRect(bx - 150, by - 4, 300, 8); if (GV.bossH) PEOPLE.draw(g, GV.bossH, bx, by, { anim: 'idle', tick: tick, k: 2, flip: true });
    GV.jm.forEach(function (m, j) { PEOPLE.draw(g, handle(m), 196 + j * 34, 530 + (j % 2) * 18, { size: 'small', anim: 'train', tick: Math.floor(t / 200) + j, k: 2 }); });
    var csp = chestSpr('gold', 0, 4), ccx = 92, cby = 556, cb = R(Math.sin(t / 260) * 2) * 2; g.fillStyle = 'rgba(10,18,38,0.4)'; g.fillRect(ccx - csp.width, cby - 4, csp.width * 2, 8); g.drawImage(csp, ccx - csp.width, cby - csp.height * 2 - cb, csp.width * 2, csp.height * 2);
    plate(16, 12, 544, 110, 'rgba(14,20,48,0.9)', '#4A5A9A'); txt('NO GUILD YET', 34, 54, 40, GOLD); txt('A GUILD FIGHTS ONE BOSS TOGETHER EVERY WEEK', 34, 84, 22, CREAM); txt('AND EVERY MEMBER GETS HIS CHESTS.', 34, 108, 22, CREAM);
    plate(222, 140, 336, 40, 'rgba(14,20,48,0.86)', '#E03A4A'); txt("THIS WEEK: THE HARBOUR WARDEN", 390, 168, 20, '#FFB0B8', 'center', { ow: 0 }); }
  function join(t) { joinScene(t);
    var px0 = 580, pw = 684; plate(px0, 12, pw, 560, 'rgba(14,20,48,0.92)', '#4A5A9A'); txt('PICK A GUILD', px0 + 20, 52, 32, GOLD); txt('TAP JOIN: YOU ARE IN AT ONCE', px0 + pw - 20, 50, 20, MUTE, 'right', { ow: 0 });
    var info = OPEN.map(function (sd) { return { sd: sd, n: 9 + Math.floor(hash(sd, 9) * 20), rk: 40 + Math.floor(hash(sd, 10) * 900) }; }), best = 0; info.forEach(function (o, i) { if (o.rk < info[best].rk) best = i; });
    info.forEach(function (o, i) { var sd = o.sd, n = o.n, rk = o.rk, y = 70 + i * 104, u = fast ? 1 : eo((t - V.openT - i * 70) / 300), x = px0 + 16 + R((1 - u) * 60), fl = flagOf(seedFlag(sd), 48, 28), top1 = i === best; if (u <= 0) return; g.globalAlpha = u;
      plate(x, y, pw - 32, 96, V.hover === 'join' + i ? '#26346A' : top1 ? '#2A2A40' : NAVY, top1 ? GOLD : '#2E3C74'); g.fillStyle = INK; g.fillRect(x + 14, y + 18, 100, 60); g.drawImage(fl, x + 16, y + 20, 96, 56);
      fit(gname(sd), x + 130, y + 38, 30, 300, CREAM); txt(n + ' / 30 MEMBERS', x + 130, y + 64, 20, MUTE, 'left', { ow: 0 }); txt('RANK #' + rk + (top1 ? '  -  BEST RANK' : ''), x + 130, y + 86, 20, '#FFE08A', 'left', { ow: 0 });
      btn('join' + i, 'JOIN', x + pw - 32 - 156, y + (top1 ? 16 : 22), 140, top1 ? 64 : 52, top1 ? HONEY : BLUE, top1 ? 32 : 26, function () { joinG(sd, n, rk); keepG({ seed: sd, name: G.name, n: n, rank: rk, solo: false }); GV.mode = 'home'; GV.shown = 0; V.openT = V.t; say('YOU JOINED ' + G.name + '.'); }); g.globalAlpha = 1; });
    btn('make', 'OR MAKE YOUR OWN GUILD (' + comma(CREATE_COST) + ' DOUBLOONS)', px0 + 16, 494, pw - 32, 56, BLUE, 24, function () { GV.mode = 'make'; V.openT = V.t; }); }
  function make(t) { joinScene(t); /* 316: the maker opens from MAKE YOUR OWN (secondary), with BACK */
    var x0 = 704, M = GV.mk, fl2 = flag2(M.c1, M.c2, M.p, M.e, 96, 64), nm = 'THE ' + CA[M.a] + ' ' + CB[M.b]; plate(x0, 20, 556, 548, NAVY, GOLD, { hi: '#FFF2A0' }); txt('MAKE YOUR OWN', x0 + 24, 62, 32, GOLD); btn('mkback', 'BACK', x0 + 556 - 124, 30, 104, 44, BLUE, 24, function () { GV.mode = 'join'; V.openT = V.t; }); g.fillStyle = INK; g.fillRect(x0 + 34, 80, 10, 176); g.fillStyle = '#B07A3A'; g.fillRect(x0 + 36, 82, 6, 172); wavedFlag(fl2, x0 + 44, 92, 2, t); fit(nm, x0 + 256, 130, 36, 286, CREAM); txt('YOU WILL BE ITS CAPTAIN', x0 + 256, 160, 20, MUTE); txt('1 / 30 MEMBERS', x0 + 256, 184, 20, MUTE);
    var rows = [['FIRST WORD', CA[M.a], 'a', CA.length], ['SECOND WORD', CB[M.b], 'b', CB.length], ['COLOURS', '', 'c1', 8], ['PATTERN', PATN[M.p], 'p', 4], ['EMBLEM', EMBN[M.e], 'e', 4]];
    rows.forEach(function (rw, i) { var y = 268 + i * 44; txt(rw[0], x0 + 24, y + 28, 22, MUTE); var bx2 = x0 + 220; btn('mk_' + rw[2] + '_l', '<', bx2, y, 44, 38, ['#3A4C9A', '#5A6CC0', '#9FB0E8', '#1C2850'], 26, function () { M[rw[2]] = (M[rw[2]] + rw[3] - 1) % rw[3]; }); btn('mk_' + rw[2] + '_r', '>', bx2 + 270, y, 44, 38, ['#3A4C9A', '#5A6CC0', '#9FB0E8', '#1C2850'], 26, function () { M[rw[2]] = (M[rw[2]] + 1) % rw[3]; });
      if (rw[2] === 'c1') { g.fillStyle = INK; g.fillRect(bx2 + 108, y + 4, 44, 32); g.fillStyle = FCOL[M.c1]; g.fillRect(bx2 + 110, y + 6, 40, 28); g.fillStyle = INK; g.fillRect(bx2 + 164, y + 4, 44, 32); g.fillStyle = FCOL[M.c2]; g.fillRect(bx2 + 166, y + 6, 40, 28); hit('mk_c2', bx2 + 160, y, 52, 40, function () { M.c2 = (M.c2 + 1) % 8; }); } else txt(rw[1], bx2 + 157, y + 28, 24, CREAM, 'center'); });
    var can = !window.PLAYER || PLAYER.beli >= CREATE_COST; btn('create', 'CREATE FOR ' + comma(CREATE_COST) + ' DOUBLOONS', x0 + 24, 496, 508, 56, can ? HONEY : ['#5A6478', '#7A8498', '#9AA4B8', '#3A4458'], 28, function () { if (!can) { say('YOU NEED ' + comma(CREATE_COST) + ' DOUBLOONS.'); return; } if (window.PLAYER) { PLAYER.beli -= CREATE_COST; try { PLAYER.changed('beli'); } catch (e) { } } G = mockGuild(nm, { c1: M.c1, c2: M.c2, p: M.p, e: M.e }, true); keepG({ seed: null, name: nm, flag: { c1: M.c1, c2: M.c2, p: M.p, e: M.e }, n: 1, rank: 0, solo: true }); GV.mode = 'home'; GV.shown = 0; V.openT = V.t; say(nm + ' IS YOURS, CAPTAIN.'); }); }

  function say(s) { V.toast = { s: s, t0: V.t }; }
  function gtoast() { var T = V.toast; if (!T) return; var e = V.t - T.t0; if (e > 2600) { V.toast = null; return; } var w = tw(T.s, 24) + 44; g.globalAlpha = e > 2200 ? (2600 - e) / 400 : 1; plate(640 - w / 2, 270, w, 44, '#101836', '#7CFFB2'); txt(T.s, 640, 300, 24, '#7CFFB2', 'center', { ow: 0 }); g.globalAlpha = 1; }
  function gframe(now) { var dt = V.last ? Math.min(64, now - V.last) : 16; V.last = now; V.t += dt; V.hits = []; try { if (GV.mode === 'home') home(V.t); else if (GV.mode === 'make') make(V.t); else join(V.t); parts(); gtoast(); } catch (e) { if (ERR.length < 20) ERR.push('frame ' + e.message); try { g.restore(); } catch (x) { } g.globalAlpha = 1; } requestAnimationFrame(gframe); }
  function gopen(st, opts) { opts = opts || {};
    if (window.SHELL && SHELL.mount && !opts.noshell) { try { SHELL.mount({ page: (SHELL.pages || []).some(function (q) { return q.id === 'guild'; }) ? 'guild' : 'crew', stage: st, fit: true, body: true, title: 'GUILD', persist: !opts.fresh }); host = SHELL.body; shellOn = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; st.appendChild(host); }
    cv = mk(W, H); cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated;touch-action:none'; host.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false; bakeIcons(); bakeG();
    G = mockGuild('THE GALE GUILD', { c1: 7, c2: 5, p: 0, e: 2 }); if (opts.dealt) { var add = +opts.dealt - G.dealt; G.members[0].dmg += Math.max(0, add); G.dealt = G.members.reduce(function (s, m) { return s + m.dmg; }, 0); } GV.shown = fast ? G.dealt : 0; if (opts.state === 'none') GV.mode = 'join';
    if (GM && opts.state !== 'home') { var pg = window.PLAYER && PLAYER.guild; GV.mode = 'join'; try { if (pg && pg.solo) { G = mockGuild(pg.name, pg.flag, true); GV.mode = 'home'; } else if (pg && pg.seed) { joinG(pg.seed, pg.n, pg.rank); GV.mode = 'home'; } } catch (e) { ERR.push('guild save ' + e.message); } GV.shown = fast ? G.dealt : 0; }
    cv.addEventListener('pointermove', function (ev) { var h = find(pos(ev)); V.hover = h ? h.id : null; cv.style.cursor = h ? 'pointer' : 'default'; }); cv.addEventListener('pointerleave', function () { V.hover = null; });
    cv.addEventListener('pointerup', function (ev) { var h = find(pos(ev)); if (h) { try { h.fn(); } catch (e) { ERR.push('click ' + h.id + ' ' + e.message); } } });
    cv.addEventListener('wheel', function (ev) { ev.preventDefault(); GV.mtarget += (ev.deltaY > 0 ? 1 : -1) * 64 * Math.max(1, R(Math.abs(ev.deltaY) / 100)); }, { passive: false }); requestAnimationFrame(gframe); }
  window.PAGE_GUILD = { open: gopen, test: { state: function () { return { mode: GV.mode, name: G.name, members: G.members.length, dealt: G.dealt, left: BOSS_MAX - G.dealt, claimed: G.claimed.slice(), you: G.members.filter(function (m) { return m.you; })[0].dmg, youPlace: G.members.findIndex(function (m) { return m.you; }) + 1, sum: G.members.reduce(function (s, m) { return s + m.dmg; }, 0), scroll: Math.round(GV.mscroll), toast: V.toast ? V.toast.s : null, beli: window.PLAYER ? PLAYER.beli : 0, errors: ERR.concat(window.PEOPLE ? PEOPLE.errors : []) }; },
    rects: function () { var o = {}; V.hits.forEach(function (h) { o[h.id] = [h.x + h.w / 2, h.y + h.h / 2 + 60, h.w, h.h]; }); return o; }, get fast() { return fast; }, set fast(v) { fast = !!v; } } };
})();
