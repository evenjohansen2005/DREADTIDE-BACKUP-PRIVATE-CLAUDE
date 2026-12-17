/* THE TACKLE BOX: the bait store of the Fishing page as a PLACE (owner, 2026-12-14: "upgrade the bait store so its not just a bunch of text, its kinda
   hard to know what to pick ... not as immersive like the rest of the game").
   A drop-in replacement for the pop-up of bait.js: window.TACKLE = { open(host, api), close(), isOpen(), refresh(), test }. bait.js stays the DATA
   (BAIT.list / get / cost / roll / icon) and must be loaded first. Every selector starts with .tk- . No image files: all art is drawn here.

   WHAT THE PLAYER SEES
   - An open tackle box on the quest-board wood. Four paper tabs on the lid sort the baits by WHAT YOU WANT: GO DEEPER, MORE PEARLS, BETTER FISH, RISKY.
     A bait is sorted by its fx keys (never by its name), so a new bait in BAIT.list lands in a tab by itself.
   - At most 5 compartments at a time. Each holds one big living pixel object, its name, and a PICTURE-SENTENCE of one or two icon + word pairs
     (arrow down "+1 ZONE", bubble "+2", chest "x3"). No sentence is on the tray.
   - ONE bait carries a pinned "TRY THIS" note: the pick for the player's state (few pearls: a pearl bait; else depth; at the bottom zone: better fish).
   - A bait that cannot be bought and was never owned is a dark shape named "???".
   - The paper counter under the box is the only place with a full sentence (30 px), for the chosen bait: BUY 1, BUY 10 (one tap each, the bait hops
     into your tin), PUT ON HOOK / TAKE OFF. The bait on the hook has a gold compartment with an "ON HOOK" flag, and its tab carries a hook.

   TACKLE.open(host, api)   host: an empty absolutely-positioned div over the 1280 x 720 stage.
   api is THE SAME OBJECT bait.js takes:
     { pearls() -> number, owned: { id: count } (yours; read here, never written), equipped() -> id or null,
       onBuy(id, n) -> bool (you take BAIT.cost(id, n) pearls and add n to owned; false = cannot), onEquip(id or null), onClose(),
       fmt(n) -> string, snd(name, vol, pitch) }
     Optional extras (all may be left out):
       reached() or reached: number   the deepest zone index reached (0 = the first). Makes the "TRY THIS" pick know when depth is needed.
       zones: number                  how many zones there are (default 10).
       zoneName(i) -> string          the name of zone i, for a bait that only works in one zone (default: a built-in list).
   Differences from bait.js, on purpose: a tap on a compartment only CHOOSES it (it never puts it on or takes it off by itself: that is the big button);
   buying onto an empty hook still puts the bait on (onEquip(id)), as before. The box re-reads pearls / owned / equipped about twice a second.

   TEST HOOKS: TACKLE.test = { state(), pick(id), tab(i or id), buy(n) -> bool, equip(), seek(ms or null), words(), minFont() }.
   seek(ms) freezes the animation clock at ms (the hop show and every wriggle are pure functions of that clock); seek(null) lets it run again. */
(function () {
  'use strict';
  var api = null, host = null, root = null, board = null, fx = null, fxx = null, timers = [], raf = 0, poll = 0, sig = '', styled = false, cache = {};
  var tab = 0, sel = null, frozen = null, t0 = 0, shows = [], anims = [], first = true, lastDraw = -1;

  // ===================== KNOBS (placeholders: the economy is not designed) =====================
  var K = {
    poor: 12,            /* fewer pearls than this: the pick is a pearl bait ("YOU NEED PEARLS") */
    afford: 3,           /* the pick is the dearest safe bait of the wanted group that you can buy this many of */
    frameMs: 170,        /* one step of a bait's wriggle */
    hopMs: 420,          /* a bait's flight from its compartment to the tin */
    ZONES: ['SHALLOWS', 'REEF', 'OPEN BLUE', 'TWILIGHT', 'WRECK', 'ABYSS', 'TRENCH', 'VENTS', 'GRAVEYARD', 'VOID']
  };
  // the tabs: what the player WANTS. keys: the fx keys that put a bait here (the first tab that matches wins; 'risky' is tested first, then in order).
  // rec: only a bait with one of these fx keys can be the "TRY THIS" pick of the tab (a safer dive is not depth).
  var GROUPS = [
    { id: 'deep', n: 'GO DEEPER', ic: 'down', why: 'YOU NEED DEPTH', keys: ['deep', 'deepChance', 'diveSafe'], rec: ['deep', 'deepChance'] },
    { id: 'pearls', n: 'MORE PEARLS', ic: 'pearl', why: 'YOU NEED PEARLS', keys: ['bubbles', 'pearlMult', 'gold'], rec: ['bubbles', 'pearlMult'] },
    { id: 'fish', n: 'BETTER FISH', ic: 'fish', why: 'YOU WANT RARE FISH', keys: ['luck', 'finish', 'tierUp', 'heavy'], rec: ['luck', 'tierUp', 'finish'] },
    { id: 'risky', n: 'RISKY', ic: 'dice', why: '', keys: ['random', 'zoneOnly', 'junk', 'window'] }
  ];
  // the ONE full sentence of a bait, in plain words (shown only for the chosen bait). A bait without a line here uses its own BAIT line.
  var LINE = {
    crust: 'SOMETIMES THE HOOK SINKS 1 ZONE DEEPER.', worm: '2 MORE BUBBLES TO POP ON THIS CAST.', magnet: '3x MORE CHESTS. 3x MORE JUNK TOO.',
    shrimp: 'THE SEA ROLLS TWICE. YOU KEEP THE BETTER FISH.', glow: '3 MORE BUBBLES, AND MORE OF THEM ARE GOLD.', sinker: 'THE HOOK ALWAYS SINKS 1 ZONE DEEPER.',
    oyster: 'EVERY BUBBLE PAYS DOUBLE PEARLS.', jerky: 'WHEN YOU DIVE, THE LINE HOLDS 9 TIMES IN 10.', chili: 'DOUBLE DOUBLOONS. BUT THE HOOK WHEEL SPINS FASTER.',
    dynamite: '2 ZONES DEEPER! BUT 1 CAST IN 4 THE LINE SNAPS.', flake: '3x THE CHANCE OF A SHINY FISH.', tin: 'TURNS INTO A RANDOM OTHER BAIT.',
    biscuit: 'ONLY WORKS IN THE WRECK: 5x MORE CHESTS.', star: '3 TIMES IN 10 THE FISH IS 1 RARITY HIGHER.', grub: 'THE SEA ROLLS 3 TIMES. FISH WEIGH DOUBLE.',
    tear: '2 ZONES DEEPER, AND THE DIVE NEVER SNAPS.'
  };
  // ==============================================================================================

  function B() { return window.BAIT; }
  function list() { return B() ? B().list : []; }
  function get(id) { return B() && id ? B().get(id) : null; }
  function T() { return frozen !== null ? frozen : performance.now() - t0; }
  function fmt(n) { try { if (api && api.fmt) return api.fmt(n); } catch (e) { } return String(n); }
  function snd(n, v, p) { try { if (api && api.snd) api.snd(n, v === undefined ? 1 : v, p === undefined ? 1 : p); } catch (e) { } }
  function own(id) { return (api && api.owned && +api.owned[id]) || 0; }
  function known(b) { return b.buyable || (api && api.owned && api.owned[b.id] !== undefined); }
  function eq() { var e = api && api.equipped ? api.equipped() : null; return get(e) ? e : null; }
  function pearls() { return (api && api.pearls ? +api.pearls() : 0) || 0; }
  function reached() { if (!api || api.reached === undefined) return null; var r = typeof api.reached === 'function' ? api.reached() : api.reached; return r === null || r === undefined ? null : +r; }
  function groupOf(b) {
    var f = b.fx || {}, i, j; if (f.random || f.zoneOnly !== undefined || f.junk || (f.window && f.window < 1)) return 3;
    for (i = 0; i < 3; i++) for (j = 0; j < GROUPS[i].keys.length; j++) if (f[GROUPS[i].keys[j]]) return i; return 3;
  }
  function inTab(i) { return list().filter(function (b) { return groupOf(b) === i; }).sort(function (a, b) { return (a.buyable ? a.price : 1e9) - (b.buyable ? b.price : 1e9); }); }
  function tabOf(id) { var b = get(id); return b ? groupOf(b) : 0; }
  // THE PICK: which want, and which bait of it. Never a bait that can snap the line and never one you cannot buy.
  function want() { var p = pearls(), r = reached(), z = (api && api.zones) || 10; if (p < K.poor) return 1; if (r === null || r < z - 1) return 0; return 2; }
  function pickRec() {
    var g = want(), p = pearls(), c = inTab(g).filter(function (b) { return b.buyable && !(b.fx && b.fx.snapRisk) && GROUPS[g].rec.some(function (k) { return b.fx && b.fx[k]; }); }), best = null;
    c.forEach(function (b) { if (b.price * K.afford <= p) best = b; }); if (!best) c.forEach(function (b) { if (!best && b.price <= p) best = b; });
    return { g: g, id: (best || c[0] || {}).id || null, why: GROUPS[g].why };
  }
  // THE PICTURE-SENTENCE of a bait, from its fx keys: at most three [icon, words, warn] pairs.
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 'S'); }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function zname(i) { var n = null; try { if (api && api.zoneName) n = api.zoneName(i); } catch (e) { } n = String(n || K.ZONES[i] || 'ZONE ' + (i + 1)).toUpperCase().replace(/^THE /, ''); return n; }
  function pic(b) {
    var f = b.fx || {}, o = [];
    if (f.zoneOnly !== undefined) o.push(['anchor', zname(f.zoneOnly) + ' ONLY', 1]);
    if (f.random) o.push(['q', 'SURPRISE']);
    if (f.deep) o.push(['down', '+' + plural(f.deep, 'ZONE')]);
    if (f.deepChance) { o.push(['down', '+1 ZONE']); o.push(['dice', pct(f.deepChance) + ' CHANCE']); }
    if (f.snapRisk) o.push(['snap', pct(f.snapRisk) + ' SNAP', 1]);
    if (f.diveSafe && !f.snapRisk) o.push(['shield', 'SAFE DIVE']);
    if (f.bubbles) o.push(['bubble', '+' + f.bubbles]);
    if (f.gold) o.push(['goldb', 'MORE GOLD']);
    if (f.pearlMult) o.push(['pearl', 'x' + f.pearlMult]);
    if (f.luck) o.push(['luck', 'LUCK +' + f.luck]);
    if (f.heavy) o.push(['weight', 'x' + f.heavy + ' KG']);
    if (f.finish) o.push(['shiny', 'SHINY x' + f.finish]);
    if (f.tierUp) { o.push(['up', 'RARER']); o.push(['dice', pct(f.tierUp) + ' CHANCE']); }
    if (f.chest) o.push(['chest', 'x' + f.chest]);
    if (f.junk) o.push(['boot', 'x' + f.junk, 1]);
    if (f.beli) o.push(['coin', 'x' + f.beli]);
    if (f.window && f.window < 1) o.push(['wheel', 'FASTER', 1]);
    return o.slice(0, 3);
  }
  function line(b) { return LINE[b.id] || String(b.line || '').toUpperCase(); }

  // ===================== PICTURES =====================
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(seed) { var s = (seed | 0) || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function url(key, w, h, draw) { if (cache[key]) return cache[key]; var c = cv(w, h), x = c.getContext('2d'); draw(x, function (a, b, ww, hh, q) { x.fillStyle = q; x.fillRect(a, b, ww, hh); }); return (cache[key] = 'url(' + c.toDataURL() + ')'); }
  var INK = '#2A1A0C';
  var PAL = { k: INK, w: '#FFFFFF', c: '#D8F4FF', b: '#9FE6FF', B: '#5FB4DC', y: '#FFD24A', Y: '#FFF2A8', o: '#E0902A', O: '#A85E14', r: '#B3402A', R: '#7A2415', g: '#B4BCCB', G: '#6C7488', n: '#8A5A2E', N: '#5A3618', t: '#3FB8A8', T: '#1F7F78', p: '#F3E2B3', d: '#FFE9B8', f: '#FF9A4A' };
  var ICON = {
    down: ['...kkkk...', '...kttk...', '...kttk...', '...kttk...', '...kttk...', 'kkkkttkkkk', 'kttttttttk', '.kttttttk.', '..kttttk..', '...kttk...', '....kk....'],
    up: ['....kk....', '...kyyk...', '..kyyyyk..', '.kyyyyyyk.', 'kyyyyyyyyk', 'kkkkyykkkk', '...kyyk...', '...kyyk...', '...kyyk...', '...kyyk...', '...kkkk...'],
    bubble: ['...kkkk...', '.kkbbbbkk.', '.kbwwbbbk.', 'kbwwbbbbbk', 'kbwbbbbbbk', 'kbbbbbbbbk', 'kbbbbbbBbk', '.kbbbbBBk.', '.kkbbbbkk.', '...kkkk...'],
    goldb: ['...kkkk...', '.kkyyyykk.', '.kywwyyyk.', 'kywwyyyyyk', 'kywyyyyyyk', 'kyyyyyyyyk', 'kyyyyyyoyk', '.kyyyyook.', '.kkyyyykk.', '...kkkk...'],
    pearl: ['...kkkk...', '.kkwwcckk.', '.kwwcccck.', 'kwwcccccck', 'kwccccccck', 'kccccccBck', 'kcccccBBck', '.kcccBBck.', '.kkcBBckk.', '...kkkk...'],
    chest: ['.kkkkkkkkkkk.', 'knnnnnnnnnnnk', 'knynnnnnnnynk', 'kkkkkkkkkkkkk', 'kNyNNkYkNNyNk', 'kNyNNkykNNyNk', 'kNyNNNkNNNyNk', 'kNyNNNNNNNyNk', 'kkkkkkkkkkkkk'],
    boot: ['..kkkkk....', '..knnnk....', '..kNNNk....', '..knnnk....', '..knnnk....', '..knnnkkk..', '..knnnnnnk.', '.kknnnnnnnk', 'kNNNNNNNNNk', 'kkkkkkkkkkk'],
    weight: ['....kkkk....', '...kk..kk...', '...kk..kk...', '..kkkkkkkk..', '..kggggggk..', '.kgggwwgggk.', '.kggggggggk.', 'kggggggggggk', 'kgGGGGGGGGgk', 'kkkkkkkkkkkk'],
    dice: ['.kkkkkkkk.', 'kwwwwwwwwk', 'kwkkwwwwwk', 'kwkkwwwwwk', 'kwwwkkwwwk', 'kwwwkkwwwk', 'kwwwwwkkwk', 'kwwwwwkkwk', 'kwwwwwwwwk', '.kkkkkkkk.'],
    snap: ['....kk....', '...kddk...', '...kddk...', '....kk....', '.kf....fk.', '..kfkkfk..', '...kffk...', '..kfkkfk..', '.kf....fk.', '....kk....', '...kddk...', '...kddk...', '....kk....'],
    shield: ['kkkkkkkkkk', 'kttttttttk', 'ktwwttttTk', 'ktwttttTTk', 'kttttttTTk', 'kttttttTTk', '.kttttTTk.', '.kttttTTk.', '..kttTTk..', '...kTTk...', '....kk....'],
    luck: ['..kkkkkk..', '.kooooooOk', 'kookkkkOOk', 'kook..kOOk', 'kook..kOOk', 'kook..kOOk', 'kook..kOOk', 'kdok..kdOk', 'kkkk..kkkk'],
    shiny: ['....kk....', '...kwwk...', '...kwwk...', '.kkkwwkkk.', 'kwwwYYwwwk', 'kwwwYYwwwk', '.kkkwwkkk.', '...kwwk...', '...kwwk...', '....kk....'],
    coin: ['...kkkk...', '.kkyyyykk.', '.kyYYyyok.', 'kyYyyyyyok', 'kyYykkyyok', 'kyyykkyyok', 'kyyyyyyook', '.kyyyyook.', '.kkooookk.', '...kkkk...'],
    wheel: ['...kkkk...', '.kkddddkk.', '.kdddkddk.', 'kddddkdddk', 'kddddkdddk', 'kddddkkkdk', 'kddddddddk', '.kddddddk.', '.kkddddkk.', '...kkkk...'],
    q: ['..kkkkkk..', '.kddddddk.', 'kddkkkkddk', 'kddk..kddk', '.kk..kddk.', '....kddk..', '...kddk...', '...kddk...', '....kk....', '...kddk...', '...kddk...', '....kk....'],
    anchor: ['....kk....', '...kggk...', '...kggk...', '.kkkggkkk.', '.kggggggk.', '.kkkggkkk.', '...kggk...', 'kk.kggk.kk', 'kgkkggkkgk', 'kggggggggk', '.kggggggk.', '..kkkkkk..'],
    fish: ['....kkkk....k.', '..kkooookk.kok', '.kooooooookook', 'kowkooooooookk', 'koooooooyyookk', '.kooyyyyyykook', '..kkyyyykk.kok', '....kkkk....k.'],
    hook: ['....kk....', '...kggk...', '...kggk...', '....kk....', '...kgk....', '...kgk....', '...kgk..k.', '...kgk.kgk', '...kgk.kgk', '...kggkggk', '....kgggk.', '.....kkk..'],
    pin: ['.kkk.', 'kywyk', 'kyyyk', 'kyoyk', '.kkk.', '..g..', '..g..'],
    pearlS: ['..kkkk..', '.kwwcck.', 'kwwcccck', 'kwccccck', 'kcccccBk', 'kccccBBk', '.kccBBk.', '..kkkk..']
  };
  function iconCv(name) { var rows = ICON[name] || ICON.q, h = rows.length, w = 0, c, x, i, j; rows.forEach(function (r) { w = Math.max(w, r.length); }); c = cv(w, h); x = c.getContext('2d'); for (j = 0; j < h; j++) for (i = 0; i < rows[j].length; i++) { var q = PAL[rows[j][i]]; if (q) { x.fillStyle = q; x.fillRect(i, j, 1, 1); } } return c; }
  function icon(name, k, css) { var c = iconCv(name); c.className = 'tk-cv'; c.style.cssText = 'width:' + c.width * k + 'px;height:' + c.height * k + 'px;' + (css || ''); return c; }
  // the quest board's wood (the same recipe, so the two pop-ups are one family): planks, grain, knots, a heavy beam around, four nails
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
  var F_GO = { line: '#0B2E2A', hi: '#B8FFF2', face: '#2FB5AD', lo: '#1F7F78' }, F_X = { line: '#2A0A06', hi: '#F0907A', face: '#B3402A', lo: '#7A2415' }, F_NAVY = { line: '#05070F', hi: '#34488C', face: '#1B2A5A', lo: '#0A1024' }, F_OFF = { line: '#1A0E06', hi: '#8A7458', face: '#5E4C36', lo: '#3A2D1E' }, F_PEARL = { line: '#06283A', hi: '#E6FBFF', face: '#7CCBEA', lo: '#3F8FBE' };
  // the tray: a walnut box with brass corners and a dark felt floor, n compartments. w, h in art pixels.
  var FELT = '#14323A', FELT2 = '#0E262E';
  function tray(w, h, n) {
    return url(['tray', w, h, n].join(), w, h, function (x, r) {
      var Q = rng(5 + n), i, cw = (w - 6 - (n - 1) * 2) / n;
      r(0, 0, w, h, '#1A0E06'); r(1, 1, w - 2, h - 2, '#5A3618'); r(1, 1, w - 2, 1, '#8A5A2E'); r(1, h - 2, w - 2, 1, '#3A2413'); r(2, 2, w - 4, 1, '#1A0E06'); r(2, h - 3, w - 4, 1, '#1A0E06'); r(2, 2, 1, h - 4, '#1A0E06'); r(w - 3, 2, 1, h - 4, '#1A0E06');
      r(3, 3, w - 6, h - 6, FELT); r(3, 3, w - 6, 2, FELT2);
      for (i = 0; i < w * h / 90; i++) r(3 + Math.floor(Q() * (w - 7)), 5 + Math.floor(Q() * (h - 9)), 1, 1, Q() < .5 ? '#1A3C44' : FELT2);
      for (i = 1; i < n; i++) { var dx = Math.round(3 + i * cw + (i - 1) * 2); r(dx, 3, 2, h - 6, '#5A3618'); r(dx, 3, 1, h - 6, '#8A5A2E'); r(dx - 1, 3, 1, h - 6, FELT2); r(dx + 2, 3, 1, h - 6, FELT2); }
      [[0, 0], [w - 5, 0], [0, h - 5], [w - 5, h - 5]].forEach(function (p) { r(p[0], p[1], 5, 5, '#1A0E06'); r(p[0] + 1, p[1] + 1, 3, 3, '#C9A24A'); r(p[0] + 1, p[1] + 1, 3, 1, '#FFE9A0'); r(p[0] + 2, p[1] + 2, 1, 1, '#7A5A1A'); });
    });
  }
  // the open lid behind the tabs: the inside of the lid
  function lid(w, h) {
    return url(['lid', w, h].join(), w, h, function (x, r) {
      var Q = rng(31), i; r(0, 0, w, h, '#1A0E06'); r(1, 1, w - 2, h - 1, '#6B4322'); r(1, 1, w - 2, 1, '#A8733E'); r(3, 3, w - 6, h - 3, '#4A2C13'); r(3, 3, w - 6, 1, '#1A0E06');
      for (i = 0; i < 40; i++) r(4 + Math.floor(Q() * (w - 30)), 5 + Math.floor(Q() * (h - 7)), 6 + Math.floor(Q() * 16), 1, '#3A2413');
    });
  }

  // ---------- THE BAITS AS BIG OBJECTS: 28 x 28 art pixels, four frames each, drawn with a few shapes and then outlined (shown at 4 screen px per art px)
  var N = 28, OUT = '#0A1024';
  function grid() { return { a: [], s: [] }; }
  function P(g, x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2) g.a[y * N + x] = c; }
  function R(g, x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) P(g, x + i, y + j, c); }
  function E(g, cx, cy, rx, ry, c) { for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1.02) P(g, x, y, c); } }
  function D(g, cx, cy, r, c) { E(g, cx, cy, r, r, c); }
  function L(g, x0, y0, x1, y1, c, th) { var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1, i; for (i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (th && th > 1) D(g, x, y, th / 2, c); else P(g, x, y, c); } }
  function PG(g, pts, c) { var x, y, i, j, inn; for (y = 1; y < N - 1; y++) for (x = 1; x < N - 1; x++) { inn = false; for (i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } if (inn) P(g, x, y, c); } }
  function S(g, x, y, c) { g.s.push([Math.round(x), Math.round(y), c]); }                         /* a pixel of light: drawn last, never outlined */
  function SP(g, x, y, c, big) { S(g, x, y, '#FFFFFF'); if (big) { S(g, x - 1, y, c); S(g, x + 1, y, c); S(g, x, y - 1, c); S(g, x, y + 1, c); if (big > 1) { S(g, x - 2, y, c); S(g, x + 2, y, c); S(g, x, y - 2, c); S(g, x, y + 2, c); } } }
  function starPts(cx, cy, ro, ri, rot) { var p = [], i; for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5 + (rot || 0), r = i % 2 ? ri : ro; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
  var DRAW = {
    crust: function (g, f) {
      E(g, 14, 16.5, 11, 8, '#7A4418'); E(g, 14, 15, 11, 7.6, '#B5712F'); E(g, 14.5, 15.8, 8.8, 5.6, '#F2D9A0'); E(g, 16, 17, 6, 3.4, '#E6C88A'); L(g, 7, 10, 12, 8, '#D99A4E');
      [[10, 14], [15, 13], [19, 16], [12, 18], [16, 19], [8, 16]].forEach(function (p) { P(g, p[0], p[1], '#C9A566'); }); D(g, 23, 9, 4.2, null); P(g, 19, 10, '#F2D9A0'); P(g, 20, 12, '#F2D9A0'); P(g, 21, 13, '#E6C88A');
      S(g, 23 + (f % 2), 23 + (f > 1 ? 1 : 0), '#F2D9A0'); S(g, 4, 24 - (f % 2), '#D9B878'); S(g, 20, 25, '#B5712F');
    },
    worm: function (g, f) {
      var i, u, x, y; function at(q) { return 15 + 2.2 * Math.sin(q * .42 + f * 1.571); }
      for (i = 0; i <= 40; i++) { u = i / 2; D(g, 4 + u, at(u), 2.1, (u >= 10 && u <= 13) ? '#FFB8C4' : '#FF8FA3'); }
      for (u = 1; u <= 19; u++) { x = 4 + u; y = Math.round(at(u)); P(g, x, y - 2, '#FFD0D8'); P(g, x, y + 2, '#D85A78'); if (u % 3 === 0 && (u < 10 || u > 13)) { P(g, x, y - 1, '#D85A78'); P(g, x, y, '#D85A78'); P(g, x, y + 1, '#D85A78'); } }
      x = 24; y = at(20); D(g, x, y, 2.6, '#FF8FA3'); P(g, x + 1, y - 1, OUT); P(g, x - 1, y - 2, '#FFD0D8'); P(g, x + 2, y + 1, '#D85A78');
    },
    magnet: function (g, f) {
      var red = '#C9532B'; D(g, 14, 15, 10.4, red); R(g, 1, 1, 26, 14, null); R(g, 4, 7, 7, 9, red); R(g, 17, 7, 7, 9, red); D(g, 14, 15, 3.6, null); R(g, 11, 6, 6, 9, null);
      R(g, 4, 3, 7, 4, '#D5DDEA'); R(g, 17, 3, 7, 4, '#D5DDEA'); R(g, 9, 3, 2, 4, '#8E9DB8'); R(g, 22, 3, 2, 4, '#8E9DB8'); R(g, 4, 3, 7, 1, '#FFFFFF'); R(g, 17, 3, 7, 1, '#FFFFFF');
      R(g, 5, 8, 1, 9, '#E88A4A'); R(g, 18, 8, 1, 6, '#E88A4A'); R(g, 9, 8, 2, 8, '#8A3418'); R(g, 22, 8, 2, 9, '#8A3418'); L(g, 7, 21, 12, 24, '#E88A4A'); L(g, 14, 25, 21, 21, '#8A3418');
      [[7, 12], [20, 17], [13, 22], [6, 18]].forEach(function (p) { P(g, p[0], p[1], '#6A2A12'); });
      D(g, 14, 10 - (f % 2), 1.4, '#C9A24A'); if (f % 2) { S(g, 12, 4, '#FFF26A'); S(g, 16, 5, '#FFF26A'); S(g, 14, 2, '#FFFFFF'); } else { S(g, 12, 6, '#FFF26A'); S(g, 15, 3, '#FFF26A'); }
    },
    shrimp: function (g, f) {
      var i, a, x, y, r, n = 15; for (i = 0; i <= n; i++) { a = 2.7 - 4.3 * i / n; x = 14 + 7.4 * Math.cos(a); y = 14.5 - 7.4 * Math.sin(a); r = 3.6 - 2.3 * i / n; D(g, x, y, r, i % 3 === 2 ? '#C9482E' : '#FF8A5C'); }
      for (i = 0; i <= n; i++) { a = 2.7 - 4.3 * i / n; x = 14 + 5.6 * Math.cos(a); y = 14.5 - 5.6 * Math.sin(a); r = 1.5 - 1 * i / n; if (i % 3 !== 2) D(g, x, y, r, '#FFC8A0'); }
      a = 2.7 - 4.3; x = 14 + 7.4 * Math.cos(a); y = 14.5 - 7.4 * Math.sin(a); L(g, x, y, x - 4, y + 1 - (f % 2), '#FF8A5C', 2); L(g, x, y, x - 3, y - 3 + (f % 2), '#FF8A5C', 2); P(g, x - 4, y + 1 - (f % 2), '#C9482E');
      P(g, 6, 10, OUT); P(g, 6, 9, '#FFFFFF'); L(g, 5, 9, 2, 4 + (f % 2), '#C9482E'); L(g, 7, 8, 6, 2 + (f > 1 ? 1 : 0), '#C9482E'); [[10, 16], [12, 17], [14, 17]].forEach(function (p) { P(g, p[0], p[1] + (f % 2 && p[0] === 12 ? 1 : 0), '#C9482E'); });
    },
    glow: function (g, f) {
      var i, u, x, y, k; function at(q) { return 15 + 1.9 * Math.sin(q * .5 + f * 1.571); }
      for (i = 0; i <= 28; i++) { u = i / 2; D(g, 7 + u, at(u), 2.9, '#C8FF5A'); }
      for (u = 1; u <= 13; u++) { x = 7 + u; y = Math.round(at(u)); P(g, x, y - 3, '#F6FFC8'); P(g, x, y - 2, '#F6FFC8'); P(g, x, y + 3, '#7FC82E'); if (u % 3 === 0) { for (k = -1; k <= 2; k++) P(g, x, y + k, '#7FC82E'); } }
      x = 22; y = at(14); D(g, x, y, 3.2, '#C8FF5A'); P(g, x + 1, y - 1, OUT); P(g, x - 1, y - 2, '#F6FFC8'); P(g, x + 2, y + 2, '#7FC82E');
      for (k = 0; k < 10; k++) if ((k + f) % 2 === 0) S(g, 14 + 12 * Math.cos(k * .628), 15 + 10 * Math.sin(k * .628), k % 3 ? '#C8FF5A' : '#F6FFC8'); SP(g, 5 + (f % 2) * 17, 5 + (f > 1 ? 18 : 0), '#FFF26A', 1);
    },
    sinker: function (g, f) {
      var s = [0, 1, 0, -1][f]; D(g, 14, 4, 2.6, '#C9A24A'); D(g, 14, 4, 1, null); P(g, 13, 2, '#FFE9A0');
      PG(g, [[12.5, 6], [16.5, 6], [20 + s, 15], [8 + s, 15]], '#7C8AA8'); D(g, 14 + s, 18, 7.4, '#7C8AA8'); D(g, 15.6 + s, 19.6, 5.8, '#4E5A78'); D(g, 13.6 + s, 17.4, 5.6, '#7C8AA8');
      L(g, 11 + s, 11, 9.5 + s, 19, '#C6D0E4'); P(g, 12 + s, 9, '#C6D0E4'); P(g, 10 + s, 20, '#FFFFFF'); R(g, 12 + s, 23, 5, 1, '#4E5A78');
    },
    oyster: function (g, f) {
      var o = f === 1 || f === 2 ? 1 : 0, k; E(g, 14, 10 - o, 11, 6, '#B89A8A'); for (k = -3; k <= 3; k++) L(g, 14 + k * 1.5, 12 - o, 14 + k * 3.3, 5 - o + Math.abs(k) * .8, '#7A6058'); E(g, 14, 12.5 - o * .5, 8.5, 3.2, '#C890B8');
      E(g, 14, 19, 11.4, 5.4, '#8E7468'); for (k = -3; k <= 3; k++) L(g, 14 + k * 2.4, 21, 14 + k * 3.3, 24 - Math.abs(k) * .7, '#5E4840'); E(g, 14, 18, 9.4, 3.4, '#F4C6E0'); E(g, 14, 19, 7, 1.6, '#E6A8CC');
      D(g, 14, 16.6, 3.2, '#FFFFFF'); P(g, 15, 18, '#CFE6FF'); P(g, 16, 17, '#CFE6FF'); P(g, 15, 19, '#9FC8EA'); if (f % 2 === 0) SP(g, 17, 13, '#D8F4FF', 1); else S(g, 12, 15, '#FFFFFF');
    },
    jerky: function (g, f) {
      var i, n = 44, w = [0, .4, .8, .4][f], pts = [], t, x, y, r, a, rad;
      for (i = 0; i <= n; i++) { t = i / n; if (t < .5) { x = 5 + (15.6 - 5) * t / .5; y = 25 + (12.4 - 25) * t / .5; } else { a = 2.36 + (t - .5) / .5 * 5.2; rad = 4.6 + w - (t - .5) / .5 * 3.2; x = 19 + w * .5 + rad * Math.cos(a); y = 9.2 + rad * Math.sin(a) + (2.36 === a ? 0 : 0); } pts.push([x, y, 3.5 - 2.5 * t]); }
      pts.forEach(function (q) { D(g, q[0] + .8, q[1] + .6, q[2], '#5E2A60'); }); pts.forEach(function (q) { D(g, q[0], q[1], q[2] - .3, '#9A4E96'); });
      for (i = 2; i < 22; i += 4) { var q = pts[i]; D(g, q[0] - q[2] * .35, q[1] - q[2] * .2, 1, '#F2D6E8'); P(g, q[0] - q[2] * .35, q[1] - q[2] * .2, '#C078B8'); }
      for (i = 24; i < n - 4; i += 4) P(g, pts[i][0], pts[i][1], '#F2D6E8'); P(g, 8, 20, '#C078B8'); P(g, 12, 15, '#C078B8');
    },
    chili: function (g, f) {
      var i, t, x, y, r, n = 24; for (i = 0; i <= n; i++) { t = i / n; x = 19 - 14 * t - 2.2 * Math.sin(Math.PI * t); y = 8 + 15 * t; r = 3.8 * Math.pow(1 - t, .55) + .5; D(g, x + .7, y + .6, r, '#A8201A'); }
      for (i = 0; i <= n; i++) { t = i / n; x = 19 - 14 * t - 2.2 * Math.sin(Math.PI * t); y = 8 + 15 * t; r = 3.5 * Math.pow(1 - t, .55) + .4; D(g, x, y, r, '#F0412C'); }
      for (i = 2; i <= 14; i++) { t = i / n; x = 19 - 14 * t - 2.2 * Math.sin(Math.PI * t); y = 8 + 15 * t; P(g, x - 1.4, y - 1.4, '#FF9A7A'); }
      D(g, 19.5, 7, 2.6, '#4FB84A'); L(g, 20, 6, 23, 2, '#4FB84A', 1.6); P(g, 23, 2, '#2E7A30'); P(g, 21, 8, '#2E7A30'); P(g, 18, 5, '#9AE88A');
      S(g, 9 + f, 7 - (f % 2), '#FF9A2A'); S(g, 12 - (f % 2), 4 + (f > 1 ? 1 : 0), '#FFE27A'); S(g, 6 + (f % 2) * 2, 11 - f % 2, '#FF9A2A');
    },
    dynamite: function (g, f) {
      [[5, 11, 6], [11, 10, 6], [17, 11, 6]].forEach(function (s) { R(g, s[0], s[1], s[2], 15, '#E8442E'); R(g, s[0], s[1], s[2], 1, '#B83222'); R(g, s[0] + 1, s[1] + 2, 1, 12, '#FF8A6A'); R(g, s[0] + s[2] - 1, s[1] + 1, 1, 14, '#9A2218'); });
      R(g, 4, 15, 20, 4, '#F2E2B8'); R(g, 4, 18, 20, 1, '#C8B48A'); R(g, 4, 15, 20, 1, '#FFF8E0'); P(g, 12, 16, '#8A6A4A'); P(g, 13, 17, '#8A6A4A'); P(g, 15, 16, '#8A6A4A');
      L(g, 14, 9, 14, 7, '#8A6A4A'); L(g, 14, 7, 17, 5, '#8A6A4A'); L(g, 17, 5, 19, 4, '#C9A27A'); var sx = 20, sy = 3;
      if (f === 0) SP(g, sx, sy, '#FFE27A', 1); else if (f === 1) { SP(g, sx, sy, '#FFE27A', 2); S(g, sx - 1, sy - 1, '#FF9A2A'); S(g, sx + 1, sy + 1, '#FF9A2A'); S(g, sx + 1, sy - 1, '#FF9A2A'); S(g, sx - 1, sy + 1, '#FF9A2A'); }
      else if (f === 2) { SP(g, sx, sy, '#FF9A2A', 1); S(g, sx + 3, sy - 2, '#FFE27A'); S(g, sx - 3, sy + 1, '#FFE27A'); } else { SP(g, sx, sy, '#FFFFFF', 2); S(g, sx + 2, sy - 2, '#FF9A2A'); S(g, sx - 2, sy - 2, '#FFE27A'); S(g, sx + 3, sy + 2, '#FF9A2A'); }
    },
    flake: function (g, f) {
      PG(g, [[5, 13], [10, 6], [19, 5], [25, 11], [23, 19], [15, 24], [7, 21]], '#FFD24A'); PG(g, [[7, 13], [11, 7], [18, 7], [13, 13]], '#FFF6C0'); PG(g, [[23, 12], [23, 19], [15, 23], [18, 15]], '#C8901A'); PG(g, [[7, 20], [9, 15], [15, 23]], '#E0A82A');
      L(g, 13, 13, 18, 15, '#FFE9A0'); L(g, 18, 7, 23, 12, '#FFE27A'); P(g, 9, 9, '#FFFFFF'); R(g, 2, 24, 3, 1, '#FFD24A'); R(g, 23, 24, 2, 2, '#FFD24A'); P(g, 24, 24, '#FFF6C0');
      if (f % 2 === 0) SP(g, 20, 7, '#FFF6C0', 2); else SP(g, 20, 7, '#FFF6C0', 1); if (f === 1) SP(g, 8, 19, '#FFF6C0', 1); if (f === 3) SP(g, 4, 5, '#FFF6C0', 1);
    },
    tin: function (g, f) {
      var up = f === 1 ? 2 : f === 2 ? 1 : 0; E(g, 14, 24, 8.6, 2.4, '#4A5670'); R(g, 5, 9, 18, 15, '#AEB9CC'); R(g, 5, 9, 2, 15, '#E6EEFA'); R(g, 20, 9, 3, 15, '#6E7A94');
      R(g, 5, 12, 18, 10, '#1F7F78'); R(g, 5, 12, 18, 1, '#3FB8A8'); R(g, 20, 13, 3, 9, '#125A54'); R(g, 5, 13, 2, 9, '#3FB8A8');
      [[11, 14, 5, 1], [10, 15, 2, 1], [15, 15, 2, 2], [14, 17, 2, 1], [13, 18, 2, 1], [13, 20, 2, 1]].forEach(function (q) { R(g, q[0], q[1], q[2], q[3], '#FFE9B8'); });
      E(g, 14, 8 - up, 9, 2.6, '#E6EEFA'); E(g, 14, 8.6 - up, 7, 1.4, '#AEB9CC'); if (up) { R(g, 7, 8, 14, 1, '#0A1024'); S(g, 4, 5 - up, '#FFF26A'); S(g, 24, 4, '#FFF26A'); S(g, 14, 3 - up, '#FFFFFF'); }
    },
    biscuit: function (g, f) {
      D(g, 14, 15, 10.4, '#A87A3A'); D(g, 14, 14, 10, '#E2B46E'); D(g, 15, 15, 7.6, '#D8A65C'); D(g, 14, 14, 7.2, '#E2B46E'); L(g, 7, 9, 11, 6, '#F6DCA6'); L(g, 6, 11, 6, 13, '#F6DCA6');
      [[10, 10], [14, 10], [18, 11], [9, 14], [13, 14], [17, 15], [10, 18], [14, 19], [18, 19]].forEach(function (p) { P(g, p[0], p[1], '#6A4A20'); P(g, p[0] + 1, p[1], '#F6DCA6'); });
      D(g, 23, 6, 4.2, null); P(g, 19, 6, '#F6DCA6'); P(g, 21, 9, '#F6DCA6'); S(g, 23 + (f % 2), 8 + f, '#E2B46E'); S(g, 25, 12 + (f > 1 ? 2 : 0), '#A87A3A'); S(g, 21, 5 - (f % 2), '#F6DCA6');
    },
    star: function (g, f) {
      var big = f % 2 ? .8 : 0; PG(g, starPts(14.5, 15.6, 12 + big, 5.4 + big * .4), '#C8901A'); PG(g, starPts(14.5, 14.6, 12 + big, 5.4 + big * .4), '#FFF26A'); PG(g, starPts(14.5, 14.2, 6, 2.8), '#FFFFFF'); L(g, 14, 5, 12, 10, '#FFFFFF');
      P(g, 12, 13, OUT); P(g, 17, 13, OUT); P(g, 13, 16, '#C8901A'); R(g, 14, 17, 2, 1, '#C8901A'); P(g, 16, 16, '#C8901A');
      [[4, 4], [24, 5], [3, 22], [25, 21]].forEach(function (p, i) { if ((i + f) % 2 === 0) SP(g, p[0], p[1], '#9FF0FF', i % 2 ? 1 : 2); else S(g, p[0], p[1], '#9FF0FF'); });
    },
    grub: function (g, f) {
      var i, x, y, rr = [3, 4, 4.5, 4.5, 4, 3]; function at(q) { return 15 + 1.1 * Math.sin(q * 1.1 + f * 1.571); }
      for (i = 5; i >= 0; i--) { x = 7 + i * 3.1; y = at(i); D(g, x, y + 1, rr[i], '#C8901A'); D(g, x, y - .3, rr[i] - .3, '#FFD24A'); }
      for (i = 1; i <= 5; i++) { x = Math.round(7 + i * 3.1 - 1.6); y = Math.round(at(i - .5)); P(g, x, y - 1, '#C8901A'); P(g, x, y, '#C8901A'); P(g, x, y + 1, '#C8901A'); P(g, x, y + 2, '#C8901A'); P(g, x + 1, y - 3, '#FFF6C0'); P(g, x + 2, y - 3, '#FFF6C0'); }
      y = at(0); D(g, 5.6, y, 2.7, '#E0902A'); P(g, 5, y - 1, OUT); P(g, 4, y + 1, '#8A5A0A'); P(g, 6, y - 2, '#FFD9A0'); for (i = 0; i < 3; i++) P(g, 9 + i * 3, Math.round(at(i + 1)) + 5 + (f % 2 === i % 2 ? 0 : 1), '#8A5A0A');
      if (f % 2) SP(g, 22, 6, '#FFF6C0', 1); else SP(g, 12, 5, '#FFF6C0', 2); if (f === 2) SP(g, 24, 22, '#FFF6C0', 1);
    },
    tear: function (g, f) {
      PG(g, [[14.5, 1], [21, 13], [8, 13]], '#5AE6FF'); D(g, 14, 16.5, 7.6, '#5AE6FF'); D(g, 15.6, 18.2, 6, '#2A9AD0'); D(g, 13.6, 16, 5.8, '#5AE6FF'); L(g, 11, 11, 9.6, 17, '#C8F8FF'); D(g, 11.5, 12, 1.2, '#FFFFFF'); P(g, 14, 4, '#C8F8FF'); P(g, 14, 5, '#C8F8FF');
      var w = 3 + f * 2; S(g, 14 - w, 26, '#9FF0FF'); S(g, 14 + w, 26, '#9FF0FF'); S(g, 14 - w + 1, 26, '#5AE6FF'); S(g, 14 + w - 1, 26, '#5AE6FF'); if (f % 2 === 0) SP(g, 21, 5, '#C8F8FF', 1); else S(g, 6, 8, '#FFFFFF');
    }
  };
  var objC = {};
  function bake(g, sil) {
    var c = cv(N, N), x = c.getContext('2d'), X, Y, i, a = g.a;
    for (Y = 0; Y < N; Y++) for (X = 0; X < N; X++) { i = Y * N + X; if (a[i]) { x.fillStyle = sil || a[i]; x.fillRect(X, Y, 1, 1); } else if ((X > 0 && a[i - 1]) || (X < N - 1 && a[i + 1]) || (Y > 0 && a[i - N]) || (Y < N - 1 && a[i + N])) { x.fillStyle = sil ? '#061016' : OUT; x.fillRect(X, Y, 1, 1); } }
    if (!sil) g.s.forEach(function (s) { if (s[0] >= 0 && s[1] >= 0 && s[0] < N && s[1] < N) { x.fillStyle = s[2]; x.fillRect(s[0], s[1], 1, 1); } });
    return c;
  }
  /* obj(id, f): the 28 x 28 picture of a bait at frame f (0..3). A bait without a drawing here uses its 16 x 16 BAIT.icon, centred. sil: the "???" shadow. */
  function obj(id, f, sil) {
    var key = id + '|' + f + '|' + (sil ? 1 : 0); if (objC[key]) return objC[key]; var g = grid(), c;
    if (DRAW[id]) { DRAW[id](g, sil ? 0 : f); c = bake(g, sil ? '#23464E' : null); }
    else { c = cv(N, N); var x = c.getContext('2d'); x.imageSmoothingEnabled = false; try { x.drawImage(B().icon(id, 16), 0, 0, 16, 16, 6, 6 - (f % 2), 16, 16); } catch (e) { } if (sil) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#23464E'; x.fillRect(0, 0, N, N); } }
    if (sil) { var q = c.getContext('2d'); q.fillStyle = '#8FB4BC'; [[12, 9, 5, 1], [11, 10, 2, 2], [16, 10, 2, 3], [14, 13, 3, 1], [13, 14, 2, 2], [13, 18, 2, 2]].forEach(function (r) { q.fillRect(r[0], r[1], r[2], r[3]); }); }
    return (objC[key] = c);
  }
  // the tin on the counter: 28 x 38 art pixels; the chosen bait stands in it
  function tinDraw(c, id, f, isKnown) {
    var x = c.getContext('2d'); x.clearRect(0, 0, 28, 38); function r(a, b, w, h, q) { x.fillStyle = q; x.fillRect(a, b, w, h); }
    r(3, 21, 22, 3, OUT); r(4, 20, 20, 1, OUT); r(4, 21, 20, 3, '#0B2E2A');
    if (id) x.drawImage(obj(id, f, !isKnown), 0, 0);
    r(2, 23, 24, 14, OUT); r(3, 24, 22, 12, '#2FB5AD'); r(3, 24, 22, 1, '#B8FFF2'); r(3, 25, 2, 11, '#7CE0D4'); r(22, 25, 3, 11, '#1F7F78'); r(3, 35, 22, 1, '#125A54');
    r(3, 27, 22, 7, '#F3E2B3'); r(3, 27, 22, 1, '#FFF3D0'); r(22, 28, 3, 6, '#C9AE74'); r(3, 33, 22, 1, '#C9AE74');
  }

  // ---------- small helpers
  function el(cls, css, html) { var d = document.createElement('div'); d.className = cls || ''; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function btn(fr, css, html, sz) { var d = el('tk-btn tk-tap', css + ';border-image-source:' + frame(fr)), i = el('tk-c', 'position:absolute;inset:-12px;font-size:' + (sz || 30) + 'px;color:#fff;gap:8px;white-space:nowrap', html); d.appendChild(i); d.inn = i; return d; }
  function later(ms, fn) { var id = setTimeout(function () { fn(); }, ms); timers.push(id); return id; }
  function wig(d) { if (!d) return; d.classList.remove('tk-wig'); void d.offsetWidth; d.classList.add('tk-wig'); }
  function q$(s) { return root ? root.querySelector(s) : null; }
  function mid(e) { var R0 = root.getBoundingClientRect(), sc = R0.width / 1280 || 1, r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - R0.left) / sc, (r.top + r.height / 2 - R0.top) / sc]; }
  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #2A1A0C,-3px 0 #2A1A0C,0 3px #2A1A0C,0 -3px #2A1A0C,3px 3px #2A1A0C,-3px 3px #2A1A0C,3px -3px #2A1A0C,-3px -3px #2A1A0C,0 6px #2A1A0C,3px 6px #2A1A0C,-3px 6px #2A1A0C';
    var OL2 = '2px 0 #0A1024,-2px 0 #0A1024,0 2px #0A1024,0 -2px #0A1024,2px 2px #0A1024,-2px 2px #0A1024,2px -2px #0A1024,-2px -2px #0A1024,0 4px #0A1024';
    var s = document.createElement('style'); s.id = 'tk-style'; s.textContent = [
      ".tk-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#2A1A0C;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.78);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".tk-root *{box-sizing:border-box}.tk-cv{image-rendering:pixelated;display:block;flex:none}.tk-a{position:absolute}.tk-px{image-rendering:pixelated}",
      ".tk-c{display:flex;align-items:center;justify-content:center}.tk-tap{cursor:pointer}.tk-ol{text-shadow:" + OL + "}.tk-ol2{text-shadow:" + OL2 + "}.tk-nw{white-space:nowrap}",
      ".tk-board{position:absolute;left:40px;top:8px;width:1200px;height:632px;image-rendering:pixelated}.tk-first{animation:tk-in .2s steps(5) 1 both}",
      ".tk-btn{position:absolute;border:12px solid transparent;border-image-slice:4 fill;border-image-width:12px;image-rendering:pixelated}.tk-btn.tk-tap:active{transform:translateY(4px)}",
      ".tk-paper{position:absolute;image-rendering:pixelated;background-size:100% 100%}",
      ".tk-tab{position:absolute;top:72px;width:264px;height:56px;image-rendering:pixelated;background-size:100% 100%;gap:10px;font-size:30px;white-space:nowrap;padding-bottom:8px}.tk-tab.tk-on{top:68px}.tk-tab.tk-off{color:#2A1A0C}",
      ".tk-mark{position:absolute;right:-6px;top:-14px}",
      ".tk-cell{position:absolute;top:12px;height:276px}.tk-cell.tk-sel{background:#1E4852;outline:4px solid #FFE9B8;outline-offset:-4px}.tk-cell.tk-eq{background:#4A3A14;outline:4px solid #FFD24A;outline-offset:-4px}",
      ".tk-sh{position:absolute;left:50%;top:112px;width:80px;height:8px;margin-left:-40px;background:#0A1C22;box-shadow:-8px 0 0 #0A1C22,8px 0 0 #0A1C22,0 4px 0 -0px #0E262E}.tk-eq .tk-sh{background:#2A2008;box-shadow:-8px 0 0 #2A2008,8px 0 0 #2A2008}",
      ".tk-obj{position:absolute;left:50%;top:10px;width:112px;height:112px;margin-left:-56px;image-rendering:pixelated}.tk-sel .tk-obj{animation:tk-bob .68s steps(2) infinite}",
      ".tk-nm{position:absolute;left:0;right:0;top:124px;text-align:center;font-size:26px;color:#FFE9B8;white-space:nowrap}",
      ".tk-pic{position:absolute;left:0;right:0;top:152px;height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}",
      ".tk-pic div{display:flex;align-items:center;gap:8px;font-size:30px;color:#FFFFFF;white-space:nowrap;height:36px}.tk-pic .tk-warn{color:#FF9A4A}.tk-pic.tk-one div{font-size:36px}.tk-pic.tk-n5.tk-one div{font-size:32px}.tk-pic .tk-unk{font-size:26px;color:#8FB4BC;height:28px}",
      ".tk-foot{position:absolute;left:10px;right:10px;bottom:10px;height:36px;display:flex;align-items:center;justify-content:space-between;font-size:28px;white-space:nowrap}",
      ".tk-price{display:flex;align-items:center;gap:6px;background:#F3E2B3;color:#2A1A0C;padding:0 10px 2px 8px;height:36px;border:4px solid #2A1A0C}.tk-price.tk-no{background:#9A8462;color:#6A1408}",
      ".tk-have{color:#FFE27A}",
      ".tk-flag{position:absolute;left:4px;top:4px;background:#FFD24A;color:#2A1A0C;font-size:22px;padding:1px 8px 3px;white-space:nowrap;z-index:2}",
      ".tk-try{position:absolute;left:50%;top:-34px;width:104px;margin-left:-52px;height:44px;z-index:3;image-rendering:pixelated;background-size:100% 100%;font-size:26px;color:#2A1A0C;white-space:nowrap;padding-bottom:6px;animation:tk-bob .6s steps(2) infinite;pointer-events:none}",
      ".tk-head{position:absolute;left:156px;top:14px;font-size:26px;white-space:nowrap;color:#6B4322}.tk-chip{background:#1F7F78;color:#FFFFFF;padding:0 10px 2px}",
      ".tk-name{position:absolute;left:156px;top:44px;font-size:40px;white-space:nowrap}",
      ".tk-line{position:absolute;left:156px;top:90px;width:560px;font-size:30px;line-height:30px;color:#4A2C13;letter-spacing:0}",
      ".tk-cnt{position:absolute;left:28px;top:108px;width:88px;text-align:center;font-size:28px;color:#2A1A0C;white-space:nowrap}",
      ".tk-wig{animation:tk-wig .36s steps(8) 1}.tk-pop{animation:tk-pop .26s steps(6) 1}.tk-bump{animation:tk-bump .2s steps(4) 1}.tk-pulse{animation:tk-pulse .8s steps(4) infinite}",
      ".tk-float{position:absolute;z-index:9;font-size:44px;color:#FFE27A;pointer-events:none;white-space:nowrap;animation:tk-float .8s steps(14) 1 both}",
      ".tk-frozen *{animation-play-state:paused!important;animation-delay:calc(var(--tk-t,0) * -1ms)!important}",
      ".tk-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:8}",
      "@keyframes tk-in{0%{transform:translateY(-24px)}60%{transform:translateY(4px)}100%{transform:translateY(0)}}",
      "@keyframes tk-bob{50%{transform:translateY(-4px)}}@keyframes tk-pulse{50%{filter:brightness(1.25)}}",
      "@keyframes tk-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}",
      "@keyframes tk-pop{0%{transform:scale(1.8)}60%{transform:scale(.9)}100%{transform:scale(1)}}",
      "@keyframes tk-bump{0%{transform:translateY(8px)}50%{transform:translateY(-4px)}100%{transform:translateY(0)}}",
      "@keyframes tk-float{0%{transform:translateY(0) scale(.6);opacity:1}25%{transform:translateY(-24px) scale(1.15);opacity:1}80%{opacity:1}100%{transform:translateY(-64px) scale(1);opacity:0}}"
    ].join('\n'); document.head.appendChild(s);
  }

  // ---------- the box. Board pixels (the board is at 40, 20 on the 1280 x 720 stage).
  var TRAY = { x: 52, y: 148, w: 1096, h: 300 }, COUNTER = { x: 52, y: 456, w: 1096, h: 156 };      /* 2026-12-14: the board ends at y 640, above the shell's 76 px dock */
  function signature() { var o = (api && api.owned) || {}; return pearls() + '|' + eq() + '|' + reached() + '|' + list().map(function (b) { return o[b.id] === undefined ? '-' : o[b.id]; }).join(); }
  function pe(n, k) { var s = document.createElement('span'); s.style.cssText = 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap'; s.appendChild(icon('pearlS', k || 3)); s.insertAdjacentHTML('beforeend', '<span>' + fmt(n) + '</span>'); return s; }
  function render() {
    if (!root) return; var old = board, on = eq(), rec = pickRec(), bs, n, cw, r, i;
    if (sel && !get(sel)) sel = null; if (!sel) { sel = on || rec.id || (list()[0] || {}).id || null; tab = sel ? tabOf(sel) : 0; }
    bs = inTab(tab); n = Math.max(1, bs.length); sig = signature(); anims = [];
    board = el('tk-board' + (first ? ' tk-first' : ''), 'background:' + wood(300, 170) + ' 0 0/100% 100%'); first = false; if (old) root.removeChild(old); root.insertBefore(board, root.firstChild); r = board;
    board.onclick = function (e) { e.stopPropagation(); };
    // ---- the head: the name plank, the purse, the X
    r.appendChild(el('tk-a tk-px', 'left:380px;top:-8px;width:440px;height:72px;background:' + wood(110, 18) + ' 0 0/100% 100%', '<div class="tk-c tk-ol" style="height:100%;font-size:52px;color:#FFD24A">TACKLE BOX</div>'));
    var x = btn(F_X, 'right:28px;top:16px;width:56px;height:56px', 'X', 36); x.className += ' tk-x'; x.onclick = function () { snd('ui_tap'); shut(); }; r.appendChild(x);
    var pu = el('tk-btn tk-purse', 'left:868px;top:18px;width:216px;height:52px;border-image-source:' + frame(F_NAVY)), pi = el('tk-c', 'position:absolute;inset:-12px;gap:10px;font-size:34px;color:#D8F4FF;white-space:nowrap'); pi.appendChild(icon('pearlS', 4)); pi.insertAdjacentHTML('beforeend', '<span class="tk-pn">' + fmt(pearls()) + '</span>'); pu.appendChild(pi); r.appendChild(pu);
    // ---- the open lid with the four tabs
    r.appendChild(el('tk-a tk-px', 'left:' + TRAY.x + 'px;top:60px;width:' + TRAY.w + 'px;height:96px;background:' + lid(274, 24) + ' 0 0/100% 100%'));
    GROUPS.forEach(function (G, gi) {
      var act = gi === tab, t = el('tk-tab tk-c tk-tap ' + (act ? 'tk-on' : 'tk-off'), 'left:' + (68 + gi * 268) + 'px;background-image:' + paper(66, 14, act ? 'plain' : 'dim', gi + 3)); t.setAttribute('data-tab', G.id);
      t.appendChild(icon(G.ic, 3)); t.insertAdjacentHTML('beforeend', '<span>' + G.n + '</span>');
      if (on && tabOf(on) === gi && !act) { var m = icon('hook', 3); m.className += ' tk-mark'; t.appendChild(m); }
      else if (rec.id && rec.g === gi && !act) { var m2 = icon('pin', 4); m2.className += ' tk-mark'; t.appendChild(m2); }
      t.onclick = function () { if (tab === gi) return; snd('ui_tap', .6, 1.1); tab = gi; var c = inTab(gi), keep = null; c.forEach(function (b) { if (b.id === eq()) keep = b.id; }); if (!keep) c.forEach(function (b) { if (b.id === pickRec().id) keep = b.id; }); sel = keep || (c[0] || {}).id || sel; render(); }; r.appendChild(t);
    });
    // ---- the tray and its compartments
    var tr = el('tk-a tk-px tk-tray', 'left:' + TRAY.x + 'px;top:' + TRAY.y + 'px;width:' + TRAY.w + 'px;height:' + TRAY.h + 'px;background:' + tray(274, 75, n) + ' 0 0/100% 100%'); r.appendChild(tr);
    cw = (TRAY.w - 24 - (n - 1) * 8) / n;
    bs.forEach(function (b, j) {
      var k = known(b), have = own(b.id), c = el('tk-cell tk-tap' + (on === b.id ? ' tk-eq' : '') + (sel === b.id ? ' tk-sel' : ''), 'left:' + Math.round(12 + j * (cw + 8)) + 'px;width:' + Math.round(cw) + 'px'), o = cv(N, N), ps = k ? pic(b) : [], pc, ft;
      c.setAttribute('data-id', b.id); o.className = 'tk-obj'; c.appendChild(el('tk-sh')); c.appendChild(o); anims.push({ c: o, id: b.id, k: k, ph: j });
      c.appendChild(el('tk-nm', k ? '' : 'color:#8FB4BC', k ? b.n : '???'));
      pc = el('tk-pic' + (ps.length === 1 ? ' tk-one' : '') + (n >= 5 ? ' tk-n5' : '')); if (!k) pc.innerHTML = '<div class="tk-unk">FOUND IN</div><div class="tk-unk">' + (b.from || 'THE DEEP') + '</div>';
      ps.forEach(function (p) { var d = el(p[2] ? 'tk-warn' : ''); d.appendChild(icon(p[0], ps.length === 1 ? 4 : 3)); d.insertAdjacentHTML('beforeend', '<span>' + p[1] + '</span>'); pc.appendChild(d); }); c.appendChild(pc);
      ft = el('tk-foot'); if (k && b.buyable) { var pr = el('tk-price' + (pearls() >= b.price ? '' : ' tk-no')); pr.appendChild(pe(b.price, 3)); ft.appendChild(pr); } else ft.appendChild(el(''));
      if (have) ft.insertAdjacentHTML('beforeend', '<span class="tk-have tk-ol2 tk-n">x' + fmt(have) + '</span>'); c.appendChild(ft);
      if (on === b.id) c.appendChild(el('tk-flag', '', 'ON HOOK'));
      if (rec.id === b.id && on !== b.id) c.appendChild(el('tk-try tk-c', 'background-image:' + paper(26, 11, 'gold', 4), 'NEXT'));
      c.onclick = function () { if (!k) { snd('ding', .5, .7); wig(c); if (sel !== b.id) { sel = b.id; later(380, render); } return; } if (sel === b.id) { wig(o); snd('ui_tap', .4, 1.3); return; } snd('ui_tap'); sel = b.id; render(); };
      tr.appendChild(c);
    });
    // ---- the counter: the chosen bait in your tin, its one sentence, the buttons
    var b = get(sel), isOn = !!b && on === sel, k = b ? known(b) : false, have = b ? own(sel) : 0;
    var ct = el('tk-paper tk-counter', 'left:' + COUNTER.x + 'px;top:' + COUNTER.y + 'px;width:' + (COUNTER.w + 8) + 'px;height:' + (COUNTER.h + 8) + 'px;background-image:' + paper(COUNTER.w / 4, COUNTER.h / 4, isOn ? 'gold' : 'card', 9)); r.appendChild(ct);
    if (!b) { ct.appendChild(el('tk-a tk-c', 'inset:0;font-size:32px', 'TAP A BAIT')); draw(true); return; }
    var tc = cv(28, 38); tc.className = 'tk-cv tk-a tk-tin'; tc.style.cssText = 'left:16px;top:0;width:112px;height:152px'; ct.appendChild(tc); anims.push({ c: tc, id: sel, k: k, tin: 1, ph: 0 });
    ct.appendChild(el('tk-cnt', '', '<span class="tk-cn" style="display:inline-block">x' + fmt(have) + '</span>'));
    var head = !k ? 'NOT FOUND YET' : isOn ? 'ON YOUR HOOK' : (rec.id === sel && rec.why) ? '<span class="tk-chip">NEXT: ' + rec.why + '</span>' : have ? 'IN YOUR TIN' : b.buyable ? 'YOU HAVE NONE' : 'NONE LEFT';
    ct.appendChild(el('tk-head', '', head));
    ct.appendChild(el('tk-name', '', k ? b.n : '???'));
    ct.appendChild(el('tk-line', '', k ? (b.buyable || have ? line(b) : line(b) + ' FIND MORE IN ' + (b.from || 'THE DEEP') + '.') : 'FIND IT IN ' + (b.from || 'THE DEEP') + '.'));
    if (k && b.buyable) [[1, 196, 152], [10, 0, 184]].forEach(function (a) {
      var c = B().cost(sel, a[0]), can = pearls() >= c, bb = btn(can ? F_PEARL : F_OFF, 'right:' + (24 + a[1]) + 'px;top:16px;width:' + a[2] + 'px;height:60px', '', 28); bb.className += ' tk-buy'; bb.setAttribute('data-n', a[0]);
      bb.inn.style.color = can ? '#06283A' : '#B8A88E'; if (!can && a[0] === 1) bb.inn.innerHTML = '<span style="font-size:24px;letter-spacing:0;color:#FFB8A8">NEED ' + fmt(c - pearls()) + ' MORE</span>'; else { bb.inn.innerHTML = '<span>BUY ' + a[0] + '</span>'; bb.inn.appendChild(pe(c, 3)); } bb.onclick = function () { buy(a[0], bb); }; ct.appendChild(bb);
    });
    if (k && (have || isOn)) { var hb = btn(isOn ? F_OFF : F_GO, 'right:24px;top:' + (b.buyable ? 84 : 48) + 'px;width:348px;height:60px', isOn ? 'TAKE OFF' : 'PUT ON HOOK', 32); hb.className += ' tk-hookbtn' + (isOn ? '' : ' tk-pulse'); hb.inn.className += isOn ? '' : ' tk-ol2'; hb.onclick = function () { equip(isOn ? null : sel); }; ct.appendChild(hb); }
    draw(true);
  }
  function shut() { var a = api; TACKLE.close(); try { if (a && a.onClose) a.onClose(); } catch (e) { if (window.console) console.error(e); } }
  function equip(id) {
    try { if (api.onEquip) api.onEquip(id); } catch (e) { if (window.console) console.error(e); }
    render(); if (id) { snd('plop', .8, 1); var t = q$('.tk-tin'), c = q$('.tk-cell.tk-eq'); if (t) t.classList.add('tk-bump'); if (c) c.classList.add('tk-pop'); } else snd('letgo', .5, 1);
  }
  // BUY: the state changes at once (so closing in the middle loses nothing); the show is garnish: pearls fly to the compartment, the bait hops into the tin.
  function buy(n, btnEl) {
    var id = sel, b = get(id), c, ok = false, need; if (!b || !b.buyable || !api) return false; c = B().cost(id, n); need = c - pearls();
    try { ok = !!api.onBuy(id, n); } catch (e) { if (window.console) console.error(e); }
    if (!ok) { snd('ding', .5, .7); wig(btnEl); wig(q$('.tk-purse')); if (need > 0 && btnEl && btnEl.inn) { btnEl.inn.innerHTML = '<span style="font-size:26px;letter-spacing:0;color:#FFE9B8">NEED ' + fmt(need) + ' MORE</span>'; later(900, function () { if (root) render(); }); } return false; }
    if (!eq()) { try { if (api.onEquip) api.onEquip(id); } catch (e2) { if (window.console) console.error(e2); } }      /* an empty hook takes what was just bought: no second tap */
    var cell = q$('.tk-cell[data-id="' + id + '"] .tk-obj'), from = cell ? mid(cell) : [640, 300], purse = q$('.tk-purse') ? mid(q$('.tk-purse')) : [1000, 60]; render();
    var tin = q$('.tk-tin'), to = tin ? mid(tin) : [130, 580], k = n >= 10 ? 5 : 1, i, now = T();
    for (i = 0; i < (n >= 10 ? 8 : 3); i++) shows.push({ pearl: 1, t: now + i * 22, ms: 200, x0: purse[0] / 4, y0: purse[1] / 4, x1: from[0] / 4 + (i % 3 - 1) * 3, y1: from[1] / 4, arc: 4 });
    for (i = 0; i < k; i++) shows.push({ id: id, t: now + 160 + i * 70, ms: K.hopMs, x0: from[0] / 4, y0: from[1] / 4, x1: to[0] / 4, y1: to[1] / 4 - 12, arc: 26 + (i % 2) * 6 });
    shows.push({ puff: 1, t: now + 160 + K.hopMs + (k - 1) * 70, ms: 260, x0: to[0] / 4, y0: to[1] / 4 - 6 });
    snd('coins', .6, 1); later(160 + K.hopMs, function () { snd('plop', .8, 1.2); var t2 = q$('.tk-tin'), cn = q$('.tk-cn'), tn = q$('.tk-cell[data-id="' + id + '"] .tk-n'); if (t2) { t2.classList.remove('tk-bump'); void t2.offsetWidth; t2.classList.add('tk-bump'); } if (cn) cn.classList.add('tk-pop'); if (tn) tn.classList.add('tk-pop'); });
    var f = el('tk-float tk-ol', 'left:' + (to[0] + 40) + 'px;top:' + (to[1] - 70) + 'px', '+' + n); root.appendChild(f); later(820, function () { if (f.parentNode) f.parentNode.removeChild(f); });
    return true;
  }
  // ---------- the clock: every wriggle and every flight is drawn from T()
  function draw(force) {
    if (!root) return; var t = T(), fr = Math.floor(t / K.frameMs), keep = [], i, s, u, X, Y;
    if (force || fr !== lastDraw) { lastDraw = fr; anims.forEach(function (a) { var f = ((fr + a.ph) % 4 + 4) % 4; if (a.tin) tinDraw(a.c, a.id, f, a.k); else { var x = a.c.getContext('2d'); x.clearRect(0, 0, N, N); x.drawImage(obj(a.id, f, !a.k), 0, 0); } }); }
    if (!fxx) return; fxx.clearRect(0, 0, 320, 180);
    for (i = 0; i < shows.length; i++) { s = shows[i]; u = (t - s.t) / s.ms; if (u > 1) continue; keep.push(s); if (u < 0) continue;
      if (s.puff) { var rr = 3 + u * 9, a2; for (a2 = 0; a2 < 8; a2++) { fxx.fillStyle = a2 % 2 ? '#FFE9B8' : '#FFFFFF'; fxx.fillRect(Math.round(s.x0 + Math.cos(a2 * .785) * rr), Math.round(s.y0 + Math.sin(a2 * .785) * rr * .6), 2, 2); } continue; }
      X = Math.round(s.x0 + (s.x1 - s.x0) * u); Y = Math.round(s.y0 + (s.y1 - s.y0) * u - Math.sin(u * Math.PI) * s.arc);
      if (s.pearl) { fxx.fillStyle = INK; fxx.fillRect(X - 1, Y - 2, 3, 5); fxx.fillRect(X - 2, Y - 1, 5, 3); fxx.fillStyle = '#D8F4FF'; fxx.fillRect(X - 1, Y - 1, 3, 3); fxx.fillStyle = '#fff'; fxx.fillRect(X - 1, Y - 1, 1, 1); fxx.fillStyle = '#5FB4DC'; fxx.fillRect(X + 1, Y + 1, 1, 1); }
      else fxx.drawImage(obj(s.id, Math.floor(u * 6) % 4), X - 14, Y - 14);
    }
    shows = frozen !== null ? shows : keep;
  }
  function loop() { raf = 0; if (!root) return; draw(false); raf = requestAnimationFrame(loop); }
  function words() { if (!root) return 0; var n = 0, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), t; while ((t = w.nextNode())) { var s = t.textContent.trim(); if (s) n += s.split(/\s+/).length; } return n; }
  function minFont() { if (!root) return 0; var m = 999; root.querySelectorAll('*').forEach(function (e) { for (var i = 0; i < e.childNodes.length; i++) if (e.childNodes[i].nodeType === 3 && e.childNodes[i].textContent.trim()) { m = Math.min(m, parseFloat(getComputedStyle(e).fontSize)); break; } }); return m; }

  window.TACKLE = {
    K: K, groups: GROUPS,
    open: function (h, a) {
      if (root) TACKLE.close(); if (!B()) { if (window.console) console.error('TACKLE needs bait.js (window.BAIT) loaded first'); return; }
      host = h; api = a || {}; api.owned = api.owned || {}; style(); sel = null; tab = 0; first = true; shows = []; t0 = performance.now(); lastDraw = -1;
      root = el('tk-root'); fx = cv(320, 180); fx.className = 'tk-fx'; fxx = fx.getContext('2d'); root.appendChild(fx); host.appendChild(root); root.onclick = function () { snd('ui_tap'); shut(); };      /* a tap beside the board closes it, like the quest board */
      render(); raf = requestAnimationFrame(loop);
      poll = setInterval(function () { if (root && signature() !== sig) render(); }, 450);
    },
    close: function () {
      timers.forEach(function (id) { clearTimeout(id); }); timers = []; if (poll) { clearInterval(poll); poll = 0; } if (raf) { cancelAnimationFrame(raf); raf = 0; } shows = []; anims = [];
      if (root && root.parentNode) root.parentNode.removeChild(root); root = null; board = null; fx = null; fxx = null; host = null; api = null; sel = null; frozen = null;
    },
    isOpen: function () { return !!root; },
    refresh: function () { if (root) render(); },
    object: function (id, f, unknown) { return obj(id, f || 0, !!unknown); },      /* the 28 x 28 picture of a bait (frame 0..3): for a HUD or a close-up sheet */
    test: {
      state: function () { var r = root ? pickRec() : { id: null, why: '', g: 0 }; return { open: !!root, tab: GROUPS[tab].id, sel: sel, rec: r.id, why: r.why, pearls: root ? pearls() : 0, equipped: root ? eq() : null, owned: api ? JSON.parse(JSON.stringify(api.owned)) : {}, cells: root ? inTab(tab).map(function (b) { return b.id; }) : [], busy: shows.length > 0, t: T() }; },
      pick: function (id) { if (!root || !get(id)) return false; sel = id; tab = tabOf(id); render(); return true; },
      tab: function (i) { if (!root) return false; if (typeof i === 'string') GROUPS.forEach(function (G, j) { if (G.id === i) i = j; }); if (!(i >= 0 && i < GROUPS.length)) return false; var e = q$('.tk-tab[data-tab="' + GROUPS[i].id + '"]'); if (e) e.click(); return true; },
      buy: function (n) { if (!root) return false; return buy(n || 1, q$('.tk-buy[data-n="' + (n || 1) + '"]')); },
      equip: function () { if (!root || !sel) return false; var b = q$('.tk-hookbtn'); if (!b) return false; b.click(); return true; },
      seek: function (ms) { if (ms === null || ms === undefined) { if (frozen !== null) { t0 = performance.now() - frozen; frozen = null; } } else frozen = +ms; if (root) { root.classList.toggle('tk-frozen', frozen !== null); root.style.setProperty('--tk-t', String(frozen || 0)); } draw(true); },
      words: words, minFont: minFont
    }
  };
})();
